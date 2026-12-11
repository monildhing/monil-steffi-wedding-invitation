/** Pieces shared by the standard and the ornate celebration cards. */
import { ArrowRight, CalendarDays, Clock, MapPin, UtensilsCrossed } from 'lucide-react';
import { useState } from 'react';
import { artwork, type ImageAsset } from '../config/assets';
import { venues, type EventArtKey, type WeddingEvent } from '../config/wedding';
import { resolveAsset } from '../lib/assets';
import { eventStart, formatLongDate, formatTime } from '../lib/time';

/** The date, time, venue and any note of a celebration, each beside its icon. */
export function EventFacts({ event, dark = false, className = '' }: { event: WeddingEvent; dark?: boolean; className?: string }) {
  const start = eventStart(event);
  const venue = venues[event.venueId];
  const startVenue = event.startVenueId ? venues[event.startVenueId] : null;
  const icon = dark ? 'text-champagne' : 'text-gold';

  return (
    <ul className={`space-y-2.5 ${dark ? 'text-cream/90' : 'text-ink/85'} ${className}`}>
      <li className="flex items-center gap-3">
        <CalendarDays className={`size-4 shrink-0 ${icon}`} aria-hidden="true" />
        <span>{formatLongDate(start)}</span>
      </li>
      <li className="flex items-center gap-3">
        <Clock className={`size-4 shrink-0 ${icon}`} aria-hidden="true" />
        <span>
          <time dateTime={start.toISOString()}>{formatTime(start)}</time> <span className="text-xs tracking-wide opacity-70">IST</span>
        </span>
      </li>
      <li className="flex items-start gap-3">
        <MapPin className={`mt-0.5 size-4 shrink-0 ${icon}`} aria-hidden="true" />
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
      {event.note && (
        <li className="flex items-start gap-3">
          <UtensilsCrossed className={`mt-0.5 size-4 shrink-0 ${icon}`} aria-hidden="true" />
          <span>{event.note}</span>
        </li>
      )}
    </ul>
  );
}

/**
 * The commissioned artwork set for a scene in config/assets.ts that exists
 * and has loaded (an empty list means: draw the built-in illustration).
 * Call `onError` from each image's onError to drop one that fails.
 */
export function useCustomArt(art: EventArtKey) {
  const entry = artwork.events[art];
  const [failed, setFailed] = useState<string[]>([]);
  const images = (Array.isArray(entry) ? entry : [entry]).flatMap((asset: ImageAsset) => {
    const url = resolveAsset(asset.src);
    return url && !failed.includes(url) ? [{ asset, url }] : [];
  });
  const onError = (url: string) => setFailed((list) => [...list, url]);
  return { images, onError };
}
