import { m } from 'framer-motion';
import { useState, type CSSProperties, type ReactNode } from 'react';
import { eventVideos } from '../config/assets';
import type { WeddingEvent } from '../config/wedding';
import { resolveAsset } from '../lib/assets';
import { EventArt } from './art/EventArt';
import { BlossomSpray } from './art/OpeningArt';
import { CardFrame, CardGarland, FramedSceneDecor, OrnateScene, SCENE_HEIGHT, SCENE_WIDTH, hasOrnateScene } from './art/OrnateCardArt';
import { Diamond, LotusMark, Mandala } from './art/Ornaments';
import { EventFacts, useCustomArt } from './EventDetails';
import { EventVideo } from './EventVideo';
import { Caricature } from './ui/Caricature';
import { EASE_ROYAL } from './ui/Reveal';

const GOLD = '#B8955A';

/** A box on the scene's 360 × 300 canvas, as percentages of the scene. */
const box = (x: number, y: number, w: number, h: number): CSSProperties => ({
  left: `${(x / SCENE_WIDTH) * 100}%`,
  top: `${(y / SCENE_HEIGHT) * 100}%`,
  width: `${(w / SCENE_WIDTH) * 100}%`,
  height: `${(h / SCENE_HEIGHT) * 100}%`,
});

/** An arched window: elliptical across the top, softly rounded at the foot. */
const ARCH_WINDOW = '50% 50% 12px 12px / 30% 30% 12px 12px';
/** A shallower arch, for a 16 : 9 video. */
const ARCH_SCREEN = '40% 40% 12px 12px / 18% 18% 12px 12px';

/** Photographs and the video stand in arched gold frames under the arch. */
function ArchedFrame({ style, radius = ARCH_WINDOW, children }: { style: CSSProperties; radius?: string; children: ReactNode }) {
  return (
    <div
      className="absolute border border-gold/60 bg-[#FFFBF2] p-[5px] shadow-[0_18px_34px_-18px_rgba(61,43,31,.7)]"
      style={{ ...style, borderRadius: radius }}
    >
      <div className="relative h-full w-full overflow-hidden bg-cream" style={{ borderRadius: radius }}>
        {children}
      </div>
    </div>
  );
}

/** Where one, two or more photographs stand side by side under the arch. */
function photoBoxes(count: number): CSSProperties[] {
  if (count === 1) return [box(72, 82, 216, 196)];
  const gap = 10;
  const width = (236 - gap * (count - 1)) / count;
  return Array.from({ length: count }, (_, i) => box(62 + i * (width + gap), 86, width, 192));
}

/**
 * A celebration as one parchment card, like a page of a printed invitation:
 * the scene stands under a cusped arch between palace pillars, hung with a
 * marigold garland and roses, with the sequence medallion at the top; the
 * details are centred below. The card itself stays plain, edged with a double
 * gold border.
 *
 * The scene is, in order of preference: the celebration's video, its
 * photographs or commissioned artwork (config/assets.ts), the scene drawn for
 * its artwork (art/OrnateCardArt.tsx), or its standard illustration in an
 * arched frame.
 */
export function OrnateEventCard({ event, index, total }: { event: WeddingEvent; index: number; total: number }) {
  const number = String(index + 1).padStart(2, '0');
  const { images, onError } = useCustomArt(event.art);
  const photos = images.filter(({ asset }) => asset.fit === 'cover');
  const artwork = images.find(({ asset }) => asset.fit !== 'cover');
  const video = eventVideos[event.id];
  const videoUrl = resolveAsset(video?.src);
  const [videoFailed, setVideoFailed] = useState(false);
  const showVideo = Boolean(video && videoUrl && !videoFailed);
  const drawn = hasOrnateScene(event.art);
  const framed = showVideo || photos.length > 0 || (!artwork && !drawn);
  const illustration = drawn ? <OrnateScene art={event.art} className="h-full w-full" /> : <EventArt art={event.art} className="h-full w-full" />;

  let scene: ReactNode;
  if (showVideo && video && videoUrl) {
    scene = (
      <ArchedFrame style={box(54, 104, 252, 142)} radius={ARCH_SCREEN}>
        <EventVideo src={videoUrl} poster={resolveAsset(video.poster)} label={video.label} onError={() => setVideoFailed(true)}>
          <EventArt art={event.art} className="h-full w-full" />
        </EventVideo>
      </ArchedFrame>
    );
  } else if (photos.length > 0) {
    const boxes = photoBoxes(photos.length);
    scene = photos.map(({ asset, url }, i) => (
      <ArchedFrame key={url} style={boxes[i]}>
        <img
          src={url}
          alt={asset.alt}
          loading="lazy"
          decoding="async"
          onError={() => onError(url)}
          style={asset.focus ? { objectPosition: asset.focus } : undefined}
          className="h-full w-full object-cover"
        />
      </ArchedFrame>
    ));
  } else if (artwork) {
    scene = (
      <img
        src={artwork.url}
        alt={artwork.asset.alt}
        loading="lazy"
        decoding="async"
        onError={() => onError(artwork.url)}
        className="absolute object-contain"
        style={box(54, 86, 252, 196)}
      />
    );
  } else if (drawn) {
    scene = illustration;
  } else {
    scene = (
      <ArchedFrame style={box(72, 82, 216, 196)}>
        <div className="absolute inset-0">{illustration}</div>
      </ArchedFrame>
    );
  }

  return (
    <li className="relative">
      <m.article
        aria-labelledby={`${event.id}-title`}
        initial={{ opacity: 0, y: 40 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.15 }}
        transition={{ duration: 1, ease: EASE_ROYAL }}
        className="relative overflow-hidden rounded-[22px] border border-gold/45 bg-[#fffaf2] shadow-[0_40px_80px_-50px_rgba(61,43,31,.6)]"
      >
        {/* the inner gold rule of the double border */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-[6px] rounded-[17px] border border-[#C9A56C]/60" />

        {/* roses in the bottom-left corner */}
        <BlossomSpray flower="bloom" foliage="green" className="pointer-events-none absolute bottom-0 left-0 w-[38%] -scale-y-100" />

        {/* ── The scene ── */}
        <div className="relative" style={{ aspectRatio: `${SCENE_WIDTH} / ${SCENE_HEIGHT}` }}>
          <CardFrame className="absolute inset-0 h-full w-full" />
          <m.div
            aria-hidden="true"
            className="pointer-events-none absolute top-[58%] left-1/2 w-[62%] -translate-x-1/2 -translate-y-1/2"
            initial={{ opacity: 0, rotate: -20 }}
            whileInView={{ opacity: 0.16, rotate: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 2.4, ease: EASE_ROYAL }}
          >
            <Mandala className="h-auto w-full" />
          </m.div>

          <m.div
            className="absolute inset-0"
            initial={{ opacity: 0, scale: 1.05 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 1.6, ease: EASE_ROYAL }}
          >
            {framed && <FramedSceneDecor className="pointer-events-none absolute inset-0 h-full w-full" />}
            {scene}
          </m.div>

          <CardGarland className="pointer-events-none absolute inset-0 h-full w-full drop-shadow-[0_1.5px_1px_rgba(110,60,10,.28)]" />
          {/* roses in the top corners, where the garland is tied */}
          <BlossomSpray flower="bloom" foliage="green" arms={false} className="pointer-events-none absolute top-0 left-0 w-[27%]" />
          <BlossomSpray flower="bloom" foliage="green" arms={false} className="pointer-events-none absolute top-0 right-0 w-[27%] -scale-x-100" />

          {/* sequence medallion, top centre, where the garland's two swags meet */}
          <m.div
            aria-hidden="true"
            className="absolute top-[1.6%] left-1/2 flex aspect-square w-[18.5%] -translate-x-1/2 flex-col items-center justify-center rounded-full border border-gold/60 bg-[#FFFBF2] shadow-[0_10px_22px_-12px_rgba(61,43,31,.6)]"
            initial={{ scale: 0.5, opacity: 0 }}
            whileInView={{ scale: 1, opacity: 1 }}
            viewport={{ once: true, amount: 1 }}
            transition={{ duration: 0.7, ease: EASE_ROYAL }}
          >
            <span className="absolute inset-[4px] rounded-full border border-champagne" />
            {total > 1 ? (
              <>
                <span className="font-display text-[clamp(1.35rem,7.4*var(--vw),1.9rem)] leading-none font-semibold text-maroon">{number}</span>
                <span className="mt-0.5 font-cinzel text-[clamp(0.45rem,2*var(--vw),0.58rem)] tracking-[0.2em] text-gold-deep">
                  OF {String(total).padStart(2, '0')}
                </span>
              </>
            ) : (
              // The only celebration on its invitation (an evening-only one, or the bride's Wedding one): a lotus, not "01 of 01".
              <LotusMark className="w-[52%]" color="#641F32" />
            )}
            <Diamond className="mt-[3px] size-[5px]" color={GOLD} />
          </m.div>

          {/* the couple, beside a drawn scene (they step aside for photographs, artwork and video) */}
          {event.caricature && drawn && images.length === 0 && !showVideo && (
            <m.div
              className="absolute top-[58.5%] left-[71.5%] w-[24%]"
              initial={{ opacity: 0, scale: 0.6 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true, amount: 0.8 }}
              transition={{ duration: 0.8, delay: 0.4, ease: EASE_ROYAL }}
            >
              <Caricature slot={event.caricature} className="w-full" />
            </m.div>
          )}
        </div>

        {/* ── The details ── */}
        <div className="relative px-[9.5%] pt-1 pb-[3.25rem] text-center">
          <LotusMark className="mx-auto h-4 w-6" color="#A77B42" />
          <p className="mt-1.5 flex items-center justify-center gap-2.5 font-cinzel text-[0.68rem] font-semibold tracking-[0.3em] text-gold-deep uppercase">
            <span aria-hidden="true" className="flex items-center gap-1">
              <span className="h-px w-7 bg-[linear-gradient(to_right,transparent,#B8955A)]" />
              <Diamond className="size-1.5" color={GOLD} />
            </span>
            {/* (the negative margin balances the letter-spacing after the last letter) */}
            <span className="-mr-[0.3em]">Celebration{total > 1 && ` ${number}`}</span>
            <span aria-hidden="true" className="flex items-center gap-1">
              <Diamond className="size-1.5" color={GOLD} />
              <span className="h-px w-7 bg-[linear-gradient(to_left,transparent,#B8955A)]" />
            </span>
          </p>
          <h3
            id={`${event.id}-title`}
            className="mt-2 font-display text-[clamp(2rem,8.6*var(--vw),2.6rem)] leading-[1.06] font-medium text-maroon"
          >
            {/* (a slash stays with the word before it: "Sava Haath Kaam /" then "Tani Toran") */}
            {event.title.replace(/ \//g, '\u00A0/')}
          </h3>

          <EventFacts event={event} className="mx-auto mt-4 w-fit text-left text-[0.93rem]" />

          <div aria-hidden="true" className="mt-4 flex items-center justify-center gap-1.5">
            <span className="h-px w-14 bg-[linear-gradient(to_right,transparent,#B8955A)]" />
            <Diamond className="size-1" color={GOLD} />
            <Diamond className="size-2" color="#A77B42" />
            <Diamond className="size-1" color={GOLD} />
            <span className="h-px w-14 bg-[linear-gradient(to_left,transparent,#B8955A)]" />
          </div>

          <p className="mt-3 font-display text-[1.16rem] leading-[1.5] text-pretty text-ink/85 italic">{event.description}</p>
        </div>
      </m.article>
    </li>
  );
}
