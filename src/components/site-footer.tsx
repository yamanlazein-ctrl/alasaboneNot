import Link from 'next/link';
import { siteName } from '../lib/content';
import { IS_YOUTUBE_CHANNEL_CONFIGURED, YOUTUBE_CHANNEL_URL } from '../lib/video-config';
import { Icon } from './icon';

const archivePrimaryLinks = [
  { label: 'عن الشيخ والسيرة', href: '#about' },
  { label: 'المكتبة العلمية', href: '#library' },
  { label: 'الفتاوى والأجوبة', href: '#fatwas' },
  { label: 'المكتبة الصوتية', href: '#audio' },
] as const;

const archiveSecondaryLinks = [
  { label: 'المكتبة المرئية', href: '#video' },
  { label: 'الفهرس الرقمي', href: '#digital-index' },
  { label: 'تواصل مع الإدارة', href: '#contact' },
] as const;

export function SiteFooter() {
  const year = new Date().getFullYear();

  return (
    <footer className="site-footer" dir="rtl" lang="ar" aria-label="تذييل الصفحة">
      <div className="footer-shell">
        <div className="footer-card">
          <span className="footer-wordmark" aria-hidden="true">الصابوني</span>
          <div className="footer-grid">
            <div className="footer-brand">
              <a href="#hero" className="footer-logo" aria-label={`${siteName}، العودة إلى الأعلى`}>
                <img src="/images/logo-320.webp" alt="" width={500} height={322} loading="lazy" decoding="async" />
              </a>
              <h2 className="footer-brand-title">الشيخ محمد علي الصابوني</h2>
              <p className="footer-dedication">
                الأرشيف الرقمي الجامع لتراث فضيلة العلامة المفسّر رحمه الله؛ يجمع مؤلفاته العلمية وفتاواه الموثّقة
                ودروسه الصوتية والمرئية لتبقى قريبةً وميسّرةً لكل قارئ وباحث.
              </p>
              <p className="footer-heritage">
                <span className="footer-diamond" aria-hidden="true" />
                <span>خادم كتاب الله وسنة رسوله · حلب — مكة المكرمة</span>
              </p>
            </div>

            <nav className="footer-nav" aria-label="روابط أقسام الأرشيف">
              <div className="footer-nav-col">
                <h3 className="footer-col-title">أقسام الأرشيف</h3>
                <ul>
                  {archivePrimaryLinks.map((item) => (
                    <li key={item.href}>
                      <a href={item.href}>
                        <span className="footer-link-dot" aria-hidden="true" />
                        <span>{item.label}</span>
                      </a>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="footer-nav-col">
                <h3 className="footer-col-title">دليل التصفّح</h3>
                <ul>
                  {archiveSecondaryLinks.map((item) => (
                    <li key={item.href}>
                      <a href={item.href}>
                        <span className="footer-link-dot" aria-hidden="true" />
                        <span>{item.label}</span>
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            </nav>

            <div className="footer-actions">
              <h3 className="footer-col-title">وصول سريع</h3>
              <div className="footer-action-stack">
                {IS_YOUTUBE_CHANNEL_CONFIGURED && YOUTUBE_CHANNEL_URL && (
                  <a
                    href={YOUTUBE_CHANNEL_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="footer-btn-primary"
                  >
                    <span>القناة الرسمية على يوتيوب</span>
                    <Icon name="external" />
                  </a>
                )}
                <Link href="/videos" className="footer-btn-secondary">
                  <span>أرشيف المرئيات الكامل</span>
                  <Icon name="left" />
                </Link>
                <a
                  href="https://www.alukah.net/audio_books/0/25602/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="footer-btn-secondary"
                >
                  <span>الكتاب الصوتي: من كنوز السنة</span>
                  <Icon name="external" />
                </a>
              </div>
            </div>
          </div>

          <div className="footer-colophon">
            <p className="footer-copy">
              © <bdi>{year}</bdi> الأرشيف الرقمي لفضيلة الشيخ محمد علي الصابوني — جميع الحقوق محفوظة
            </p>
            <a href="#hero" className="footer-top-link" aria-label="العودة إلى أعلى الصفحة">
              <span>العودة إلى الأعلى</span>
              <span className="footer-top-icon" aria-hidden="true">
                <Icon name="down" />
              </span>
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
