import { m } from 'framer-motion';
import { useState } from 'react';
import { eventVideos } from '../config/assets';
import { activeSide } from '../config/side';
import { celebrationDays, copy, type CelebrationDay, type WeddingEvent } from '../config/wedding';
import { resolveAsset } from '../lib/assets';
import { formatLongDate, istDate } from '../lib/time';
import { EventArt } from './art/EventArt';
import { EventFacts, useCustomArt } from './EventDetails';
import { EventVideo } from './EventVideo';
import { OrnateEventCard } from './OrnateEventCard';
import { Divider, LotusMark } from './art/Ornaments';
import { StringLights } from './art/Motifs';
import { Caricature } from './ui/Caricature';
import { EASE_ROYAL, Reveal } from './ui/Reveal';

/** This invitation's celebrations (the groom's or bride's list, or a single card: one family's evening, or the bride's Wedding). */
const events = activeSide.events;
/** The days it has celebrations on: both, or one for a single-celebration invitation. */
const days = celebrationDays.filter((day) => events.some((event) => event.day === day.day));

/** Section 5 — the celebrations day by day, one card each, as a numbered timeline. */
export function EventSection() {
  return (
    // No visible heading: the invitation line just above (HostInvitation) already says "join us for the wedding celebration of …".
    <section id="celebrations" aria-label={copy.events.heading} className="section overflow-hidden !pt-6">
      <Reveal>
        <p className="mx-auto max-w-xl text-center font-display text-[1.2rem] leading-relaxed text-brown italic sm:text-[1.35rem]">
          {activeSide.eventsIntro ?? copy.events.intro}
        </p>
      </Reveal>

      {days.map((day) => (
        <div key={day.day} className="mt-14 sm:mt-24">
          {/* A single day needs no "Day One" heading: its card gives the date. */}
          {days.length > 1 && <DayHeader day={day} />}
          <ol className="relative mx-auto mt-10 max-w-5xl space-y-14 sm:mt-14 sm:space-y-20">
            {/* the gold thread connecting the sequence */}
            <span
              aria-hidden="true"
              className="absolute top-0 bottom-0 left-1/2 w-px -translate-x-1/2 bg-[linear-gradient(to_bottom,transparent,#D8BD91_6%,#D8BD91_94%,transparent)]"
            />
            {events
              .filter((event) => event.day === day.day)
              .map((event) =>
                event.design === 'standard' ? (
                  <EventCard key={event.id} event={event} index={events.indexOf(event)} />
                ) : (
                  <OrnateEventCard key={event.id} event={event} index={events.indexOf(event)} total={events.length} />
                ),
              )}
          </ol>
        </div>
      ))}
    </section>
  );
}

function DayHeader({ day }: { day: CelebrationDay }) {
  const date = istDate(day.date);
  return (
    <Reveal className="text-center">
      <p className="font-cinzel text-[0.7rem] font-semibold tracking-[0.36em] text-gold-deep uppercase">{day.label}</p>
      <h3 className="mt-3 font-display text-[clamp(1.9rem,6.5*var(--vw),2.8rem)] leading-tight font-medium text-ink">{day.subtitle}</h3>
      <p className="mt-2 font-display text-lg text-brown italic sm:text-xl">{formatLongDate(date)}</p>
      <Divider className="mx-auto mt-4 h-5 w-36" />
    </Reveal>
  );
}

function EventCard({ event, index }: { event: WeddingEvent; index: number }) {
  const dark = event.theme === 'night';
  const flip = index % 2 === 1;
  const number = String(index + 1).padStart(2, '0');
  /** The custom images that exist and have loaded; two or more sit side by side. */
  const { images: customArt, onError: onArtError } = useCustomArt(event.art);
  /** A photograph (fit: cover) fills the frame edge to edge. */
  const showPhoto = customArt.some(({ asset }) => asset.fit === 'cover');
  const video = eventVideos[event.id];
  const videoUrl = resolveAsset(video?.src);
  const [videoFailed, setVideoFailed] = useState(false);
  const showVideo = Boolean(video && videoUrl && !videoFailed);

  const art =
    customArt.length > 0 ? (
      // A thin gold seam between photos shown side by side.
      <div className={customArt.length > 1 ? 'grid h-full w-full grid-flow-col auto-cols-fr grid-rows-1 gap-[3px] bg-champagne' : 'h-full w-full'}>
        {customArt.map(({ asset, url }) => (
          <img
            key={url}
            src={url}
            alt={asset.alt}
            loading="lazy"
            decoding="async"
            onError={() => onArtError(url)}
            style={asset.focus ? { objectPosition: asset.focus } : undefined}
            className={`h-full w-full min-w-0 ${asset.fit === 'cover' ? 'object-cover' : 'object-contain'}`}
          />
        ))}
      </div>
    ) : (
      <EventArt art={event.art} className="h-full w-full" />
    );

  return (
    <li className={`theme-${event.theme} relative pt-9`}>
      {/* sequence medallion */}
      <m.div
        aria-hidden="true"
        className="absolute top-0 left-1/2 z-10 flex size-[4.5rem] -translate-x-1/2 flex-col items-center justify-center rounded-full border border-gold/60 bg-ivory shadow-[0_10px_24px_-14px_rgba(61,43,31,.55)]"
        initial={{ scale: 0.5, opacity: 0 }}
        whileInView={{ scale: 1, opacity: 1 }}
        viewport={{ once: true, amount: 1 }}
        transition={{ duration: 0.7, ease: EASE_ROYAL }}
      >
        <span className="absolute inset-[4px] rounded-full border border-dashed border-champagne" />
        <span className="font-display text-[1.65rem] leading-none font-semibold text-[var(--accent-ink)]">{number}</span>
        <span className="mt-0.5 font-cinzel text-[0.5rem] tracking-[0.2em] text-gold-deep">OF {String(events.length).padStart(2, '0')}</span>
      </m.div>

      <m.article
        aria-labelledby={`${event.id}-title`}
        initial={{ opacity: 0, y: 40 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.15 }}
        transition={{ duration: 1, ease: EASE_ROYAL }}
        className={`relative overflow-hidden rounded-[30px] border shadow-[0_40px_80px_-50px_rgba(61,43,31,.6)] ${
          dark ? 'border-[#e0c48f]/35 bg-[#241119] text-ivory' : 'border-gold/35 bg-[#fffaf2]'
        } ${event.grand ? 'lg:grid lg:grid-cols-[1.35fr_1fr]' : 'lg:grid lg:grid-cols-2'}`}
      >
        {/* Illustration */}
        <div className={`relative overflow-hidden ${flip && !event.grand ? 'lg:order-2' : ''} ${dark ? 'bg-[#2a1420]' : 'bg-[var(--accent-wash)]'}`}>
          {showVideo && video && videoUrl ? (
            // A real clip takes the place of the artwork: 16:9, uncropped, framed like a screen
            // and set below the sequence badge, which overlaps the card's top edge.
            <div className="px-3 pt-11 pb-1">
              <div className="relative aspect-video w-full overflow-hidden rounded-[18px] border border-champagne/35 shadow-[0_18px_40px_-20px_rgba(0,0,0,.8)]">
                <EventVideo src={videoUrl} poster={resolveAsset(video.poster)} label={video.label} onError={() => setVideoFailed(true)}>
                  {art}
                </EventVideo>
              </div>
            </div>
          ) : (
            <div className="relative aspect-[4/3] w-full lg:aspect-auto lg:h-full lg:min-h-[420px]">
              <m.div
                className="absolute inset-0"
                initial={{ scale: 1.08 }}
                whileInView={{ scale: 1 }}
                viewport={{ once: true, amount: 0.3 }}
                transition={{ duration: 1.8, ease: EASE_ROYAL }}
              >
                {art}
              </m.div>
            </div>
          )}
          {/* The caricature would cover the couple, so it steps aside for a video or a photograph. */}
          {event.caricature && !showVideo && !showPhoto && (
            <m.div
              className={`absolute bottom-3 w-[5.6rem] sm:bottom-5 sm:w-28 ${flip && !event.grand ? 'left-3 sm:left-5' : 'right-3 sm:right-5'}`}
              initial={{ opacity: 0, scale: 0.6 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true, amount: 0.8 }}
              transition={{ duration: 0.8, delay: 0.4, ease: EASE_ROYAL }}
            >
              <Caricature slot={event.caricature} className="w-full" />
            </m.div>
          )}
        </div>

        {/* Details */}
        <div className={`relative flex flex-col justify-center px-6 py-8 sm:px-10 sm:py-12 ${dark ? '' : ''}`}>
          {dark && (
            <svg aria-hidden="true" viewBox="0 0 320 40" className="pointer-events-none absolute inset-x-0 top-0 h-10 w-full" preserveAspectRatio="none">
              <StringLights x1={0} x2={320} y={0} sag={10} bulbs={16} />
            </svg>
          )}
          <p className={`flex items-center gap-2 font-cinzel text-[0.66rem] font-semibold tracking-[0.3em] uppercase ${dark ? 'text-champagne' : 'text-[var(--accent-ink)]'}`}>
            <LotusMark className="h-3 w-5" color={dark ? '#D8BD91' : 'currentColor'} />
            Celebration {number}
          </p>
          <h3
            id={`${event.id}-title`}
            className={`mt-3 font-display text-[clamp(2.2rem,8*var(--vw),3.2rem)] leading-[1.02] font-medium ${dark ? 'text-gold-foil shimmer' : 'text-[var(--accent-ink)]'}`}
          >
            {event.title}
          </h3>

          <EventFacts event={event} dark={dark} className="mt-5 text-[0.95rem]" />

          <p className={`mt-6 font-display text-[1.22rem] leading-relaxed sm:text-[1.32rem] ${dark ? 'text-ivory/90' : 'text-ink/90'}`}>{event.description}</p>

        </div>
      </m.article>
    </li>
  );
}
