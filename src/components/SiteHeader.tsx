import { AnimatePresence, m, useMotionValueEvent, useScroll } from 'framer-motion';
import { useState } from 'react';
import { activeCoupleNames } from '../config/side';
import { Monogram } from './art/Monogram';
import { ShareIconButton } from './ShareButton';

const LINKS = [
  { href: '#couple', label: 'Couple' },
  { href: '#celebrations', label: 'Celebrations' },
  { href: '#venue', label: 'Venue' },
  { href: '#save-the-date', label: 'Save the Date' },
];

/** Slim header that appears once the guest scrolls into the invitation. */
export function SiteHeader() {
  const { scrollY } = useScroll();
  const [visible, setVisible] = useState(false);
  useMotionValueEvent(scrollY, 'change', (y) => setVisible(y > window.innerHeight * 0.6));

  return (
    <AnimatePresence>
      {visible && (
        <m.header
          initial={{ y: -80, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: -80, opacity: 0 }}
          transition={{ duration: 0.45, ease: [0.22, 0.61, 0.36, 1] }}
          className="fixed inset-x-0 top-0 z-40 mx-auto max-w-(--app-width) border-b border-champagne/50 bg-ivory/85 backdrop-blur-md"
          style={{ paddingTop: 'env(safe-area-inset-top)' }}
        >
          <nav aria-label="Invitation sections" className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-3 px-4 sm:h-16 sm:px-6">
            <a href="#blessing" className="flex items-center gap-2.5" aria-label={`${activeCoupleNames} — back to top`}>
              <Monogram className="size-9 sm:size-10" />
              <span className="hidden font-script text-2xl text-maroon sm:inline">{activeCoupleNames}</span>
            </a>
            <ul className="hidden items-center gap-7 lg:flex">
              {LINKS.map((link) => (
                <li key={link.href}>
                  <a href={link.href} className="font-cinzel text-[0.7rem] font-medium tracking-[0.22em] text-ink/80 uppercase transition-colors hover:text-maroon">
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
            <div className="flex items-center gap-2">
              <ShareIconButton />
              <a href="#rsvp" className="btn btn-primary !min-h-10 !px-5 !py-2 !text-[0.68rem]">
                RSVP
              </a>
            </div>
          </nav>
        </m.header>
      )}
    </AnimatePresence>
  );
}
