import { type CSSProperties, type Ref, useEffect, useImperativeHandle, useRef, useState } from 'react';
import { linearProgress, scrollProgress, type SectionBounds } from '../lib/scroll-progress';
import { useArchivalPlayback } from './archival-playback';
import { Icon } from './icon';

export type AboutFrame = { update(viewport: number, reduced: boolean, bounds: SectionBounds): boolean };

type CopyRun = { text: string; accent?: boolean };
type CopyBlock = { id: string; lead?: boolean; runs: CopyRun[] };

const aboutBlocks: CopyBlock[] = [
  {
    id: 'origin',
    lead: true,
    runs: [
      { text: 'بدأ رحلته العلمية في حلب، وواصل دراسته في ' },
      { text: 'الأزهر الشريف،', accent: true },
      { text: ' ليكرّس حياته لخدمة ' },
      { text: 'كتاب الله وعلومه.', accent: true },
    ],
  },
  {
    id: 'legacy',
    runs: [
      { text: 'درّس قرابة ' },
      { text: 'ثلاثين عاماً في مكة المكرمة،', accent: true },
      { text: ' وألقى دروسه في المسجد الحرام، وألّف في التفسير والحديث والفقه، وفي مقدمتها ' },
      { text: '«صفوة التفاسير».', accent: true },
    ],
  },
  {
    id: 'archive',
    runs: [
      { text: 'يجمع هذا ' },
      { text: 'الأرشيف الرقمي', accent: true },
      { text: ' مؤلفاته العلمية وفتاواه الموثقة ومجالسه المسجّلة؛ لتكون قريبةً وميسّرةً لكل قارئ وباحث.' },
    ],
  },
];

type IndexedWord = { word: string; accent?: boolean; index: number };

const indexedBlocks: { id: string; lead?: boolean; words: IndexedWord[] }[] = (() => {
  let cursor = 0;
  return aboutBlocks.map((block) => {
    const words: IndexedWord[] = [];
    for (const run of block.runs) {
      for (const token of run.text.trim().split(/\s+/)) {
        if (!token) continue;
        words.push({ word: token, accent: run.accent, index: cursor });
        cursor += 1;
      }
    }
    return { id: block.id, lead: block.lead, words };
  });
})();

const totalWords = indexedBlocks.reduce((sum, block) => sum + block.words.length, 0);

export function AboutSection({ ref, onBiography }: { ref: Ref<AboutFrame>; onBiography: () => void }) {
  const section = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const media = useRef<HTMLDivElement>(null);
  const mediaInner = useRef<HTMLDivElement>(null);
  const copy = useRef<HTMLDivElement>(null);
  const exitBridge = useRef<HTMLDivElement>(null);
  const wordNodes = useRef<(HTMLSpanElement | null)[]>([]);
  const [visible, setVisible] = useState(false);
  const [entered, setEntered] = useState(false);
  const [enabled, setEnabled] = useState(false);
  const [reduced, setReduced] = useState(false);
  const archive = useArchivalPlayback({ visible, enabled, reduced });

  useEffect(() => {
    const element = section.current;
    if (!element) return;
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)');

    let timer = 0;
    let visibleEnough = false;
    let autoplayQueued = false;
    function queueAutoplay() {
      window.clearTimeout(timer);
      // Poster-first on small / coarse viewports so reading owns the About beat.
      const ambientAutoplay = window.matchMedia('(min-width: 768px) and (hover: hover) and (pointer: fine)').matches;
      if (autoplayQueued || !visibleEnough || preference.matches || document.hidden || !ambientAutoplay) return;
      const position = window.scrollY;
      timer = window.setTimeout(() => {
        if (Math.abs(window.scrollY - position) > 2) {
          queueAutoplay();
          return;
        }
        autoplayQueued = true;
        setEnabled(true);
      }, 450);
    }
    function sync() {
      const isReduced = preference.matches;
      setReduced(isReduced);
      if (isReduced) setEntered(true);
      queueAutoplay();
    }

    sync();
    preference.addEventListener('change', sync);
    document.addEventListener('visibilitychange', queueAutoplay);

    const observer = new IntersectionObserver(
      ([entry]) => {
        const ratio = entry.intersectionRatio;
        visibleEnough = ratio >= 0.3;
        setVisible(visibleEnough);
        if (ratio >= 0.25) setEntered(true);
        queueAutoplay();
      },
      { threshold: [0, 0.25, 0.3] },
    );
    observer.observe(element);

    return () => {
      window.clearTimeout(timer);
      observer.disconnect();
      preference.removeEventListener('change', sync);
      document.removeEventListener('visibilitychange', queueAutoplay);
    };
  }, []);

  useImperativeHandle(ref, () => ({
    update(viewport, reducedMotion, bounds) {
      const root = section.current;
      const stageEl = stage.current;
      const mediaEl = media.current;
      const mediaInnerEl = mediaInner.current;
      const copyEl = copy.current;
      if (!root || !stageEl || !mediaEl || !mediaInnerEl || !copyEl) return false;

      const rect = bounds;
      const isMobile = window.innerWidth < 768;
      const isTablet = window.innerWidth >= 768 && window.innerWidth < 1280;

      if (reducedMotion) {
        root.removeAttribute('data-transitioning');
        stageEl.style.opacity = '';
        stageEl.style.transform = '';
        stageEl.style.filter = '';
        mediaEl.style.transform = '';
        mediaInnerEl.style.transform = '';
        copyEl.style.transform = '';
        if (exitBridge.current) exitBridge.current.style.opacity = '0';
        for (let i = 0; i < totalWords; i += 1) {
          const node = wordNodes.current[i];
          if (!node) continue;
          if (node.style.opacity) node.style.opacity = '';
          if (node.hasAttribute('data-current')) node.removeAttribute('data-current');
        }
        return rect.top < viewport * 0.55 && rect.bottom > viewport * 0.35;
      }

      // Progressive word-coloring scrubbed smoothly to scroll position
      const readProgress = linearProgress(viewport * 0.84 - rect.top, 0, Math.max(viewport * 0.72, rect.height * 0.54));
      for (let i = 0; i < totalWords; i += 1) {
        const node = wordNodes.current[i];
        if (!node) continue;
        const wordPos = i / Math.max(1, totalWords - 1);
        const lit = linearProgress(readProgress, wordPos - 0.06, wordPos + 0.045);
        const opacity = Math.round((0.62 + lit * 0.38) * 1000) / 1000;
        if (node.style.opacity !== String(opacity)) node.style.opacity = String(opacity);
        const active = readProgress > 0.015 && readProgress < 0.985 && Math.abs(readProgress - wordPos) <= 0.05;
        if (active && !node.hasAttribute('data-current')) node.dataset.current = 'true';
        if (!active && node.hasAttribute('data-current')) node.removeAttribute('data-current');
      }

      // Subtle depth parallax (desktop full, tablet half, mobile off)
      const inViewSpan = linearProgress(viewport - rect.top, 0, viewport + rect.height);
      const centered = (inViewSpan - 0.5) * 2;
      const mediaEntry = scrollProgress(viewport - rect.top, viewport * 0.06, viewport * 0.68);
      const mediaTravel = isMobile ? 0 : isTablet ? 9 : 18; // ≤40px total travel (2 * 18 = 36px)
      const copyTravel = isMobile ? 0 : isTablet ? 3 : 6; // 12px differential (≤24px)
      const entryScale = isMobile ? 1 : 1 + (1 - mediaEntry) * (isTablet ? 0.02 : 0.04);

      mediaEl.style.transform = mediaTravel ? `translate3d(0, ${(centered * -mediaTravel).toFixed(1)}px, 0)` : '';
      mediaInnerEl.style.transform = entryScale > 1.0005 ? `scale(${entryScale.toFixed(4)})` : '';
      copyEl.style.transform = copyTravel ? `translate3d(0, ${(centered * -copyTravel).toFixed(1)}px, 0)` : '';

      // Scroll-linked About → Library handoff over the last ~35% of About's height
      const handoffSpan = Math.max(rect.height * 0.35, viewport * 0.36);
      const handoff = scrollProgress(viewport * 0.94 - rect.bottom, 0, handoffSpan);

      const transitioning = (handoff > 0.002 && handoff < 0.998) || (mediaEntry > 0.002 && mediaEntry < 0.998);
      if (transitioning !== root.hasAttribute('data-transitioning')) {
        if (transitioning) root.dataset.transitioning = 'true';
        else root.removeAttribute('data-transitioning');
      }

      if (isMobile) {
        stageEl.style.opacity = (1 - handoff * 0.88).toFixed(3);
        stageEl.style.transform = '';
        stageEl.style.filter = '';
      } else {
        stageEl.style.opacity = (1 - handoff).toFixed(3);
        stageEl.style.transform = handoff > 0.001 ? `translate3d(0, ${(-40 * handoff).toFixed(1)}px, 0)` : '';
        stageEl.style.filter = handoff > 0.01 ? `blur(${(handoff * 4.5).toFixed(2)}px)` : '';
      }
      if (exitBridge.current) {
        exitBridge.current.style.opacity = handoff.toFixed(3);
      }

      return rect.top < viewport * 0.55 && rect.bottom > viewport * 0.35;
    },
  }), []);

  return (
    <section
      id="about"
      className="about"
      aria-labelledby="about-title"
      ref={section}
      data-entered={entered ? 'true' : 'false'}
    >
      <div className="about-stage shell" ref={stage}>
        <div className="about-copy" ref={copy}>
          <p className="about-kicker about-reveal" style={{ '--reveal-index': 0 } as CSSProperties}>
            عن الشيخ
          </p>
          <h2 id="about-title" className="about-heading about-reveal" style={{ '--reveal-index': 1 } as CSSProperties}>
            <span className="about-title-accent">عُمرٌ</span> في خدمة القرآن
          </h2>
          <div className="about-blocks">
            {indexedBlocks.map((block, blockIndex) => (
              <p
                key={block.id}
                className={`about-block${block.lead ? ' about-lead' : ''} about-reveal`}
                style={{ '--reveal-index': blockIndex + 2 } as CSSProperties}
              >
                {block.words.map(({ word, accent, index }, idx) => (
                  <span key={`${block.id}-${index}`}>
                    <span
                      ref={(node) => { wordNodes.current[index] = node; }}
                      className="about-word"
                      data-accent={accent ? 'true' : undefined}
                    >
                      {word}
                    </span>
                    {idx < block.words.length - 1 ? ' ' : ''}
                  </span>
                ))}
              </p>
            ))}
          </div>
          <div className="about-actions about-reveal" style={{ '--reveal-index': 5 } as CSSProperties}>
            <button type="button" className="about-cta" aria-haspopup="dialog" onClick={onBiography}>
              <span>تابع السيرة</span>
              <span className="about-cta-arrow" aria-hidden="true">
                <Icon name="arrow" />
              </span>
            </button>
          </div>
        </div>

        <div className="about-media" ref={media}>
          <div className="about-media-mask">
            <div className="about-framing" ref={mediaInner}>
              <div className="archive-video" ref={archive.host} aria-hidden="true" />
              <img
                className={archive.hasPlayed && visible ? 'archive-poster playing' : 'archive-poster'}
                src="/images/about-archive.webp"
                alt="لقطة أرشيفية للشيخ محمد علي الصابوني في مكتبته"
                width={1280}
                height={720}
                loading="lazy"
                decoding="async"
              />
            </div>
            <div className="about-media-shade" aria-hidden="true" />
            <button
              type="button"
              className="about-playback-toggle"
              aria-label={archive.playing ? 'إيقاف التسجيل مؤقتاً' : 'تشغيل التسجيل'}
              aria-pressed={!archive.playing}
              onClick={archive.togglePlayback}
            >
              <Icon name={archive.playing ? 'pause' : 'play'} />
            </button>
          </div>
        </div>
      </div>

      <div className="about-exit-bridge" ref={exitBridge} aria-hidden="true" />
    </section>
  );
}
