import { useImperativeHandle, useRef, type CSSProperties, type Ref } from 'react';
import Image from 'next/image';
import { digitalIndexRows, type DigitalIndexRow } from '../lib/digital-index';
import { clamp01, scrollProgress, type SectionBounds, setScrollProperty } from '../lib/scroll-progress';
import { Icon } from './icon';

export type DigitalIndexFrame = {
  update(viewport: number, reduced: boolean, bounds: SectionBounds, readingIndex?: number): boolean;
};

export function DigitalIndexSection({ ref }: { ref: Ref<DigitalIndexFrame> }) {
  const sectionRef = useRef<HTMLElement>(null);

  useImperativeHandle(
    ref,
    () => ({
      update(viewport, reduced, bounds) {
        const el = sectionRef.current;
        if (!el) return false;
        const exposure = (viewport - bounds.top) / Math.max(1, viewport);
        setScrollProperty(el, '--index-page-in', String(reduced ? 1 : scrollProgress(exposure, 0.04, 0.42)));

        const rows = el.querySelectorAll<HTMLElement>('.digital-index-row');
        const frames = Array.from(rows, (row) => {
          const media = row.querySelector<HTMLElement>('.digital-index-media');
          return (media ?? row).getBoundingClientRect();
        });
        const travel = Math.max(96, viewport * 0.28);
        const start = viewport * 0.96;
        const handoff = viewport * 0.5;
        rows.forEach((row, index) => {
          const top = frames[index].top;
          let open = clamp01((start - top) / travel);
          const nextTop = frames[index + 1]?.top;
          if (nextTop !== undefined && nextTop <= handoff) open = 1;
          if (reduced) open = 1;
          setScrollProperty(row, '--open', open.toFixed(3));
        });

        return bounds.top < Math.min(112, viewport * 0.18) && bounds.bottom > 84;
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
      aria-labelledby="digital-index-title"
    >
      <div className="digital-index-shell">
        <header className="digital-index-header">
          <p className="digital-index-eyebrow">دليل التصفّح السريع</p>
          <h2 id="digital-index-title">الفهرس الرقمي</h2>
        </header>

        <nav aria-label="فهرس الموقع">
          <ol className="digital-index-list">
            {digitalIndexRows.map((row, index) => {
              const showGroup = row.group !== lastGroup;
              lastGroup = row.group;
              const aspect = row.imageWidth / row.imageHeight;
              return (
                <li
                  key={row.id}
                  className="digital-index-row"
                  style={{ '--row-aspect': aspect, '--row-index': index } as CSSProperties}
                >
                  {showGroup && <p className="digital-index-group">{row.group}</p>}
                  <a className="digital-index-link" href={row.href}>
                    <span className="digital-index-copy">
                      <span className="digital-index-kicker">
                        <span className="digital-index-num">{row.number}</span>
                        <span className="digital-index-label">{row.shortLabel}</span>
                      </span>
                      <h3 className="digital-index-title">{row.title}</h3>
                    </span>
                    <span className="digital-index-media">
                      <IndexPhoto row={row} />
                      <span className="digital-index-arrow" aria-hidden="true">
                        <Icon name="arrow" />
                      </span>
                    </span>
                  </a>
                </li>
              );
            })}
          </ol>
        </nav>
      </div>
    </section>
  );
}

function IndexPhoto({ row }: { row: DigitalIndexRow }) {
  return (
    <Image
      className="digital-index-photo"
      src={row.image}
      alt={row.imageAlt}
      fill
      sizes="(max-width: 767px) 92vw, 42vw"
      style={row.objectPosition ? { objectPosition: row.objectPosition } : undefined}
    />
  );
}
