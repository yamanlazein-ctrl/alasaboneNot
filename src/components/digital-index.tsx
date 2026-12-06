import {
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
  type CSSProperties,
  type Ref,
} from 'react';
import { digitalIndexRows, type DigitalIndexRow } from '../lib/digital-index';
import { clamp01, scrollProgress, type SectionBounds, setScrollProperty } from '../lib/scroll-progress';
import { Icon } from './icon';

export type DigitalIndexFrame = {
  update(viewport: number, reduced: boolean, bounds: SectionBounds, readingIndex?: number): boolean;
};

export function DigitalIndexSection({ ref }: { ref: Ref<DigitalIndexFrame> }) {
  const sectionRef = useRef<HTMLElement>(null);
  const previewFrame = useRef<HTMLDivElement>(null);
  const scrollSegmentRef = useRef(0);

  const [entered, setEntered] = useState(false);
  const [scrollIndex, setScrollIndex] = useState(0);
  const [hoverIndex, setHoverIndex] = useState<number | null>(null);
  const [focusIndex, setFocusIndex] = useState<number | null>(null);
  const [stage, setStage] = useState({ current: 0, previous: null as number | null });
  const previewIndex = focusIndex ?? hoverIndex ?? scrollIndex;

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
      { threshold: 0.18 },
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!entered) return;
    const desktop = window.matchMedia('(min-width: 768px)');
    let cancelled = false;
    let request = 0;
    async function preparePreview() {
      const revision = ++request;
      if (!desktop.matches) return;
      const probe = new Image();
      probe.src = digitalIndexRows[previewIndex].image;
      await probe.decode().catch(() => {});
      if (cancelled || revision !== request) return;
      const instant = focusIndex !== null || window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      setStage((current) => {
        if (current.current === previewIndex && (!instant || current.previous === null)) return current;
        return { current: previewIndex, previous: instant ? null : current.current };
      });
    }
    void preparePreview();
    desktop.addEventListener('change', preparePreview);
    return () => {
      cancelled = true;
      desktop.removeEventListener('change', preparePreview);
    };
  }, [previewIndex, entered, focusIndex]);

  useImperativeHandle(
    ref,
    () => ({
      update(viewport, reduced, bounds, readingIndex) {
        const el = sectionRef.current;
        if (!el) return false;
        const rect = bounds;
        const nextSegment = readingIndex ?? (rect.bottom > 0 ? 0 : digitalIndexRows.length - 1);
        const exposure = (viewport - rect.top) / Math.max(1, viewport);
        const pageIn = reduced ? 1 : scrollProgress(exposure, 0.04, 0.42);
        setScrollProperty(el, '--index-page-in', String(pageIn));

        const stageEnter = reduced ? 1 : scrollProgress(exposure, 0.08, 0.62);
        setScrollProperty(previewFrame.current, '--index-enter', String(stageEnter));

        const travelSpan = Math.max(1, rect.height * 0.68);
        const sectionProgress = clamp01((viewport * 0.56 - rect.top) / travelSpan);
        const parallax = reduced ? 0 : (sectionProgress - 0.5) * -24;
        setScrollProperty(previewFrame.current, '--index-parallax', `${parallax.toFixed(2)}px`);

        if (nextSegment !== scrollSegmentRef.current) {
          scrollSegmentRef.current = nextSegment;
          setScrollIndex(nextSegment);
          setHoverIndex(null);
        }

        return rect.top < Math.min(112, viewport * 0.18) && rect.bottom > 84;
      },
    }),
    [],
  );

  let lastGroup: string | null = null;

  return (
    <section
      id="digital-index"
      ref={sectionRef}
      dir="rtl"
      lang="ar"
      className="digital-index"
      data-entered={entered ? 'true' : 'false'}
      aria-labelledby="digital-index-title"
    >
      <div className="digital-index-shell">
        <header className="digital-index-header">
          <p className="digital-index-eyebrow">دليل التصفّح السريع</p>
          <h2 id="digital-index-title">الفهرس الرقمي</h2>
        </header>

        <div className="digital-index-grid">
          <nav
            className="digital-index-nav"
            aria-label="فهرس الموقع"
            onPointerLeave={() => setHoverIndex(null)}
          >
            <ol className="digital-index-list">
              {digitalIndexRows.map((row, index) => {
                const showGroup = row.group !== lastGroup;
                lastGroup = row.group;
                const isCurrent = index === scrollIndex;
                const isPreview = index === previewIndex && !isCurrent && (hoverIndex !== null || focusIndex !== null);
                const showStrip = index === previewIndex;

                return (
                  <li
                    key={row.id}
                    className={[
                      'digital-index-row',
                      isCurrent ? 'is-current' : '',
                      isPreview ? 'is-preview' : '',
                      showStrip ? 'is-strip' : '',
                    ].filter(Boolean).join(' ')}
                    style={{ '--row-index': index } as CSSProperties}
                  >
                    {showGroup && (
                      <p className="digital-index-group" aria-hidden="true">{row.group}</p>
                    )}
                    <a
                      href={row.href}
                      className="digital-index-link"
                      aria-current={isCurrent ? 'location' : undefined}
                      onPointerMove={(event) => {
                        if (hoverIndex !== index && event.pointerType === 'mouse' && window.matchMedia('(min-width: 768px) and (hover: hover)').matches) {
                          setHoverIndex(index);
                        }
                      }}
                      onFocus={(event) => setFocusIndex(event.currentTarget.matches(':focus-visible') ? index : null)}
                      onBlur={() => setFocusIndex(null)}
                    >
                      <span className="digital-index-num" aria-hidden="true">
                        {row.number}
                      </span>

                      <span className="digital-index-copy">
                        <span className="digital-index-title-mask">
                          <span className="digital-index-title">{row.title}</span>
                        </span>
                        <span className="digital-index-label">{row.shortLabel}</span>
                      </span>

                      <span className="digital-index-affordance" aria-hidden="true">
                        <span className="digital-index-open">انتقل</span>
                        <span className="digital-index-arrow"><Icon name="arrow" /></span>
                      </span>
                      <span className="digital-index-mobile-strip" aria-hidden="true">
                        <IndexImage row={row} />
                      </span>
                    </a>
                  </li>
                );
              })}
            </ol>
          </nav>

          <div className="digital-index-stage-col" aria-hidden="true">
            <div
              className="digital-index-stage"
              style={{ '--index-stage-shift': `${(previewIndex / (digitalIndexRows.length - 1) - 0.5) * 26}px` } as CSSProperties}
              data-keyboard={focusIndex !== null || undefined}
            >
              <div className="digital-index-frame" ref={previewFrame}>
                {stage.previous !== null && (
                  <IndexPreview key={stage.previous} row={digitalIndexRows[stage.previous]} />
                )}
                <IndexPreview key={stage.current} row={digitalIndexRows[stage.current]} incoming={stage.previous !== null} />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function IndexPreview({ row, incoming }: { row: DigitalIndexRow; incoming?: boolean }) {
  return (
    <div className={`digital-index-layer${incoming ? ' is-incoming' : ''}`}>
      <IndexImage row={row} />
      <div className="digital-index-frame-vignette" />
      <div className="digital-index-caption">
        <span className="digital-index-caption-num">{row.number}</span>
        <span className="digital-index-caption-text">{row.title}</span>
      </div>
    </div>
  );
}

function IndexImage({ row }: { row: DigitalIndexRow }) {
  return (
    <img
      src={row.image}
      alt=""
      width={row.imageWidth}
      height={row.imageHeight}
      loading="lazy"
      decoding="async"
      style={row.objectPosition ? { objectPosition: row.objectPosition } : undefined}
      onError={(event) => { event.currentTarget.hidden = true; }}
    />
  );
}
