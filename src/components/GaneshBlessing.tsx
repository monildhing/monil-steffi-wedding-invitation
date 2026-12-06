import { m } from 'framer-motion';
import { useState } from 'react';
import { artwork } from '../config/assets';
import { copy } from '../config/wedding';
import { resolveAsset } from '../lib/assets';
import { Ganesha } from './art/Ganesha';
import { CornerFrame, Divider, Mandala } from './art/Ornaments';
import { FloatingPetals } from './ui/Ambient';
import { EASE_ROYAL, Reveal } from './ui/Reveal';

/** Section 2 — Shri Ganeshaya Namah: the ceremonial invocation and blessing. */
export function GaneshBlessing() {
  const customArt = resolveAsset(artwork.ganesha.src);
  const [artFailed, setArtFailed] = useState(false);

  return (
    <section
      id="blessing"
      aria-labelledby="blessing-title"
      className="relative flex min-h-[100svh] items-center justify-center overflow-hidden px-6 py-24"
    >
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_50%_38%,rgba(255,250,238,.95),transparent_62%)]" />
      <m.div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-[40%] w-[min(165*var(--vw),1000px)] -translate-x-1/2 -translate-y-1/2"
        initial={{ opacity: 0, rotate: -20, scale: 0.9 }}
        whileInView={{ opacity: 0.11, rotate: 0, scale: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 2.4, ease: EASE_ROYAL }}
      >
        <Mandala className="h-auto w-full" />
      </m.div>
      <CornerFrame className="w-20 sm:w-28 lg:w-36" />
      <FloatingPetals count={9} seed={5} />

      <div className="relative mx-auto max-w-2xl text-center">
        <Reveal y={10}>
          <p lang="sa" className="font-devanagari text-lg text-maroon/90 sm:text-xl">
            {copy.invocationDevanagari}
          </p>
        </Reveal>

        <m.div
          className="relative mx-auto mt-6 w-[min(72*var(--vw),300px)] sm:w-[340px]"
          initial={{ opacity: 0, scale: 0.9, y: 18 }}
          whileInView={{ opacity: 1, scale: 1, y: 0 }}
          viewport={{ once: true, amount: 0.4 }}
          transition={{ duration: 1.6, ease: EASE_ROYAL, delay: 0.15 }}
        >
          <div aria-hidden="true" className="absolute inset-[12%] rounded-full bg-[radial-gradient(circle,rgba(233,211,166,.55),rgba(233,211,166,0)_70%)] blur-xl" />
          {customArt && !artFailed ? (
            <img
              src={customArt}
              alt={artwork.ganesha.alt}
              className="relative h-auto w-full object-contain"
              decoding="async"
              onError={() => setArtFailed(true)}
            />
          ) : (
            <Ganesha halo className="relative h-auto w-full" />
          )}
        </m.div>

        <Reveal delay={0.35}>
          <h2 id="blessing-title" className="mt-8 font-cinzel text-[clamp(1.35rem,5.4*var(--vw),2.1rem)] font-medium tracking-[0.14em] text-maroon uppercase">
            {copy.invocation}
          </h2>
        </Reveal>
        <Reveal delay={0.45}>
          <Divider className="mx-auto mt-4 h-6 w-48" />
        </Reveal>
        <Reveal delay={0.55}>
          <p className="mx-auto mt-6 max-w-xl font-display text-[clamp(1.25rem,4.6*var(--vw),1.6rem)] leading-relaxed text-ink/90 italic">
            {copy.blessing.message}
          </p>
        </Reveal>
      </div>
    </section>
  );
}
