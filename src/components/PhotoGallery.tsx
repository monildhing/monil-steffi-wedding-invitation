import { AnimatePresence, m } from 'framer-motion';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { useCallback, useEffect, useRef, useState, type CSSProperties, type PointerEvent } from 'react';
import { createPortal } from 'react-dom';
import { gallery, type GalleryPhoto } from '../config/assets';
import { activeSide } from '../config/side';
import { copy } from '../config/wedding';
import { resolveAsset, resolveThumb } from '../lib/assets';
import { EASE_ROYAL } from './ui/Reveal';
import { SectionHeading } from './ui/SectionHeading';

interface Photo extends GalleryPhoto {
  full: string;
  thumb: string;
}

const GAP = '0.625rem';

/** Grid placement for each size (the grid has two columns). */
const SPAN: Record<GalleryPhoto['size'], string> = {
  wide: 'col-span-2 row-span-2',
  tall: 'row-span-2',
  small: '',
};

/** This invitation's photos whose file exists, with their full-size and grid URLs (none where the gallery is off). */
const photos: Photo[] = (activeSide.gallery ? gallery : []).flatMap((photo) => {
  if (photo.sides && !photo.sides.includes(activeSide.id)) return [];
  const full = resolveAsset(photo.src);
  return full ? [{ ...photo, full, thumb: resolveThumb(photo.src) ?? full }] : [];
});

/**
 * "Our Story in Frames": the couple's photographs in a two-column grid.
 * The grid loads small versions; the full photo loads only when a guest taps
 * one. Hidden on the evening-only and Wedding-only invitations (`gallery: false`) and until at
 * least one photo exists.
 */
export function PhotoGallery() {
  const [open, setOpen] = useState<number | null>(null);
  const triggers = useRef<(HTMLButtonElement | null)[]>([]);

  const close = useCallback(() => {
    // Return keyboard focus to the photo that was opened.
    if (open !== null) triggers.current[open]?.focus();
    setOpen(null);
  }, [open]);

  if (photos.length === 0) return null;

  return (
    <section id="gallery" aria-labelledby="gallery-title" className="section">
      <SectionHeading id="gallery-title" eyebrow={copy.gallery.eyebrow} title={copy.gallery.heading}>
        {copy.gallery.intro}
      </SectionHeading>

      {/* Row height = two-thirds of a column, so landscape photos fit a cell exactly. */}
      <div className="@container mx-auto mt-10 max-w-md">
        <ul
          className="grid grid-flow-dense grid-cols-2"
          style={{ gap: GAP, gridAutoRows: `calc((100cqw - ${GAP}) / 3)` }}
        >
          {photos.map((photo, index) => (
            <m.li
              key={photo.src}
              className={SPAN[photo.size]}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.8, ease: EASE_ROYAL }}
            >
              <button
                ref={(el) => {
                  triggers.current[index] = el;
                }}
                type="button"
                onClick={() => setOpen(index)}
                aria-label={`View photo ${index + 1} of ${photos.length}: ${photo.alt}`}
                className="group relative block h-full w-full overflow-hidden rounded-[14px] border border-gold/40 bg-cream shadow-[0_18px_36px_-24px_rgba(61,43,31,.6)]"
              >
                <img
                  src={photo.thumb}
                  alt=""
                  loading="lazy"
                  decoding="async"
                  draggable={false}
                  className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.04]"
                  style={{ objectPosition: photo.focus ?? '50% 50%' }}
                />
                <span aria-hidden="true" className="pointer-events-none absolute inset-[5px] rounded-[10px] border border-ivory/35" />
              </button>
            </m.li>
          ))}
        </ul>
        <p className="mt-5 text-center font-display text-[1.05rem] text-brown italic">{copy.gallery.hint}</p>
      </div>

      {createPortal(
        <AnimatePresence>
          {open !== null && <Lightbox photos={photos} index={open} onIndex={setOpen} onClose={close} />}
        </AnimatePresence>,
        document.body,
      )}
    </section>
  );
}

interface LightboxProps {
  photos: Photo[];
  index: number;
  onIndex: (index: number) => void;
  onClose: () => void;
}

/** Full-screen photo viewer: swipe, arrow keys or buttons to move; Esc or ✕ to close. */
function Lightbox({ photos, index, onIndex, onClose }: LightboxProps) {
  const dialog = useRef<HTMLDivElement>(null);
  const closeButton = useRef<HTMLButtonElement>(null);
  const swipeStart = useRef<{ x: number; y: number } | null>(null);
  const [loaded, setLoaded] = useState<Record<number, boolean>>({});
  const photo = photos[index];
  const count = photos.length;
  const go = useCallback((step: number) => onIndex((index + step + count) % count), [index, count, onIndex]);

  // Lock page scroll and move focus into the viewer while it is open.
  useEffect(() => {
    const root = document.documentElement;
    const previous = root.style.overflow;
    root.style.overflow = 'hidden';
    closeButton.current?.focus();
    return () => {
      root.style.overflow = previous;
    };
  }, []);

  // Fetch the neighbours so the next swipe is instant.
  useEffect(() => {
    if (count < 2) return;
    for (const step of [1, -1]) new Image().src = photos[(index + step + count) % count].full;
  }, [index, count, photos]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
      else if (event.key === 'ArrowRight') go(1);
      else if (event.key === 'ArrowLeft') go(-1);
      else if (event.key === 'Tab' && dialog.current) {
        // Keep keyboard focus inside the viewer.
        const items = [...dialog.current.querySelectorAll<HTMLElement>('button')];
        const first = items[0];
        const last = items[items.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [go, onClose]);

  const onPointerDown = (event: PointerEvent) => {
    swipeStart.current = { x: event.clientX, y: event.clientY };
  };
  const onPointerUp = (event: PointerEvent) => {
    const start = swipeStart.current;
    swipeStart.current = null;
    if (!start) return;
    const dx = event.clientX - start.x;
    const dy = event.clientY - start.y;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) go(dx < 0 ? 1 : -1);
    else if (Math.abs(dx) < 8 && Math.abs(dy) < 8) onClose();
  };

  const navButton =
    'absolute top-1/2 z-10 flex size-11 -translate-y-1/2 items-center justify-center rounded-full border border-champagne/40 bg-ink/45 text-ivory backdrop-blur transition hover:bg-ink/70';
  const safeTop: CSSProperties = { top: 'max(0.75rem, env(safe-area-inset-top))' };

  return (
    <m.div
      ref={dialog}
      role="dialog"
      aria-modal="true"
      aria-label={`Photo ${index + 1} of ${count}`}
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#140a0e]/95 backdrop-blur-sm"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.3 }}
    >
      <p style={safeTop} className="absolute left-4 z-10 py-3 font-cinzel text-[0.7rem] tracking-[0.3em] text-champagne" aria-live="polite">
        {index + 1} / {count}
      </p>
      <button
        ref={closeButton}
        type="button"
        onClick={onClose}
        aria-label="Close photo"
        style={safeTop}
        className="absolute right-3 z-10 flex size-11 items-center justify-center rounded-full border border-champagne/40 bg-ink/45 text-ivory backdrop-blur transition hover:bg-ink/70"
      >
        <X className="size-5" aria-hidden="true" />
      </button>

      {/* Swipe left or right to move; a plain tap anywhere but the buttons closes the viewer. */}
      <div
        className="absolute inset-0 flex touch-pan-y items-center justify-center px-2 py-16 select-none"
        onPointerDown={onPointerDown}
        onPointerUp={onPointerUp}
        onPointerCancel={() => (swipeStart.current = null)}
      >
        <AnimatePresence mode="popLayout" initial={false}>
          <m.div
            key={photo.src}
            className="pointer-events-none relative flex h-full w-full items-center justify-center"
            initial={{ opacity: 0, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.97 }}
            transition={{ duration: 0.35, ease: EASE_ROYAL }}
          >
            {/* The small version is already cached, so it shows at once; the full photo fades in over it. */}
            {!loaded[index] && (
              <img src={photo.thumb} alt="" aria-hidden="true" draggable={false} className="absolute max-h-full max-w-full object-contain blur-[1px]" />
            )}
            <img
              src={photo.full}
              alt={photo.alt}
              draggable={false}
              decoding="async"
              onLoad={() => setLoaded((all) => ({ ...all, [index]: true }))}
              className={`relative max-h-full max-w-full rounded-[6px] object-contain shadow-[0_30px_60px_-30px_rgba(0,0,0,.8)] transition-opacity duration-500 ${
                loaded[index] ? 'opacity-100' : 'opacity-0'
              }`}
            />
          </m.div>
        </AnimatePresence>
      </div>

      {count > 1 && (
        <>
          <button type="button" onClick={() => go(-1)} aria-label="Previous photo" className={`${navButton} left-2`}>
            <ChevronLeft className="size-5" aria-hidden="true" />
          </button>
          <button type="button" onClick={() => go(1)} aria-label="Next photo" className={`${navButton} right-2`}>
            <ChevronRight className="size-5" aria-hidden="true" />
          </button>
        </>
      )}

      <p className="absolute inset-x-0 px-6 text-center font-display text-[1.05rem] text-cream/80 italic" style={{ bottom: 'max(1rem, env(safe-area-inset-bottom))' }}>
        {photo.alt}
      </p>
    </m.div>
  );
}
