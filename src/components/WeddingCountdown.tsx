import { AnimatePresence, m } from 'framer-motion';
import { activeDates } from '../config/side';
import { copy, wedding } from '../config/wedding';
import { useCountdown } from '../hooks/useCountdown';
import { formatDayMonthYear, formatTime } from '../lib/time';
import { Divider } from './art/Ornaments';
import { Reveal } from './ui/Reveal';
import { SectionHeading } from './ui/SectionHeading';

const UNITS = [
  { key: 'days', label: 'Days', singular: 'Day' },
  { key: 'hours', label: 'Hours', singular: 'Hour' },
  { key: 'minutes', label: 'Minutes', singular: 'Minute' },
  { key: 'seconds', label: 'Seconds', singular: 'Second' },
] as const;

const target = new Date(activeDates.countdownTarget);
/** "23 January 2027 · 9:15 AM IST" (that celebration's start on a single-celebration invitation, e.g. 24 January 2027 · 11:15 AM IST on the bride's Wedding). */
const startsAt = `${formatDayMonthYear(target)} · ${formatTime(target)} IST`;

/** Section 4 — live countdown to the invitation's first celebration: 23 January 2027, 9:15 AM IST (or that invitation's one celebration). */
export function WeddingCountdown() {
  const { parts, phase } = useCountdown(activeDates.countdownTarget, wedding.celebrationsEnd);

  if (phase !== 'before') {
    const during = phase === 'during';
    return (
      <section id="countdown" aria-labelledby="countdown-title" className="section text-center">
        <SectionHeading id="countdown-title" eyebrow={activeDates.label} title={during ? copy.countdown.duringHeading : copy.countdown.afterHeading}>
          {during ? copy.countdown.duringMessage : copy.countdown.afterMessage}
        </SectionHeading>
      </section>
    );
  }

  return (
    <section id="countdown" aria-labelledby="countdown-title" className="section !pb-4 sm:!pb-10">
      <SectionHeading id="countdown-title" eyebrow={startsAt} title={copy.countdown.heading} />

      <Reveal delay={0.1}>
        <div
          role="timer"
          aria-live="off"
          aria-label={`${parts.days} days, ${parts.hours} hours and ${parts.minutes} minutes to go`}
          className="mx-auto mt-12 grid max-w-3xl grid-cols-[1fr_auto_1fr_auto_1fr_auto_1fr] items-start sm:mt-14"
        >
          {UNITS.map((unit, index) => {
            const value = parts[unit.key];
            const text = String(value).padStart(2, '0');
            return (
              <div key={unit.key} className="contents">
                {index > 0 && <Separator />}
                <div className="flex flex-col items-center">
                  <div className="relative h-[clamp(3.4rem,15*var(--vw),6.5rem)] w-full overflow-hidden">
                    <AnimatePresence initial={false} mode="popLayout">
                      <m.span
                        key={value}
                        initial={{ y: '55%', opacity: 0 }}
                        animate={{ y: 0, opacity: 1 }}
                        exit={{ y: '-55%', opacity: 0 }}
                        transition={{ duration: 0.55, ease: [0.22, 0.61, 0.36, 1] }}
                        className={`absolute inset-0 flex items-center justify-center font-display leading-none font-medium text-maroon tabular-nums ${
                          text.length > 2 ? 'text-[clamp(2.3rem,10*var(--vw),5rem)]' : 'text-[clamp(3rem,13.5*var(--vw),6rem)]'
                        }`}
                      >
                        {text}
                      </m.span>
                    </AnimatePresence>
                  </div>
                  <span className="mt-2 font-cinzel text-[0.6rem] font-medium tracking-[0.24em] text-gold-deep uppercase sm:text-xs">
                    {value === 1 ? unit.singular : unit.label}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </Reveal>

      <Reveal delay={0.2}>
        <Divider className="mx-auto mt-10 h-6 w-40" />
      </Reveal>
    </section>
  );
}

function Separator() {
  return (
    <div aria-hidden="true" className="flex h-[clamp(3.4rem,15*var(--vw),6.5rem)] flex-col items-center justify-center gap-2.5 px-1 sm:px-3">
      <span className="size-1.5 rotate-45 bg-gold/80" />
      <span className="h-6 w-px bg-gradient-to-b from-transparent via-champagne to-transparent sm:h-10" />
      <span className="size-1.5 rotate-45 bg-gold/80" />
    </div>
  );
}
