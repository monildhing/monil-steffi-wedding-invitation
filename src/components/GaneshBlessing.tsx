import { m } from 'framer-motion';
import { useState } from 'react';
import { artwork } from '../config/assets';
import { copy } from '../config/wedding';
import { resolveAsset } from '../lib/assets';
import { ArchTop, TempleBells, TempleSkyline } from './art/BlessingArt';
import { Ganesha } from './art/Ganesha';
import { BlossomSpray } from './art/OpeningArt';
import { Divider, Mandala } from './art/Ornaments';
import { EASE_ROYAL, Reveal } from './ui/Reveal';

const GOLD = '#B8955A';

/** Section 2 — Shri Ganeshaya Namah: the ceremonial invocation and blessing, under a cusped arch. */
export function GaneshBlessing() {
  const customArt = resolveAsset(artwork.ganesha.src);
  const [artFailed, setArtFailed] = useState(false);

  return (
    <section
      id="blessing"
      aria-labelledby="blessing-title"
      className="relative flex min-h-[100svh] flex-col items-center overflow-hidden px-6 pt-[clamp(4rem,11svh,6.5rem)] pb-[clamp(11rem,27svh,15rem)]"
    >
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_50%_34%,rgba(255,250,238,.95),transparent_62%)]" />
      <Scenery />

      <div className="relative mx-auto max-w-2xl text-center">
        <Reveal y={10}>
          <p lang="sa" className="font-devanagari text-[clamp(1.05rem,4.6*var(--vw),1.35rem)] text-crimson">
            {copy.invocationDevanagari}
          </p>
        </Reveal>
        <Reveal y={10} delay={0.1}>
          <Divider color={GOLD} className="mx-auto mt-1.5 h-5 w-[min(52*var(--vw),230px)]" />
        </Reveal>

        <m.div
          className="relative mx-auto mt-[1.4svh] w-[min(64*var(--vw),290px,34svh)] [@media(max-height:760px)]:w-[min(64*var(--vw),30svh)]"
          initial={{ opacity: 0, scale: 0.9, y: 18 }}
          whileInView={{ opacity: 1, scale: 1, y: 0 }}
          viewport={{ once: true, amount: 0.4 }}
          transition={{ duration: 1.6, ease: EASE_ROYAL, delay: 0.15 }}
        >
          {/* a faint mandala behind the halo, turning into place */}
          <m.div
            aria-hidden="true"
            className="pointer-events-none absolute left-1/2 top-1/2 w-[132%] -translate-x-1/2 -translate-y-1/2"
            initial={{ opacity: 0, rotate: -20, scale: 0.9 }}
            whileInView={{ opacity: 0.14, rotate: 0, scale: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 2.4, ease: EASE_ROYAL }}
          >
            <Mandala className="h-auto w-full" />
          </m.div>
          <div aria-hidden="true" className="absolute inset-[16%] rounded-full bg-[radial-gradient(circle,rgba(233,211,166,.55),rgba(233,211,166,0)_70%)] blur-xl" />
          {customArt && !artFailed ? (
            <img
              src={customArt}
              alt={artwork.ganesha.alt}
              className="relative h-auto w-full object-contain"
              decoding="async"
              onError={() => setArtFailed(true)}
            />
          ) : (
            <Ganesha halo embossed className="relative h-auto w-full drop-shadow-[0_3px_3px_rgba(120,82,34,.28)]" />
          )}
        </m.div>

        <Reveal delay={0.35}>
          <h2
            id="blessing-title"
            className="mt-[2.2svh] font-cinzel text-[clamp(1rem,4.6*var(--vw),1.5rem)] font-semibold tracking-[0.1em] whitespace-nowrap text-crimson uppercase"
          >
            {copy.invocation}
          </h2>
        </Reveal>
        <Reveal delay={0.45}>
          <Divider color={GOLD} className="mx-auto mt-2 h-5 w-[min(72*var(--vw),330px)]" />
        </Reveal>
        <Reveal delay={0.55}>
          <p className="mx-auto mt-[1.8svh] max-w-xl font-display text-[clamp(1.05rem,4.2*var(--vw),1.4rem)] leading-relaxed text-ink italic">
            {copy.blessing.message}
          </p>
        </Reveal>
      </div>
    </section>
  );
}

/* ─── Arch frame, bells, flowers and temple ──────────────────────────────── */

function Scenery() {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0">
      <TempleSkyline className="absolute inset-x-[11px] bottom-[clamp(3.5rem,8svh,5rem)] max-h-[22svh] w-[calc(100%-22px)] opacity-70 [mask-image:linear-gradient(to_top,#000_70%,transparent)]" />
      {/* the frame: the arch across the top, gold rules down the sides and along the foot */}
      <div className="absolute inset-[10px] flex flex-col">
        <ArchTop className="w-full shrink-0" />
        <div className="-mt-px flex-1 border-x border-b border-[#C4A36A]/70" />
      </div>
      <BlossomSpray flower="bloom" className="absolute left-0 top-0 w-[clamp(150px,44*var(--vw),210px)]" />
      <BlossomSpray flower="bloom" className="absolute bottom-0 left-0 w-[clamp(150px,46*var(--vw),210px)] -scale-y-100" />
      <BlossomSpray flower="bloom" className="absolute bottom-0 right-0 w-[clamp(150px,46*var(--vw),210px)] -scale-100" />
      <TempleBells className="absolute left-[3%] top-0 w-[clamp(50px,15*var(--vw),68px)]" />
      <TempleBells className="absolute right-[3%] top-0 w-[clamp(50px,15*var(--vw),68px)] -scale-x-100" />
    </div>
  );
}
