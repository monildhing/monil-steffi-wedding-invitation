import { CalendarHeart, UtensilsCrossed } from 'lucide-react';
import { activeSide } from '../config/side';
import { celebrationDays, copy, scheduleOf } from '../config/wedding';
import { eventStart, formatLongDate, formatTime, istDate } from '../lib/time';
import { ALL_EVENTS_FILE } from '../services/calendar';
import { calendarFileUrl } from './AddToCalendar';
import { CornerFrame, Mandala } from './art/Ornaments';
import { Reveal } from './ui/Reveal';
import { SectionHeading } from './ui/SectionHeading';

/** This invitation's schedule, one line per ritual, and the days it falls on. */
const schedule = scheduleOf(activeSide.events);
const days = celebrationDays.filter((day) => schedule.some((event) => event.day === day.day));
/** A single-celebration invitation (an evening-only one, or the bride's Wedding) has one calendar entry. */
const single = schedule.length === 1;

/** Section 7 — Save the Date: the full schedule as calendar files. */
export function CalendarIntegration() {
  return (
    <section
      id="save-the-date"
      aria-labelledby="save-title"
      className="section relative mt-6 bg-maroon text-ivory"
      style={{ ['--scallop-color' as string]: 'var(--color-maroon)' }}
    >
      <span aria-hidden="true" className="scallop-top" />
      <span aria-hidden="true" className="scallop-bottom" />
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        <Mandala color="#D8BD91" className="absolute top-1/2 left-1/2 w-[min(170*var(--vw),1100px)] -translate-x-1/2 -translate-y-1/2 opacity-[0.07]" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_0%,rgba(216,189,145,.16),transparent_60%)]" />
      </div>
      <CornerFrame color="#D8BD91" className="w-16 opacity-70 sm:w-28" />

      <div className="relative">
        <SectionHeading id="save-title" light eyebrow={copy.saveTheDate.eyebrow} title={copy.saveTheDate.heading}>
          {single ? copy.saveTheDate.single.text : copy.saveTheDate.text}
        </SectionHeading>

        <Reveal delay={0.1} className="mt-9 flex justify-center">
          <a href={calendarFileUrl(ALL_EVENTS_FILE)} className="btn btn-gold px-7 sm:px-9">
            <CalendarHeart className="size-4" aria-hidden="true" />
            {single ? copy.saveTheDate.single.button : copy.saveTheDate.allButton}
          </a>
        </Reveal>

        <div className={`mx-auto mt-14 grid gap-6 md:gap-8 ${days.length > 1 ? 'max-w-4xl md:grid-cols-2' : 'max-w-md'}`}>
          {days.map((day, i) => (
            <Reveal key={day.day} delay={i * 0.1}>
              <div className="h-full rounded-[24px] border border-champagne/30 bg-white/[0.04] p-5 sm:p-7">
                {days.length > 1 && <p className="font-cinzel text-[0.66rem] font-semibold tracking-[0.32em] text-champagne uppercase">{day.label}</p>}
                <p className="mt-1 font-display text-[1.65rem] leading-snug font-bold text-ivory sm:text-[1.9rem]">{formatLongDate(istDate(day.date))}</p>
                <ul className="mt-4 divide-y divide-champagne/20">
                  {/* one line per ritual, in time order (rituals that share a card each keep their own time) */}
                  {schedule
                    .filter((event) => event.day === day.day)
                    .map((event) => (
                      <li key={event.id} className="py-3.5">
                        <p className="font-cinzel text-sm font-bold tracking-[0.14em] text-champagne sm:text-base">{formatTime(eventStart(event))}</p>
                        <p className="font-display text-[1.35rem] leading-tight text-ivory">{event.title}</p>
                        {event.meal && (
                          <p className="mt-1.5 flex items-center gap-2 font-cinzel text-[0.7rem] font-semibold tracking-[0.2em] text-champagne/90 uppercase">
                            <UtensilsCrossed className="size-3.5 shrink-0" aria-hidden="true" />
                            {event.meal}
                          </p>
                        )}
                      </li>
                    ))}
                </ul>
              </div>
            </Reveal>
          ))}
        </div>

        <Reveal delay={0.2}>
          <p className="mx-auto mt-8 max-w-xl text-center text-xs leading-relaxed text-cream/75 sm:text-sm">{single ? copy.saveTheDate.single.hint : copy.saveTheDate.hint}</p>
        </Reveal>
      </div>
    </section>
  );
}
