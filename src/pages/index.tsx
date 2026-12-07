import Head from 'next/head';
import { memo, useCallback, useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { AboutSection, type AboutFrame } from '../components/about-section';
import { AudioArchive, type AudioFrame } from '../components/audio-archive';
import { BiographySheet } from '../components/biography-sheet';
import { ContactSection, type ContactFrame } from '../components/contact-section';
import { DigitalIndexSection, type DigitalIndexFrame } from '../components/digital-index';
import { FatwasSection, type FatwasFrame } from '../components/fatwas-section';
import { HeroQuestion } from '../components/hero-question';
import { HeroSlogan } from '../components/hero-slogan';
import { Icon } from '../components/icon';
import { LibrarySection, type LibraryFrame } from '../components/library-section';
import { NewsTicker } from '../components/news-ticker';
import { SiteFooter } from '../components/site-footer';
import { SiteHeader } from '../components/site-header';
import { VideoLibrarySection, type VideoFrame } from '../components/video-section';
import { siteName } from '../lib/content';
import { createMediaPlayback } from '../lib/media-playback';

const ScrollAbout = memo(AboutSection);
const ScrollLibrary = memo(LibrarySection);
const ScrollFatwas = memo(FatwasSection);
const ScrollAudio = memo(AudioArchive);
const ScrollVideo = memo(VideoLibrarySection);
const ScrollIndex = memo(DigitalIndexSection);
const ScrollContact = memo(ContactSection);

function subscribeDesktopPortrait(onChange: () => void) {
  const media = window.matchMedia('(min-width: 768px)');
  media.addEventListener('change', onChange);
  return () => media.removeEventListener('change', onChange);
}

function desktopPortraitVisible() {
  return window.matchMedia('(min-width: 768px)').matches;
}

const mosqueImages = {
  srcSet: '/images/mosque-800.webp 800w, /images/mosque-1200.webp 1200w, /images/mosque-1820.webp 1820w',
  sizes: '100vw',
};
const portraitImages = {
  srcSet: '/images/portrait-480.webp 480w, /images/portrait-760.webp 760w, /images/portrait-1165.webp 1165w',
  sizes: '(max-width: 767px) 256px, (max-width: 1279px) 42vw, 610px',
};

type SectionId = 'about' | 'library' | 'fatwas' | 'audio' | 'video' | 'digital-index' | 'contact';

export default function Home() {
  const [{ compact, active }, setNavigation] = useState<{ compact: boolean; active: SectionId | null }>({
    compact: false,
    active: null,
  });
  const [sloganDone, setSloganDone] = useState(false);
  const showPortrait = useSyncExternalStore(subscribeDesktopPortrait, desktopPortraitVisible, () => false);
  const [mediaPlayback] = useState(createMediaPlayback);
  const fatwas = useRef<FatwasFrame>(null);
  const audio = useRef<AudioFrame>(null);
  const video = useRef<VideoFrame>(null);
  const digitalIndex = useRef<DigitalIndexFrame>(null);
  const contact = useRef<ContactFrame>(null);
  const library = useRef<LibraryFrame>(null);
  const about = useRef<AboutFrame>(null);
  const biography = useRef<HTMLDialogElement>(null);
  const heroShade = useRef<HTMLDivElement>(null);
  const hero = useRef<HTMLElement>(null);
  const photo = useRef<HTMLDivElement>(null);
  const portrait = useRef<HTMLDivElement>(null);
  const copy = useRef<HTMLDivElement>(null);

  const handleSloganComplete = useCallback(() => {
    setSloganDone(true);
  }, []);

  useEffect(() => {
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
    const sections = ([
      ['about', about], ['library', library], ['fatwas', fatwas], ['audio', audio],
      ['video', video], ['digital-index', digitalIndex], ['contact', contact],
    ] as const).map(([id, handle]) => ({
      id, handle, element: document.getElementById(id), active: false, region: undefined as number | undefined,
    }));
    const libraryHeading = document.querySelector('.library-heading');
    const indexRows = Array.from(document.querySelectorAll('.digital-index-row'));
    let frame = 0;
    let isCompact = false;
    let activeSection: SectionId | null = null;
    let previousExit = -1;
    let previousViewport = 0;
    let previousWidth = 0;
    let previousReduced: boolean | undefined;
    let layoutDirty = true;
    let heroHeight = 1;
    let headingPosition: number | undefined;
    let rowPositions: number[] = [];
    let sectionPositions: ({ top: number; height: number } | null)[] = [];

    function measure(scroll: number) {
      heroHeight = Math.max(1, hero.current?.offsetHeight ?? 1);
      sectionPositions = sections.map(({ element }) => {
        const rect = element?.getBoundingClientRect();
        return rect ? { top: rect.top + scroll, height: rect.height } : null;
      });
      if (libraryHeading instanceof HTMLElement) {
        const libraryIndex = sections.findIndex(({ id }) => id === 'library');
        const libraryTop = sectionPositions[libraryIndex]?.top;
        headingPosition = libraryTop === undefined ? undefined : libraryTop + libraryHeading.offsetTop;
      }
      rowPositions = indexRows.map((row) => row.getBoundingClientRect().top + scroll);
      layoutDirty = false;
    }

    function update() {
      frame = 0;
      if (!hero.current) return;
      const scroll = Math.max(0, window.scrollY);
      const viewport = window.innerHeight;
      const width = window.innerWidth;
      const reduced = preference.matches;
      const modeChanged = reduced !== previousReduced;
      const invalidated = modeChanged || viewport !== previousViewport || width !== previousWidth;
      if (layoutDirty || invalidated) measure(scroll);
      const exit = Math.min(scroll / heroHeight, 1);
      const nextCompact = isCompact ? scroll >= 20 : scroll > 36;

      // The section roots are in normal document flow. Reuse their layout while scrolling.
      sections.forEach((section, index) => {
        const position = sectionPositions[index];
        if (!position) return;
        const top = position.top - scroll;
        const bounds = { top, bottom: top + position.height, height: position.height };
        const region = bounds.top > viewport * 1.25 ? 1 : bounds.bottom < -100 ? -1 : 0;
        if (region && region === section.region && !invalidated) return;
        section.region = region;

        let detail: number | undefined;
        if (section.id === 'library' && headingPosition !== undefined) detail = headingPosition - scroll;
        if (section.id === 'digital-index' && region === 0) {
          const line = scroll + Math.min(280, viewport * 0.32);
          detail = 0;
          for (const [index, top] of rowPositions.entries()) {
            if (top <= line) detail = index;
            else break;
          }
        }
        section.active = section.handle.current?.update(viewport, reduced, bounds, detail) ?? false;
      });
      let nextActive: SectionId | null = null;
      for (const section of sections) if (section.active) nextActive = section.id;
      if (nextCompact !== isCompact || nextActive !== activeSection) {
        isCompact = nextCompact;
        activeSection = nextActive;
        setNavigation({ compact: isCompact, active: activeSection });
      }
      previousReduced = reduced;
      previousViewport = viewport;
      previousWidth = width;
      if (exit === previousExit && !modeChanged) return;
      if ((exit === 1) !== (previousExit === 1)) hero.current.toggleAttribute('data-scrolled-away', exit === 1);
      previousExit = exit;
      if (heroShade.current) heroShade.current.style.opacity = reduced ? '' : String(Math.min(1, Math.max(0, (exit - 0.18) / 0.62)));
      if (photo.current) {
        photo.current.style.transform = reduced ? '' : `scale(${1 + exit * 0.04})`;
        photo.current.style.opacity = reduced ? '' : String(1 - exit * 0.52);
      }
      if (portrait.current) {
        portrait.current.style.transform = reduced ? '' : `translate3d(0, ${exit * -12}vh, 0)`;
        portrait.current.style.opacity = reduced ? '' : String(Math.max(0, 1 - exit * 0.72));
      }
      if (copy.current) {
        copy.current.style.transform = reduced ? '' : `translate3d(0, ${exit * -16}vh, 0)`;
        copy.current.style.opacity = reduced ? '' : String(Math.max(0, 1 - exit * 1.15));
      }
    }

    function schedule() {
      if (!frame) frame = window.requestAnimationFrame(update);
    }

    const observer = new ResizeObserver(() => {
      layoutDirty = true;
      schedule();
    });
    if (hero.current) observer.observe(hero.current);
    for (const section of sections) if (section.element) observer.observe(section.element);
    if (libraryHeading) observer.observe(libraryHeading);
    for (const row of indexRows) observer.observe(row);
    update();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    preference.addEventListener('change', schedule);

    return () => {
      observer.disconnect();
      window.cancelAnimationFrame(frame);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      preference.removeEventListener('change', schedule);
    };
  }, []);

  const openBiography = useCallback(() => {
    const sheet = biography.current;
    if (sheet && !sheet.open) sheet.showModal();
  }, []);

  const pageTitle = `${siteName} | الأرشيف الرقمي`;
  const pageDescription =
    'الأرشيف الرقمي لتراث فضيلة الشيخ محمد علي الصابوني رحمه الله — خادم كتاب الله وسنة رسوله. يضم مؤلفاته العلمية وفتاواه الموثقة ومكتبته الصوتية والمرئية.';
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL?.trim() || '';
  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebSite',
        name: pageTitle,
        inLanguage: 'ar',
        description: pageDescription,
        ...(siteUrl ? { url: siteUrl } : {}),
      },
      {
        '@type': 'Person',
        name: siteName,
        alternateName: 'Muhammad Ali al-Sabuni',
        description: 'عالم ومفسّر ومؤلّف سوري، صاحب صفوة التفاسير وروائع البيان، درّس في مكة المكرمة والمسجد الحرام.',
        birthDate: '1930',
        deathDate: '2021',
        birthPlace: 'حلب، سوريا',
      },
    ],
  };

  return (
    <>
      <Head>
        <title>{pageTitle}</title>
        <meta name="description" content={pageDescription} />
        <meta property="og:type" content="website" />
        <meta property="og:locale" content="ar_SA" />
        <meta property="og:site_name" content={siteName} />
        <meta property="og:title" content={pageTitle} />
        <meta property="og:description" content={pageDescription} />
        <meta property="og:image" content="/images/mosque.webp" />
        {siteUrl && <meta property="og:url" content={siteUrl} />}
        {siteUrl && <link rel="canonical" href={siteUrl} />}
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content={pageTitle} />
        <meta name="twitter:description" content={pageDescription} />
        <meta name="twitter:image" content="/images/mosque.webp" />
        <link rel="preload" as="image" imageSrcSet={mosqueImages.srcSet} imageSizes={mosqueImages.sizes} type="image/webp" fetchPriority="high" />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      </Head>
      <a className="skip-link" href="#hero-title">تخطَّ إلى المحتوى</a>
      <SiteHeader compact={compact} aboutActive={active === 'about'} libraryActive={active === 'library'} fatwasActive={active === 'fatwas'} audioActive={active === 'audio'} videoActive={active === 'video'} digitalIndexActive={active === 'digital-index'} contactActive={active === 'contact'} onFatwas={(topic) => fatwas.current?.navigate(topic)} onBiography={openBiography} onLibrary={(category, book) => library.current?.navigate(category, book)} onVideo={(category) => video.current?.navigate(category)} />
      <main>
        <section id="hero" className="hero" aria-labelledby="hero-title" ref={hero}>
          <div className="hero-photo" ref={photo} aria-hidden="true">
            <div className="entrance-photo">
              <img src="/images/mosque-1200.webp" {...mosqueImages} alt="" width={1820} height={864} loading="eager" decoding="async" fetchPriority="high" />
            </div>
            <div className="photo-shade" />
          </div>
          <div className="hero-shell shell">
            <NewsTicker />
            <div className="hero-stage">
              <div className="hero-copy" ref={copy}>
                <h1 id="hero-title" tabIndex={-1}>
                  <span className="hero-title-line"><span>الشيخ محمد علي</span></span>
                  <span className="hero-title-line hero-title-accent"><span>الصابوني</span></span>
                </h1>
                <div className="hero-title-ornament entrance-rise" aria-hidden="true">
                  <span className="hero-ornament-diamond" />
                  <span className="hero-ornament-line" />
                </div>
                <HeroSlogan onComplete={handleSloganComplete} />
                <HeroQuestion
                  suggestionsReady={sloganDone}
                  onSelectFatwa={(topic) => fatwas.current?.navigate(topic)}
                  onSelectBook={(categoryIndex, bookId) => library.current?.navigate(categoryIndex, bookId)}
                />
              </div>
              <div className="hero-portrait" ref={portrait}>
                {showPortrait ? (
                  <div className="entrance-portrait">
                    <img src="/images/portrait-760.webp" {...portraitImages} alt={siteName} width={1165} height={1350} loading="eager" decoding="async" fetchPriority="high" />
                  </div>
                ) : null}
              </div>
            </div>
            <a className="scroll-cue" href="#about">
              <span className="scroll-line" aria-hidden="true" />
              <span>اكتشف السيرة والمسيرة</span>
              <Icon name="down" />
            </a>
          </div>
          <div ref={heroShade} className="hero-end-shade" aria-hidden="true" />
        </section>
        <ScrollAbout ref={about} onBiography={openBiography} />
        <ScrollLibrary ref={library} />
        <ScrollFatwas ref={fatwas} />
        <ScrollAudio ref={audio} playback={mediaPlayback} />
        <ScrollVideo ref={video} playback={mediaPlayback} />
        <ScrollIndex ref={digitalIndex} />
        <ScrollContact ref={contact} />
      </main>
      <SiteFooter />
      <BiographySheet ref={biography} />
    </>
  );
}
