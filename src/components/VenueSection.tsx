import { ExternalLink, MapPin, Navigation } from 'lucide-react';
import { photos } from '../config/assets';
import { activeSide } from '../config/side';
import { copy, venues, wedding } from '../config/wedding';
import { eventStart, formatLongDate, formatTime } from '../lib/time';
import { GroomOnHorse } from './art/Figures';
import { CornerFlourish } from './art/Ornaments';
import { PhotoFrame } from './ui/PhotoFrame';
import { Reveal } from './ui/Reveal';
import { SectionHeading } from './ui/SectionHeading';

/** Section 6 — "Where We Celebrate Love": venue, map and directions. */
export function VenueSection() {
  const venue = venues[wedding.mainVenueId];
  // Only the groom's invitation has a Barat departure; the bride's welcomes it at the venue.
  const barat = activeSide.events.find((event) => event.startVenueId);
  const baratStart = barat?.startVenueId ? venues[barat.startVenueId] : null;

  return (
    <section id="venue" aria-labelledby="venue-title" className="section bg-gradient-to-b from-transparent via-cream/70 to-transparent">
      <SectionHeading id="venue-title" eyebrow={copy.venue.eyebrow} title={copy.venue.heading} />

      <div className="mx-auto mt-12 grid max-w-5xl items-center gap-10 sm:mt-16 lg:grid-cols-[1.1fr_1fr] lg:gap-14">
        <Reveal>
          <PhotoFrame asset={photos.venue} shape="arch" initials={venue.name} className="aspect-[4/5] w-full sm:aspect-[5/4] lg:aspect-[4/5]" parallax />
        </Reveal>

        <div className="text-center lg:text-left">
          <Reveal>
            <p className="eyebrow">The Wedding Venue</p>
            <h3 className="mt-3 font-display text-[clamp(2.6rem,10*var(--vw),4rem)] leading-none font-medium text-maroon">{venue.name}</h3>
            <p className="mt-3 flex items-center justify-center gap-2 font-display text-xl text-brown italic lg:justify-start">
              <MapPin className="size-4 text-gold" aria-hidden="true" />
              {venue.city}, {venue.region}, {venue.country}
            </p>
          </Reveal>

          <Reveal delay={0.1}>
            <div className="mt-7 flex flex-wrap justify-center gap-3 lg:justify-start">
              <a href={venue.mapsUrl} target="_blank" rel="noopener noreferrer" className="btn btn-primary">
                <Navigation className="size-4" aria-hidden="true" />
                Get Directions
              </a>
            </div>
          </Reveal>

          {venue.embedUrl && (
            <Reveal delay={0.15}>
              <div className="gold-frame mt-8 overflow-hidden rounded-[20px]">
                <iframe
                  title={`Map showing ${venue.name}, ${venue.city}`}
                  src={venue.embedUrl}
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  className="block aspect-[16/11] w-full rounded-[14px] border-0 [filter:sepia(.18)_saturate(.9)]"
                />
              </div>
            </Reveal>
          )}
        </div>
      </div>

      {barat && baratStart && (
        <Reveal className="mx-auto mt-16 max-w-3xl sm:mt-20">
          <div className="theme-royal relative overflow-hidden rounded-[26px] border border-gold/40 bg-[#fffaf2] px-6 py-8 shadow-[0_30px_60px_-44px_rgba(61,43,31,.6)] sm:flex sm:items-center sm:gap-8 sm:px-10">
            <CornerFlourish className="pointer-events-none absolute top-2 left-2 w-16 opacity-60" />
            <svg viewBox="0 0 200 160" aria-hidden="true" className="mx-auto h-28 w-auto shrink-0 sm:mx-0 sm:h-32">
              <GroomOnHorse x={0} y={6} s={1} />
            </svg>
            <div className="mt-5 text-center sm:mt-0 sm:text-left">
              <p className="eyebrow">{copy.venue.baratLabel}</p>
              <p className="mt-2 font-display text-[clamp(1.8rem,6*var(--vw),2.4rem)] leading-tight font-medium text-maroon">
                {baratStart.name}, {baratStart.city}
              </p>
              <p className="mt-1 text-sm text-brown">
                {formatLongDate(eventStart(barat))} · {formatTime(eventStart(barat))} IST · then on to {venue.name}
              </p>
              <a
                href={baratStart.mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-4 inline-flex items-center gap-2 text-sm font-medium text-maroon underline decoration-champagne underline-offset-4 hover:decoration-gold"
              >
                View {baratStart.name} on Google Maps
                <ExternalLink className="size-3.5" aria-hidden="true" />
              </a>
            </div>
          </div>
        </Reveal>
      )}
    </section>
  );
}
