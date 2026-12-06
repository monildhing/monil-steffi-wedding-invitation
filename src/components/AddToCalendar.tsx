import { AnimatePresence, m } from 'framer-motion';
import { CalendarPlus, ChevronDown } from 'lucide-react';
import { useEffect, useId, useRef, useState } from 'react';
import { BASE_URL, SITE_URL, invitationUrl } from '../config/env';
import { activeSide } from '../config/side';
import type { WeddingEvent } from '../config/wedding';
import { CALENDAR_DIR, eventFileName, googleCalendarUrl, sideFileName } from '../services/calendar';

/** URL of this invitation's generated .ics file (written at build time; served in dev). */
export const calendarFileUrl = (fileName: string) => `${BASE_URL}${CALENDAR_DIR}/${sideFileName(activeSide, fileName)}`;

interface AddToCalendarProps {
  event: WeddingEvent;
  /** Visual style: outlined (light backgrounds) or ghost (dark backgrounds). */
  tone?: 'outline' | 'light';
  align?: 'left' | 'right';
  compact?: boolean;
  className?: string;
}

/**
 * "Add to calendar" for a single event: a small menu offering the .ics file
 * (Apple Calendar, Outlook, Samsung and most others) or Google Calendar.
 */
export function AddToCalendar({ event, tone = 'outline', align = 'left', compact = false, className = '' }: AddToCalendarProps) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const menuId = useId();

  useEffect(() => {
    if (!open) return;
    const onPointer = (e: PointerEvent) => {
      if (!ref.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('pointerdown', onPointer);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('pointerdown', onPointer);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  const buttonTone = tone === 'light' ? 'btn-ghost-light' : 'btn-outline';

  return (
    <div ref={ref} className={`relative inline-block ${className}`}>
      <button
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={menuId}
        aria-label={`Add ${event.title} to your calendar`}
        onClick={() => setOpen((value) => !value)}
        className={`btn ${buttonTone} !min-h-11 !gap-2 !px-4 !text-[0.68rem] ${compact ? '!px-3' : ''}`}
      >
        <CalendarPlus className="size-4" aria-hidden="true" />
        <span className={compact ? 'sr-only sm:not-sr-only' : ''}>Add to calendar</span>
        <ChevronDown className={`size-3.5 transition-transform ${open ? 'rotate-180' : ''}`} aria-hidden="true" />
      </button>
      <AnimatePresence>
        {open && (
          <m.div
            id={menuId}
            role="menu"
            initial={{ opacity: 0, y: -6, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.18 }}
            className={`absolute top-full z-30 mt-2 w-64 overflow-hidden rounded-2xl border border-champagne/80 bg-[#fffaf1] p-1.5 text-left shadow-[0_24px_48px_-20px_rgba(61,43,31,.45)] ${
              align === 'right' ? 'right-0' : 'left-0'
            }`}
          >
            <a
              role="menuitem"
              href={calendarFileUrl(eventFileName(event))}
              onClick={() => setOpen(false)}
              className="block rounded-xl px-4 py-3 text-sm text-ink transition-colors hover:bg-cream focus-visible:bg-cream"
            >
              <span className="block font-medium">Apple · Outlook · Other</span>
              <span className="block text-xs text-brown">Download calendar file (.ics)</span>
            </a>
            <a
              role="menuitem"
              href={googleCalendarUrl(event, SITE_URL ? invitationUrl() : undefined, activeSide.id)}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => setOpen(false)}
              className="block rounded-xl px-4 py-3 text-sm text-ink transition-colors hover:bg-cream focus-visible:bg-cream"
            >
              <span className="block font-medium">Google Calendar</span>
              <span className="block text-xs text-brown">Opens in a new tab</span>
            </a>
          </m.div>
        )}
      </AnimatePresence>
    </div>
  );
}
