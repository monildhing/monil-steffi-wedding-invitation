import { m } from 'framer-motion';
import { ArrowRight, CalendarDays, Clock, MapPin } from 'lucide-react';
import { useState } from 'react';
import { artwork, eventVideos } from '../config/assets';
import { activeSide } from '../config/side';
import { celebrationDays, copy, venues, type CelebrationDay, type WeddingEvent } from '../config/wedding';
import { resolveAsset } from '../lib/assets';
import { eventStart, formatLongDate, formatTime, istDate } from '../lib/time';
import { EventArt } from './art/EventArt';
import { EventVideo } from './EventVideo';
import { Divider, LotusMark } from './art/Ornaments';
import { StringLights } from './art/Motifs';
import { Caricature } from './ui/Caricature';
import { EASE_ROYAL, Reveal } from './ui/Reveal';
import { SectionHeading } from './ui/SectionHeading';

/** This invitation's celebrations (the groom's or the bride's list). */
const events = activeSide.events;

/** Section 5 — the seven celebrations across two days, as a numbered timeline. */
export function EventSection() {
  return (
    <section id="celebrations" aria-labelledby="celebrations-title" className="section overflow-hidden">
      <SectionHeading id="celebrations-title" eyebrow={copy.events.eyebrow} title={copy.events.heading}>
        {copy.events.intro}
      </SectionHeading>

      {celebrationDays.map((day) => (
        <div key={day.day} className="mt-14 sm:mt-24">
          <DayHeader day={day} />
          <ol className="relative mx-auto mt-10 max-w-5xl space-y-14 sm:mt-14 sm:space-y-20">
            {/* the gold thread connecting the sequence */}
            <span
              aria-hidden="true"
              className="absolute top-0 bottom-0 left-1/2 w-px -translate-x-1/2 bg-[linear-gradient(to_bottom,transparent,#D8BD91_6%,#D8BD91_94%,transparent)]"
            />
            {events
              .filter((event) => event.day === day.day)
              .map((event) => (
                <EventCard key={event.id} event={event} index={events.indexOf(event)} />
              ))}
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
  const start = eventStart(event);
  const venue = venues[event.venueId];
  const startVenue = event.startVenueId ? venues[event.startVenueId] : null;
  const dark = event.theme === 'night';
  const flip = index % 2 === 1;
  const number = String(index + 1).padStart(2, '0');
  const artEntry = artwork.events[event.art];
  const [failedArt, setFailedArt] = useState<string[]>([]);
  /** The custom images that exist and have loaded; two or more sit side by side. */
  const customArt = (Array.isArray(artEntry) ? artEntry : [artEntry]).flatMap((asset) => {
    const url = resolveAsset(asset.src);
    return url && !failedArt.includes(url) ? [{ asset, url }] : [];
  });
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
            onError={() => setFailedArt((failed) => [...failed, url])}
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

          <ul className={`mt-5 space-y-2.5 text-[0.95rem] ${dark ? 'text-cream/90' : 'text-ink/85'}`}>
            <li className="flex items-center gap-3">
              <CalendarDays className={`size-4 shrink-0 ${dark ? 'text-champagne' : 'text-gold'}`} aria-hidden="true" />
              <span>{formatLongDate(start)}</span>
            </li>
            <li className="flex items-center gap-3">
              <Clock className={`size-4 shrink-0 ${dark ? 'text-champagne' : 'text-gold'}`} aria-hidden="true" />
              <span>
                <time dateTime={start.toISOString()}>{formatTime(start)}</time> <span className="text-xs tracking-wide opacity-70">IST</span>
              </span>
            </li>
            <li className="flex items-start gap-3">
              <MapPin className={`mt-0.5 size-4 shrink-0 ${dark ? 'text-champagne' : 'text-gold'}`} aria-hidden="true" />
              {startVenue ? (
                <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
                  <a href={startVenue.mapsUrl} target="_blank" rel="noopener noreferrer" className="underline decoration-champagne underline-offset-4 hover:text-maroon">
                    {startVenue.name}, {startVenue.city}
                  </a>
                  <ArrowRight className="size-3.5 text-gold" aria-label="then on to" />
                  <a href={venue.mapsUrl} target="_blank" rel="noopener noreferrer" className="underline decoration-champagne underline-offset-4 hover:text-maroon">
                    {venue.name}
                  </a>
                </span>
              ) : (
                <a
                  href={venue.mapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`underline underline-offset-4 ${dark ? 'decoration-champagne/50 hover:text-champagne' : 'decoration-champagne hover:text-maroon'}`}
                >
                  {venue.name}, {venue.city}
                </a>
              )}
            </li>
          </ul>

          <p className={`mt-6 font-display text-[1.22rem] leading-relaxed sm:text-[1.32rem] ${dark ? 'text-ivory/90' : 'text-ink/90'}`}>{event.description}</p>

        </div>
      </m.article>
    </li>
  );
}
