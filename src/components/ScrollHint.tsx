import { AnimatePresence, m, useMotionValueEvent, useScroll } from 'framer-motion';
import { ChevronsDown } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useMusic } from '../context/MusicContext';
import { EASE_ROYAL } from './ui/Reveal';

/** Delay after opening before the hint appears, so the blessing settles first. */
const SHOW_AFTER_MS = 1800;
/** Scrolling this far (px) shows the guest already knows; the hint goes for good. */
const DISMISS_AT = 24;

/**
 * A gentle "Scroll down" cue at the bottom of the first screen. The blessing
 * fills the whole phone screen, so some guests don't realise there's more below.
 * The cue bobs until the guest scrolls, then fades away and stays gone.
 * Tapping it scrolls to the next section.
 */
export function ScrollHint() {
  const { available: musicShown } = useMusic();
  const { scrollY } = useScroll();
  const [ready, setReady] = useState(false);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      if (window.scrollY > DISMISS_AT) setDismissed(true);
      setReady(true);
    }, SHOW_AFTER_MS);
    return () => clearTimeout(timer);
  }, []);

  useMotionValueEvent(scrollY, 'change', (y) => {
    if (y > DISMISS_AT) setDismissed(true);
  });

  const scrollOn = () => {
    setDismissed(true);
    document.querySelector('#couple')?.scrollIntoView({ behavior: 'smooth' });
  };

  // Above the music control's row (and its "Now playing" label) when that is shown.
  const bottom = `calc(max(1rem, env(safe-area-inset-bottom)) + ${musicShown ? '4rem' : '0rem'})`;

  return (
    <AnimatePresence>
      {ready && !dismissed && (
        <m.div
          key="scroll-hint"
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 8, transition: { duration: 0.35 } }}
          transition={{ duration: 0.7, ease: EASE_ROYAL }}
          className="pointer-events-none fixed inset-x-0 z-40 mx-auto flex max-w-(--app-width) justify-center"
          style={{ bottom }}
        >
          <button
            type="button"
            onClick={scrollOn}
            aria-label="Scroll down to see the rest of the invitation"
            className="pointer-events-auto flex flex-col items-center gap-0.5 rounded-full border border-gold/45 bg-ivory/90 px-5 pt-2 pb-1.5 shadow-[0_12px_30px_-14px_rgba(61,43,31,.55)] backdrop-blur-md transition hover:bg-cream"
          >
            <span className="font-cinzel text-[0.66rem] font-medium tracking-[0.24em] text-maroon uppercase">Scroll down</span>
            <m.span
              aria-hidden="true"
              className="text-gold-deep"
              animate={{ y: [0, 4, 0] }}
              transition={{ duration: 1.6, repeat: Infinity, ease: 'easeInOut' }}
            >
              <ChevronsDown className="size-[18px]" />
            </m.span>
          </button>
        </m.div>
      )}
    </AnimatePresence>
  );
}
