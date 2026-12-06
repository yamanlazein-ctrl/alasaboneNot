import { Button } from '@ui-sdk/react/button';
import { Radio, RadioGroup } from '@ui-sdk/react/radio';
import { useCallback, useImperativeHandle, useRef, useState, type Ref } from 'react';
import { books, categories, defaultBook, featured, type Category } from '../lib/books';
import { scrollProgress, type SectionBounds, setScrollProperty } from '../lib/scroll-progress';
import { BookDetail, type OpenVolume } from './book-detail';
import { Icon } from './icon';
import { LibraryShelf, type ShelfControls } from './library-shelf';
import { LibrarySearch } from './library-search';

const libraryNumber = new Intl.NumberFormat('ar-EG');
const categoryTotals = categories.map((category) => books.filter((book) => book.category === category).length);

export type LibraryFrame = {
  update(viewport: number, reduced: boolean, bounds: SectionBounds, headingTop?: number): boolean;
  navigate(category: number, book?: number): void;
};

export function LibrarySection({ ref }: { ref: Ref<LibraryFrame> }) {
  const section = useRef<HTMLElement>(null);
  const background = useRef<HTMLDivElement>(null);
  const heading = useRef<HTMLElement>(null);
  const shelfPanel = useRef<HTMLDivElement>(null);
  const photo = useRef<HTMLImageElement>(null);
  const search = useRef<HTMLButtonElement>(null);
  const details = useRef<HTMLButtonElement>(null);
  const controls = useRef<ShelfControls>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const [selected, setSelected] = useState(defaultBook);
  const [volume, setVolume] = useState<OpenVolume | null>(null);
  const [modalBusy, setModalBusy] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);

  const selectedBook = books[selected];
  const locked = modalBusy || volume !== null;

  const handleCloseVolume = useCallback(() => {
    setVolume(null);
  }, []);

  const handleOpenVolume = useCallback((index: number, cover: HTMLElement, trigger: HTMLElement) => {
    if (modalBusy || volume) return;
    setVolume({ book: books[index], cover, trigger });
  }, [modalBusy, volume]);

  useImperativeHandle(ref, () => ({
    navigate(category, book) {
      setSearchOpen(false);
      controls.current?.select(book ?? featured[category] ?? defaultBook);
      if (location.hash === '#library') section.current?.scrollIntoView();
      else location.hash = 'library';
    },
    update(viewport, reduced, bounds, headingTop) {
      if (!section.current) return false;
      const { top, bottom } = bounds;
      const exposure = (viewport - top) / viewport;
      const isMobile = window.innerWidth < 768;

      if (headingTop !== undefined) {
        const navBottom = window.innerWidth < 1024 ? 66 : 76;
        const clearance = headingTop - navBottom;
        const visibility = reduced ? Number(clearance >= 0) : scrollProgress(clearance, 0, 24);
        setScrollProperty(heading.current, '--library-heading-clearance', String(visibility));
      }

      if (reduced) {
        section.current.removeAttribute('data-entering');
        if (background.current) background.current.style.opacity = '';
        if (photo.current) photo.current.style.transform = '';
        setScrollProperty(background.current, '--library-bg-in', '1');
        setScrollProperty(heading.current, '--library-intro-in', '1');
        setScrollProperty(shelfPanel.current, '--library-shelf-in', '1');
        return top < viewport * 0.42 && bottom > 84;
      }

      const room = scrollProgress(exposure, -0.06, 0.54);
      const lettering = scrollProgress(exposure, 0.04, 0.48);
      const booksVisible = scrollProgress(exposure, 0.2, 0.72);

      const entering = exposure > -0.08 && exposure < 0.92;
      if (entering) section.current.dataset.entering = 'true';
      else section.current.removeAttribute('data-entering');

      if (background.current) {
        background.current.style.opacity = String(isMobile ? room : 0.18 + room * 0.82);
      }
      if (photo.current) {
        photo.current.style.transform = isMobile || room === 1
          ? ''
          : `translate3d(0, ${((1 - room) * 24).toFixed(1)}px, 0) scale(${(1 + (1 - room) * 0.05).toFixed(4)})`;
      }
      setScrollProperty(background.current, '--library-bg-in', String(isMobile ? 1 : room));
      setScrollProperty(heading.current, '--library-intro-in', String(lettering));
      setScrollProperty(shelfPanel.current, '--library-shelf-in', String(booksVisible));
      return top < viewport * 0.42 && bottom > 84;
    },
  }), []);

  function step(direction: number) {
    setSearchOpen(false);
    controls.current?.step(direction);
  }

  function selectCategory(category: Category | null) {
    if (!category) return;
    setSearchOpen(false);
    controls.current?.select(featured[categories.indexOf(category)]);
  }

  return (
    <section id="library" className="library" aria-labelledby="library-title" ref={section}>
      <div className="library-background" ref={background} aria-hidden="true">
        <img ref={photo} src="/images/library-stage.webp" alt="" width={1673} height={940} loading="lazy" decoding="async" />
      </div>
      <header className="library-heading" ref={heading}>
        <div className="library-heading-main">
          <h2 id="library-title">المكتبة العلمية</h2>
          <p className="library-subtitle">مختارات من مؤلفات الشيخ محمد علي الصابوني</p>
        </div>
        <p className="library-count">{libraryNumber.format(books.length)} مؤلّفاً</p>
      </header>
      <div className="library-tools">
        <div className="library-tabs-block">
          <RadioGroup
            className="library-tabs"
            aria-label="أبواب المكتبة"
            aria-describedby="library-tabs-hint"
            value={selectedBook.category}
            onValueChange={selectCategory}
          >
            {categories.map((category, index) => (
              <Radio key={category} value={category} aria-label={category}
                onClick={() => {
                  if (category === selectedBook.category && selected !== featured[index]) selectCategory(category);
                }}>
                {category}
                <small aria-hidden="true">{libraryNumber.format(categoryTotals[index])}</small>
              </Radio>
            ))}
          </RadioGroup>
          <p id="library-tabs-hint" className="library-tabs-hint">يحدّد الباب وينتقل إلى أبرز مؤلّف فيه على الرف.</p>
        </div>
        <div className="library-search" data-expanded={searchOpen}>
          <Button className="library-search-trigger" ref={search} aria-expanded={searchOpen}
            aria-controls="library-search-panel" hidden={searchOpen} onClick={() => setSearchOpen(true)}>
            <Icon name="search" />ابحث عن كتاب
          </Button>
          {searchOpen ? <LibrarySearch onClose={() => {
            setSearchOpen(false);
            requestAnimationFrame(() => search.current?.focus({ preventScroll: true }));
          }} onSelect={(book) => {
            setSearchOpen(false);
            controls.current?.select(book.id);
            details.current?.focus({ preventScroll: true });
          }} /> : <div id="library-search-panel" hidden />}
        </div>
      </div>
      <div className="library-shelf-panel" ref={shelfPanel}>
        <div className="library-shelf-scene">
          <div className="library-shelf-arrows">
            <Button className="library-shelf-arrow" onClick={() => step(-1)} aria-label="الكتاب السابق">
              <Icon name="right" />
            </Button>
            <Button className="library-shelf-arrow" onClick={() => step(1)} aria-label="الكتاب التالي">
              <Icon name="left" />
            </Button>
          </div>
          <LibraryShelf
            selected={selected}
            onSelect={setSelected}
            controls={controls}
            hiddenBook={volume?.book.id ?? null}
            locked={locked}
            onOpen={handleOpenVolume}
          />
        </div>
        <div className="library-controls">
          <div className="library-controls-copy" aria-live="polite" aria-atomic="true">
            <p>{selectedBook.title}</p>
            <small>{selectedBook.category}<span aria-hidden="true"> · </span>{selectedBook.contribution}</small>
          </div>
          <span className="library-position">
            <bdi>{libraryNumber.format(selected + 1)}</bdi>
            <span>من</span>
            <bdi>{libraryNumber.format(books.length)}</bdi>
          </span>
          <Button
            className="library-details-button"
            ref={details}
            aria-haspopup="dialog"
            disabled={locked}
            onClick={() => {
              setSearchOpen(false);
              controls.current?.open();
            }}
          >
            عرض تفاصيل الكتاب<Icon name="arrow" />
          </Button>
        </div>
      </div>
      <BookDetail
        volume={volume}
        dialogRef={dialog}
        onClose={handleCloseVolume}
        onBusyChange={setModalBusy}
      />
    </section>
  );
}
