import { m, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import { useRef } from 'react';
import { photos } from '../config/assets';
import { activeDates, activeSide } from '../config/side';
import { copy, couple } from '../config/wedding';
import { Diamond } from './art/Ornaments';
import { Caricature } from './ui/Caricature';
import { PhotoFrame } from './ui/PhotoFrame';
import { EASE_ROYAL, Reveal } from './ui/Reveal';
import { SectionHeading } from './ui/SectionHeading';

/** Section 3 — "Two Hearts, One Beautiful Journey". */
export function CoupleIntroduction() {
  // In this invitation's order: Steffi first on the bride's.
  const [first, second] = activeSide.order.map((partner) => couple[partner]);
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] });
  const sink = useTransform(scrollYProgress, [0, 1], reduce ? [0, 0] : [-20, 28]);

  return (
    <section id="couple" aria-labelledby="couple-title" className="section bg-gradient-to-b from-transparent via-cream/60 to-transparent">
      <SectionHeading id="couple-title" eyebrow={copy.couple.eyebrow} title={copy.couple.heading} />

      {/* Editorial name lock-up */}
      <div className="mx-auto mt-10 max-w-3xl text-center sm:mt-16">
        <Reveal>
          <p className="font-display text-[clamp(2.1rem,9.4*var(--vw),5.2rem)] leading-[0.95] font-medium tracking-[0.05em] text-maroon uppercase">
            {first.firstName} <span className="text-ink/80">{first.lastName}</span>
          </p>
        </Reveal>
        <Reveal delay={0.12}>
          <p aria-hidden="true" className="text-gold-foil shimmer my-1 font-script text-[clamp(3rem,13*var(--vw),5.5rem)] leading-[1.1]">
            &amp;
          </p>
          <span className="sr-only">and</span>
        </Reveal>
        <Reveal delay={0.22}>
          <p className="font-display text-[clamp(2.1rem,9.4*var(--vw),5.2rem)] leading-[0.95] font-medium tracking-[0.05em] text-maroon uppercase">
            {second.firstName} <span className="text-ink/80">{second.lastName}</span>
          </p>
        </Reveal>
        <Reveal delay={0.32}>
          <div className="mt-7 flex items-center justify-center gap-3 font-cinzel text-[0.8rem] tracking-[0.3em] text-gold-deep uppercase sm:text-sm">
            <Diamond className="size-2" />
            <span>{activeDates.label}</span>
            <Diamond className="size-2" />
          </div>
        </Reveal>
      </div>

      {/* Couple photograph (the prayer photo on the evening-only invitations) */}
      <div ref={ref} className="mx-auto mt-12 w-full max-w-sm sm:mt-20">
        <m.div style={{ y: sink }}>
          <Reveal>
            <div className="relative">
              <PhotoFrame asset={photos[activeSide.couplePhoto]} shape="rect" initials={`${first.firstName[0]} & ${second.firstName[0]}`} className="aspect-[4/5] w-full" parallax />
              <m.div
                className="absolute -bottom-10 -right-3 w-28 sm:-right-8 sm:w-32"
                initial={{ opacity: 0, scale: 0.6, rotate: -12 }}
                whileInView={{ opacity: 1, scale: 1, rotate: 0 }}
                viewport={{ once: true, amount: 0.6 }}
                transition={{ duration: 0.9, delay: 0.3, ease: EASE_ROYAL }}
              >
                <Caricature slot="couple" className="w-full" />
              </m.div>
            </div>
          </Reveal>
        </m.div>
      </div>
    </section>
  );
}
