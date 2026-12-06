import { m } from 'framer-motion';
import { photos } from '../config/assets';
import { activeCoupleNames, activeSide } from '../config/side';
import { copy, venues, wedding } from '../config/wedding';
import { Monogram } from './art/Monogram';
import { CornerFrame, Divider } from './art/Ornaments';
import { FloatingPetals, GoldParticles } from './ui/Ambient';
import { Caricature } from './ui/Caricature';
import { PhotoFrame } from './ui/PhotoFrame';
import { EASE_ROYAL, Reveal } from './ui/Reveal';

/**
 * Section 9 — the closing "With Love" thank-you and the page footer.
 * On an invitation with `familiesSignoff` (the bride's), both families' photo
 * comes last, after the couple's sign-off.
 */
export function Footer() {
  const venue = venues[wedding.mainVenueId];
  const families = activeSide.familiesSignoff;
  return (
    <footer id="thank-you" aria-labelledby="thanks-title" className="relative overflow-hidden bg-forest text-ivory">
      <div aria-hidden="true" className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_20%,rgba(216,189,145,.18),transparent_60%),radial-gradient(ellipse_at_50%_100%,rgba(100,31,50,.45),transparent_60%)]" />
      <CornerFrame color="#D8BD91" className="w-16 opacity-70 sm:w-28" />
      <FloatingPetals count={10} seed={11} />
      <GoldParticles count={20} />

      <div className="relative mx-auto max-w-3xl px-6 pt-24 pb-12 text-center sm:pt-32">
        <Reveal>
          <p className="eyebrow !text-champagne">{copy.closing.eyebrow}</p>
        </Reveal>

        <div className="relative mx-auto mt-10 w-[min(70*var(--vw),300px)]">
          <Reveal>
            <PhotoFrame asset={photos.closing} shape="arch" initials="M & S" className="aspect-[4/5] w-full !bg-forest" parallax />
          </Reveal>
          <m.div
            className="absolute -bottom-8 -left-8 w-24 sm:-left-14 sm:w-28"
            initial={{ opacity: 0, scale: 0.6, rotate: 10 }}
            whileInView={{ opacity: 1, scale: 1, rotate: 0 }}
            viewport={{ once: true, amount: 0.6 }}
            transition={{ duration: 0.9, delay: 0.3, ease: EASE_ROYAL }}
          >
            <Caricature slot="closing" className="w-full" />
          </m.div>
        </div>

        <Reveal delay={0.1}>
          <Monogram reveal shimmer tone="champagne" knockout="#263A32" className="mx-auto mt-16 h-24 w-24 sm:h-28 sm:w-28" label={`${activeCoupleNames} monogram`} />
        </Reveal>

        <Reveal delay={0.15}>
          <h2 id="thanks-title" className="mt-6 font-display text-2xl text-cream/90 italic sm:text-3xl">
            {copy.closing.signoff}
          </h2>
          <p className="text-gold-foil shimmer mt-1 font-script text-[clamp(3.2rem,14*var(--vw),5.5rem)] leading-[1.15]">{activeCoupleNames}</p>
        </Reveal>

        <Reveal delay={0.2}>
          <Divider color="#D8BD91" className="mx-auto mt-4 h-6 w-44" />
          <p className="mx-auto mt-6 max-w-xl font-display text-[clamp(1.2rem,4.4*var(--vw),1.5rem)] leading-relaxed text-ivory/90 italic">{copy.closing.message}</p>
        </Reveal>

        {families && (
          <div className="mx-auto mt-16 max-w-md">
            <Reveal>
              {/* Uncropped: a 3 : 2 frame for a 3 : 2 photo, and no parallax zoom, so nobody at the edges is cut off. */}
              <PhotoFrame asset={photos.families} className="aspect-[3/2] w-full !bg-forest" />
            </Reveal>
            <Reveal delay={0.1}>
              <p className="mt-7 font-display text-xl text-cream/90 italic sm:text-2xl">{copy.closing.signoff}</p>
              <p className="mt-1 font-display text-[clamp(1.75rem,7.4*var(--vw),2.4rem)] leading-tight font-medium text-champagne">{families}</p>
            </Reveal>
          </div>
        )}

        <div className="mt-20 border-t border-champagne/20 pt-8">
          <p className="font-cinzel text-[0.68rem] tracking-[0.32em] text-champagne/80 uppercase">
            {wedding.datesLabel} · {venue.name}, {venue.city}
          </p>
          <p className="mt-3 text-xs text-cream/50">Made with love for our family &amp; friends.</p>
        </div>
      </div>
    </footer>
  );
}
