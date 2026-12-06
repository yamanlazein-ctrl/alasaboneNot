import {
  useEffect,
  useId,
  useImperativeHandle,
  useRef,
  useState,
  type CSSProperties,
  type FormEvent,
  type Ref,
} from 'react';
import {
  contactCategories,
  contactInfo,
  countryDialCodes,
  MAX_CONTACT_MESSAGE_LENGTH,
  validateContactPayload,
  type ContactCategory,
  type ContactValidationErrors,
} from '../lib/contact';
import { clamp01, scrollProgress, type SectionBounds, setScrollProperty } from '../lib/scroll-progress';
import { Icon } from './icon';

export type ContactFrame = {
  update(viewport: number, reduced: boolean, bounds: SectionBounds): boolean;
};

const KAABA_PHOTO_SRC = '/assets/aistudio/dc9544f3cd994921ce2446a46cad801c_c7c97fb6.jpg';

export function ContactSection({ ref }: { ref: Ref<ContactFrame> }) {
  const sectionRef = useRef<HTMLElement>(null);
  const photoFrame = useRef<HTMLDivElement>(null);
  const nameId = useId();
  const emailId = useId();
  const codeId = useId();
  const phoneId = useId();
  const messageId = useId();
  const honeypotId = useId();

  const [entered, setEntered] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [dialCode, setDialCode] = useState(countryDialCodes[0].dial);
  const [phone, setPhone] = useState('');
  const [category, setCategory] = useState<ContactCategory>(contactCategories[0]);
  const [message, setMessage] = useState('');
  const [website, setWebsite] = useState('');
  const [errors, setErrors] = useState<ContactValidationErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [submittedRef, setSubmittedRef] = useState<string | null>(null);

  // Once-only staggered reveal observer
  useEffect(() => {
    const node = sectionRef.current;
    if (!node) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced || typeof IntersectionObserver === 'undefined') {
      setEntered(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setEntered(true);
          observer.disconnect();
        }
      },
      { threshold: 0.12 },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  // Scroll-scrubbed Kaaba reveal & restrained parallax synced to shared rAF loop
  useImperativeHandle(
    ref,
    () => ({
      update(viewport, reduced, bounds) {
        const el = sectionRef.current;
        if (!el) return false;
        const rect = bounds;
        const exposure = (viewport - rect.top) / Math.max(1, viewport);
        const reveal = reduced ? 1 : scrollProgress(exposure, 0.05, 0.52);
        const travel = clamp01((viewport - rect.top) / Math.max(1, viewport + rect.height));
        const parallax = reduced ? 0 : (travel - 0.5) * -18;

        setScrollProperty(photoFrame.current, '--contact-enter', String(reveal));
        setScrollProperty(photoFrame.current, '--contact-parallax', `${parallax.toFixed(2)}px`);

        return rect.top < Math.min(112, viewport * 0.18);
      },
    }),
    [],
  );

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting) return;

    const nextErrors = validateContactPayload({
      name,
      email,
      dialCode,
      phone,
      category,
      message,
    });
    setErrors(nextErrors);
    setSubmitError('');
    if (Object.keys(nextErrors).length > 0) return;

    setSubmitting(true);
    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name,
          email,
          dialCode,
          phone,
          category,
          message,
          website,
        }),
      });
      const data = (await response.json().catch(() => null)) as
        | { ok?: boolean; referenceId?: string; error?: string; fields?: ContactValidationErrors }
        | null;

      if (!response.ok || !data?.ok) {
        if (data?.fields) setErrors(data.fields);
        setSubmitError(
          data?.error || 'تعذّر إرسال الرسالة في الوقت الحالي. لم تُفقد بياناتك، يرجى المحاولة مجدداً.',
        );
        return;
      }

      setSubmittedRef(data.referenceId || '');
    } catch {
      setSubmitError('تعذّر الاتصال بالخادم حالياً. لم تُفقد بياناتك، يرجى التحقق من الاتصال والمحاولة مجدداً.');
    } finally {
      setSubmitting(false);
    }
  }

  function resetForm() {
    setName('');
    setEmail('');
    setPhone('');
    setCategory(contactCategories[0]);
    setMessage('');
    setWebsite('');
    setErrors({});
    setSubmitError('');
    setSubmittedRef(null);
  }

  const hasDirectContact = Boolean(contactInfo.emailValue || contactInfo.phoneValue);
  const charPercent = Math.min(100, Math.round((message.length / MAX_CONTACT_MESSAGE_LENGTH) * 100));

  return (
    <section
      id="contact"
      ref={sectionRef}
      dir="rtl"
      lang="ar"
      className="contact-section"
      data-entered={entered ? 'true' : 'false'}
      aria-labelledby="contact-title"
    >
      <div className="contact-shell">
        <div className="contact-grid">
          {/* RTL Column 1 (Right Side): Vertical Atmospheric Holy Kaaba Photography */}
          <figure className="contact-visual" aria-label="الكعبة المشرفة في المسجد الحرام ومعلومات التواصل">
            <div className="contact-photo-frame" ref={photoFrame}>
              <img
                src={KAABA_PHOTO_SRC}
                alt="الكعبة المشرفة في المسجد الحرام بمكة المكرمة"
                width={736}
                height={1308}
                loading="lazy"
                decoding="async"
              />
              <div className="contact-photo-scrim" aria-hidden="true" />

              <div className="contact-photo-badge">
                <span className="contact-photo-badge-dot" aria-hidden="true" />
                <span>المسجد الحرام · مكة المكرمة</span>
              </div>

              <figcaption className="contact-photo-info">
                <div className="contact-info-list">
                  <div className="contact-info-item">
                    <span className="contact-info-label">{contactInfo.locationLabel}</span>
                    <span className="contact-info-value">{contactInfo.locationValue}</span>
                  </div>
                  {contactInfo.emailValue && (
                    <div className="contact-info-item">
                      <span className="contact-info-label">{contactInfo.emailLabel}</span>
                      <a href={`mailto:${contactInfo.emailValue}`} className="contact-info-value" dir="ltr">
                        {contactInfo.emailValue}
                      </a>
                    </div>
                  )}
                  {contactInfo.phoneValue && (
                    <div className="contact-info-item">
                      <span className="contact-info-label">{contactInfo.phoneLabel}</span>
                      <a
                        href={`tel:${contactInfo.phoneValue.replace(/\s+/g, '')}`}
                        className="contact-info-value"
                        dir="ltr"
                      >
                        {contactInfo.phoneValue}
                      </a>
                    </div>
                  )}
                  {!hasDirectContact && (
                    <div className="contact-info-item" style={{ gridColumn: '1 / -1' }}>
                      <span className="contact-info-label">{contactInfo.directChannelLabel}</span>
                      <span className="contact-info-value">{contactInfo.directChannelValue}</span>
                    </div>
                  )}
                </div>
              </figcaption>
            </div>
          </figure>

          {/* RTL Column 2 (Left Side): Elevated Tactile Editorial Contact Card */}
          <div className="contact-form-col">
            <div className="contact-form-card">
              <header className="contact-header contact-reveal" style={{ '--reveal-index': 0 } as CSSProperties}>
                <p className="contact-eyebrow">تواصل معنا</p>
                <h2 id="contact-title">راسل إدارة الأرشيف</h2>
                <p className="contact-lead">
                  للاستفسارات العلمية، أو طلبات المراجع والنسخ الموثّقة، أو المساهمة في حفظ تراث الشيخ رحمه الله.
                </p>
              </header>

              {submittedRef !== null ? (
                <div className="contact-success contact-reveal" role="status" style={{ '--reveal-index': 1 } as CSSProperties}>
                  <span className="contact-success-mark" aria-hidden="true">
                    <span className="contact-diamond" />
                  </span>
                  <h3>شكرًا لتواصلك مع الأرشيف الرقمي</h3>
                  <p>
                    تم استلام رسالتك في تصنيف <strong>«{category}»</strong> بنجاح. سيتولى فريق الأرشيف مراجعتها
                    والتواصل معك عبر البريد <bdi dir="ltr">{email}</bdi>.
                  </p>
                  {submittedRef && (
                    <p className="contact-ref-pill">
                      رقم المرجع: <bdi dir="ltr">{submittedRef}</bdi>
                    </p>
                  )}
                  <button type="button" className="contact-secondary-btn" onClick={resetForm}>
                    إرسال رسالة جديدة
                  </button>
                </div>
              ) : (
                <form
                  className="contact-form contact-reveal"
                  style={{ '--reveal-index': 1 } as CSSProperties}
                  noValidate
                  onSubmit={handleSubmit}
                >
                  {/* Invisible honeypot field */}
                  <div className="contact-honeypot" aria-hidden="true">
                    <label htmlFor={honeypotId}>الموقع الإلكتروني</label>
                    <input
                      id={honeypotId}
                      type="text"
                      name="website"
                      tabIndex={-1}
                      autoComplete="off"
                      value={website}
                      onChange={(e) => setWebsite(e.target.value)}
                    />
                  </div>

                  {submitError && (
                    <p className="contact-form-alert" role="alert">
                      {submitError}
                    </p>
                  )}

                  {/* Interactive Category Chips (One-Tap Selection) */}
                  <div className="contact-field">
                    <span className="contact-field-legend" id="contact-category-legend">
                      موضوع الرسالة
                    </span>
                    <div
                      className="contact-category-chips"
                      role="radiogroup"
                      aria-labelledby="contact-category-legend"
                    >
                      {contactCategories.map((item) => {
                        const selected = category === item;
                        return (
                          <button
                            key={item}
                            type="button"
                            role="radio"
                            aria-checked={selected}
                            disabled={submitting}
                            className={`contact-cat-chip${selected ? ' is-selected' : ''}`}
                            onClick={() => setCategory(item)}
                          >
                            {item}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="contact-field-pair">
                    <div className="contact-field">
                      <label htmlFor={nameId}>الاسم الكامل</label>
                      <input
                        id={nameId}
                        type="text"
                        name="name"
                        autoComplete="name"
                        required
                        disabled={submitting}
                        placeholder="الاسم الثلاثي أو الكامل"
                        value={name}
                        aria-invalid={Boolean(errors.name)}
                        onChange={(e) => {
                          setName(e.target.value);
                          if (errors.name) setErrors((prev) => ({ ...prev, name: undefined }));
                        }}
                      />
                      {errors.name && <p className="contact-error" role="alert">{errors.name}</p>}
                    </div>

                    <div className="contact-field">
                      <label htmlFor={emailId}>البريد الإلكتروني</label>
                      <input
                        id={emailId}
                        type="email"
                        name="email"
                        autoComplete="email"
                        dir="ltr"
                        required
                        disabled={submitting}
                        placeholder="name@example.com"
                        value={email}
                        aria-invalid={Boolean(errors.email)}
                        onChange={(e) => {
                          setEmail(e.target.value);
                          if (errors.email) setErrors((prev) => ({ ...prev, email: undefined }));
                        }}
                      />
                      {errors.email && <p className="contact-error" role="alert">{errors.email}</p>}
                    </div>
                  </div>

                  {/* Phone Number with Country Dialing-Code Selector */}
                  <div className="contact-field">
                    <label htmlFor={phoneId}>
                      رقم الهاتف <span className="contact-optional">(اختياري)</span>
                    </label>
                    <div className="contact-phone-row">
                      <div className="contact-dial-wrap">
                        <select
                          id={codeId}
                          aria-label="رمز الدولة"
                          disabled={submitting}
                          value={dialCode}
                          onChange={(e) => setDialCode(e.target.value)}
                        >
                          {countryDialCodes.map((country) => (
                            <option key={country.iso} value={country.dial}>
                              {country.name} ({country.dial})
                            </option>
                          ))}
                        </select>
                        <Icon name="chevron" />
                      </div>
                      <input
                        id={phoneId}
                        type="tel"
                        name="phone"
                        autoComplete="tel-national"
                        dir="ltr"
                        disabled={submitting}
                        placeholder="50 000 0000"
                        value={phone}
                        aria-invalid={Boolean(errors.phone)}
                        onChange={(e) => {
                          setPhone(e.target.value);
                          if (errors.phone) setErrors((prev) => ({ ...prev, phone: undefined }));
                        }}
                      />
                    </div>
                    {errors.phone && <p className="contact-error" role="alert">{errors.phone}</p>}
                  </div>

                  {/* Message Details with Live Progress Bar */}
                  <div className="contact-field">
                    <div className="contact-label-row">
                      <label htmlFor={messageId}>تفاصيل الرسالة</label>
                      <span className="contact-char-count" aria-hidden="true">
                        <bdi>{message.length}</bdi> / <bdi>{MAX_CONTACT_MESSAGE_LENGTH}</bdi>
                      </span>
                    </div>
                    <textarea
                      id={messageId}
                      name="message"
                      rows={4}
                      maxLength={MAX_CONTACT_MESSAGE_LENGTH}
                      required
                      disabled={submitting}
                      placeholder="اكتب رسالتك أو استفسارك العلمي هنا بوضوح…"
                      value={message}
                      aria-invalid={Boolean(errors.message)}
                      onChange={(e) => {
                        setMessage(e.target.value);
                        if (errors.message) setErrors((prev) => ({ ...prev, message: undefined }));
                      }}
                    />
                    <span className="contact-char-bar" aria-hidden="true">
                      <i style={{ width: `${charPercent}%` }} />
                    </span>
                    {errors.message && <p className="contact-error" role="alert">{errors.message}</p>}
                  </div>

                  <div className="contact-submit-row">
                    <button type="submit" className="contact-submit" disabled={submitting}>
                      <span>{submitting ? 'جارٍ الإرسال…' : 'إرسال الرسالة'}</span>
                      <Icon name="arrow" />
                    </button>
                    <p className="contact-privacy-note">
                      تُستخدم بياناتك للرد على رسالتك فقط ولا تُشارك مع أي طرف خارجي.
                    </p>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
