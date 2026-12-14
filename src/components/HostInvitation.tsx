import { activeCoupleNames, activeSide } from '../config/side';
import { copy } from '../config/wedding';
import { Reveal } from './ui/Reveal';

/**
 * Section 4b — after the countdown: "Dhing Family invites you to join us for
 * the wedding celebration of Monil & Steffi" (the Khatol Family, and Steffi
 * first, on the bride's invitation).
 */
export function HostInvitation() {
  return (
    <section className="section !pt-6 !pb-0 text-center">
      <Reveal>
        <p className="mx-auto max-w-md">
          <span className="block font-cinzel text-[0.95rem] font-semibold tracking-[0.24em] text-gold-deep uppercase sm:text-base">
            {activeSide.hostFamily}
          </span>{' '}
          <span className="mt-1.5 block font-display text-[1.2rem] leading-snug text-brown italic sm:text-[1.35rem]">
            {copy.couple.invite}
          </span>{' '}
          <span className="text-gold-foil shimmer mt-2 block font-script text-[clamp(2.6rem,11*var(--vw),4rem)] leading-[1.15]">
            {activeCoupleNames}
          </span>
        </p>
      </Reveal>
    </section>
  );
}
