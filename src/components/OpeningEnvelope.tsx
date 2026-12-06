import { m, useReducedMotion } from 'framer-motion';
import { useEffect, useRef, useState } from 'react';
import { activeSide } from '../config/side';
import { copy, couple, wedding } from '../config/wedding';
import { useMusic } from '../context/MusicContext';
import { useSvgId } from '../hooks/useSvgId';
import { scallopCircle } from './art/geometry';
import { Monogram } from './art/Monogram';
import { CornerFrame, Mandala } from './art/Ornaments';
import { FloatingPetals } from './ui/Ambient';
import { EASE_ROYAL } from './ui/Reveal';

type Phase = 'closed' | 'opening' | 'revealing';

const SILK = [0.65, 0, 0.35, 1] as const;
const SEAL_EDGE = scallopCircle(18, 45, 1.6, 50, 50);
/** First names in this invitation's order: Monil first on the groom's, Steffi first on the bride's. */
const [FIRST_NAME, SECOND_NAME] = activeSide.order.map((partner) => couple[partner].firstName);

/**
 * Section 1 — the opening invitation. A golden envelope sealed with the M + S
 * monogram; the guest taps the envelope or the button to break the seal, the flap opens, the card slides
 * out, and the invitation fades into the main page. Nothing happens until the
 * guest interacts (this is also the gesture that is allowed to start music).
 */
export function OpeningEnvelope({ onOpen }: { onOpen: () => void }) {
  const reduce = useReducedMotion();
  const { start } = useMusic();
  const [phase, setPhase] = useState<Phase>('closed');
  const opened = useRef(false);
  const timers = useRef<Array<ReturnType<typeof setTimeout>>>([]);
  const t = (seconds: number) => (reduce ? seconds * 0.15 : seconds);

  // Lock page scroll while the envelope is on screen.
  useEffect(() => {
    const html = document.documentElement;
    const previous = html.style.overflow;
    html.style.overflow = 'hidden';
    const pending = timers.current;
    return () => {
      html.style.overflow = previous;
      pending.forEach(clearTimeout);
    };
  }, []);

  const handleOpen = () => {
    if (opened.current) return;
    opened.current = true;
    start();
    if (reduce) {
      onOpen();
      return;
    }
    setPhase('opening');
    timers.current.push(setTimeout(() => setPhase('revealing'), 1000));
    timers.current.push(setTimeout(onOpen, 2350));
  };

  const fadeUp = (delay: number) => ({
    initial: { opacity: 0, y: 14 },
    animate: phase === 'closed' ? { opacity: 1, y: 0 } : { opacity: 0, y: -10 },
    transition: phase === 'closed' ? { duration: 1, delay: t(delay), ease: EASE_ROYAL } : { duration: 0.6, ease: EASE_ROYAL },
  });

  return (
    <m.section
      aria-label="Wedding invitation"
      className="fixed inset-0 z-50 mx-auto max-w-(--app-width) overflow-y-auto overflow-x-hidden bg-ivory"
      style={{ backgroundImage: 'var(--paper-texture)', backgroundSize: '220px 220px' }}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, transition: { duration: 0.85, delay: 0.35, ease: EASE_ROYAL } }}
      transition={{ duration: 0.8 }}
    >
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_50%_42%,rgba(255,251,242,.95)_0%,rgba(248,241,229,0)_60%),radial-gradient(ellipse_at_50%_110%,rgba(216,189,145,.35),transparent_55%)]" />
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        <Mandala className="absolute left-1/2 top-[62%] w-[min(150*var(--vw),980px)] -translate-x-1/2 -translate-y-1/2 opacity-[0.07]" />
      </div>
      <CornerFrame className="w-20 sm:w-32 lg:w-40" />
      <FloatingPetals count={12} seed={2} />

      <div className="relative mx-auto flex min-h-full w-full max-w-lg flex-col items-center justify-center px-5 py-6 text-center sm:py-10 [@media(max-height:740px)]:py-3">
        <m.p {...fadeUp(0.35)} className="font-cinzel text-[0.68rem] font-medium tracking-[0.34em] text-gold-deep uppercase sm:text-xs">
          ॥ {copy.invocation} ॥
        </m.p>

        <m.div {...fadeUp(0.6)} className="mt-[1.6svh]">
          <Monogram
            reveal
            delay={t(0.8)}
            shimmer
            className="mx-auto h-[clamp(54px,11svh,112px)] w-auto"
            label={`${FIRST_NAME} and ${SECOND_NAME} monogram`}
          />
        </m.div>

        <m.p {...fadeUp(1.7)} className="mt-[1.8svh] font-cinzel text-[0.66rem] font-medium tracking-[0.3em] text-brown uppercase sm:text-xs">
          {copy.opening.lead}
        </m.p>
        <m.h1 {...fadeUp(1.85)} className="mt-1 font-display text-[clamp(2rem,6.2svh,3.6rem)] leading-[1.05] font-medium text-maroon">
          {FIRST_NAME}
          <span className="text-gold-foil mx-2 font-script text-[1.05em] font-normal">&amp;</span>
          {SECOND_NAME}
        </m.h1>
        <m.p {...fadeUp(2)} className="mt-1 font-display text-[clamp(1.05rem,2.6svh,1.3rem)] text-brown italic">
          {copy.opening.invite}
        </m.p>

        {/* ── Envelope ─────────────────────────────────────────────── */}
        {/* Tapping the envelope opens it too. It is hidden from assistive tech so
            the button below stays the single labelled control for keyboard and
            screen-reader users; handleOpen ignores repeat taps. */}
        <m.div
          onClick={handleOpen}
          aria-hidden="true"
          className={`relative mt-[3svh] w-[min(86*var(--vw),390px,calc((100svh-330px)*1.5))] min-w-[240px] touch-manipulation select-none [@media(max-height:740px)]:w-[min(78*var(--vw),calc((100svh-330px)*1.5))] ${phase === 'closed' ? 'cursor-pointer' : ''}`}
          initial={{ opacity: 0, y: 40, scale: 0.94 }}
          animate={
            phase === 'closed'
              ? { opacity: 1, y: 0, scale: 1 }
              : { opacity: 1, y: '-9vh', scale: phase === 'revealing' ? 1.05 : 1.02 }
          }
          transition={phase === 'closed' ? { duration: 1.2, delay: t(2.2), ease: EASE_ROYAL } : { duration: 1.1, ease: EASE_ROYAL }}
        >
          <Envelope phase={phase} />
        </m.div>

        <m.div
          initial={{ opacity: 0, y: 12 }}
          animate={phase === 'closed' ? { opacity: 1, y: 0 } : { opacity: 0, y: 8 }}
          transition={phase === 'closed' ? { duration: 0.9, delay: t(3), ease: EASE_ROYAL } : { duration: 0.4 }}
          className="relative mt-[3svh]"
        >
          {!reduce && phase === 'closed' && (
            <m.span
              aria-hidden="true"
              className="absolute inset-0 rounded-full border border-gold/50"
              animate={{ scale: [1, 1.12], opacity: [0.7, 0] }}
              transition={{ duration: 2.2, repeat: Infinity, delay: t(4), ease: 'easeOut' }}
            />
          )}
          <button type="button" onClick={handleOpen} disabled={phase !== 'closed'} className="btn btn-primary relative px-7 sm:px-9">
            {copy.opening.cta}
          </button>
        </m.div>
      </div>
    </m.section>
  );
}

/* ─── The envelope ───────────────────────────────────────────────────────── */

function Envelope({ phase }: { phase: Phase }) {
  const id = useSvgId('env');
  const isOpen = phase !== 'closed';
  const revealed = phase === 'revealing';

  return (
    <div className="relative aspect-[3/2] w-full" style={{ perspective: '1100px' }}>
      {/* inside lining */}
      <div
        className="absolute inset-0 rounded-[6px]"
        style={{
          background:
            'radial-gradient(circle at 50% 30%, rgba(255,255,255,.18), transparent 60%), repeating-linear-gradient(45deg, rgba(139,101,53,.12) 0 1px, transparent 1px 9px), repeating-linear-gradient(-45deg, rgba(139,101,53,.12) 0 1px, transparent 1px 9px), linear-gradient(180deg, #b98f57, #caa46c)',
        }}
      />

      {/* invitation card */}
      <m.div
        className="absolute left-[6%] right-[6%] top-[5%] h-[90%]"
        style={{ zIndex: 2, transformPerspective: 900 }}
        initial={false}
        animate={revealed ? { y: '-54%', rotateX: [0, 14, 0], scale: [1, 1.02, 1.03] } : { y: 0 }}
        exit={{ y: '-62%', scale: 1.18, opacity: 0, transition: { duration: 0.9, ease: EASE_ROYAL } }}
        transition={{ duration: 1.15, ease: EASE_ROYAL }}
      >
        <InvitationCard />
      </m.div>

      {/* front pocket */}
      <svg viewBox="0 0 300 200" className="absolute inset-0 h-full w-full drop-shadow-[0_18px_22px_rgba(61,43,31,.28)]" style={{ zIndex: 3 }} aria-hidden="true">
        <defs>
          <linearGradient id={`${id}-pocket`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#E9D4AB" />
            <stop offset=".6" stopColor="#DCC196" />
            <stop offset="1" stopColor="#CFAE79" />
          </linearGradient>
        </defs>
        <path d="M0 4Q0 0 4 1.5L150 112 296 1.5Q300 0 300 4V194Q300 200 294 200H6Q0 200 0 194Z" fill={`url(#${id}-pocket)`} />
        <path d="M2 198L134 104M298 198L166 104" stroke="#B08A55" strokeWidth=".8" opacity=".45" />
        <path d="M10 22V190H290V22" fill="none" stroke="#A77B42" strokeWidth=".7" opacity=".7" />
        <path d="M14 26V186H286V26" fill="none" stroke="#A77B42" strokeWidth="1.2" strokeDasharray="0 4" strokeLinecap="round" opacity=".6" />
        <g fill="#A77B42" opacity=".75">
          <path d="M150 172 154 176 150 180 146 176Z" />
          <path d="M126 176H142M158 176H174" stroke="#A77B42" strokeWidth=".7" />
        </g>
      </svg>

      {/* flap */}
      <m.div
        className="absolute inset-x-0 top-0 h-[63%] origin-top"
        style={{ zIndex: revealed ? 1 : 4, transformStyle: 'preserve-3d' }}
        initial={false}
        animate={{ rotateX: isOpen ? 180 : 0 }}
        transition={{ duration: 0.95, delay: isOpen ? 0.28 : 0, ease: SILK }}
      >
        {/* outside face */}
        <svg
          viewBox="0 0 300 126"
          preserveAspectRatio="none"
          className="absolute inset-0 h-full w-full drop-shadow-[0_6px_6px_rgba(61,43,31,.22)]"
          style={{ backfaceVisibility: 'hidden', WebkitBackfaceVisibility: 'hidden' }}
          aria-hidden="true"
        >
          <defs>
            <linearGradient id={`${id}-flap`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#E4CB9E" />
              <stop offset="1" stopColor="#D2B27E" />
            </linearGradient>
          </defs>
          <path d="M0 3Q0 0 4 0H296Q300 0 300 3L163 119Q150 128 137 119Z" fill={`url(#${id}-flap)`} />
          <path d="M14 6 150 113 286 6" fill="none" stroke="#A77B42" strokeWidth=".8" opacity=".75" />
          <path d="M26 7 150 104 274 7" fill="none" stroke="#A77B42" strokeWidth="1.3" strokeDasharray="0 4.2" strokeLinecap="round" opacity=".7" />
          <path d="M3 3 150 120 297 3" fill="none" stroke="#FFF3DA" strokeWidth=".8" opacity=".55" />
        </svg>
        {/* inside face (seen once the flap is open) */}
        <svg
          viewBox="0 0 300 126"
          preserveAspectRatio="none"
          className="absolute inset-0 h-full w-full"
          style={{ transform: 'rotateX(180deg)', backfaceVisibility: 'hidden', WebkitBackfaceVisibility: 'hidden' }}
          aria-hidden="true"
        >
          <path d="M0 123Q0 126 4 126H296Q300 126 300 123L163 7Q150-2 137 7Z" fill="#EBDDC2" />
          <path d="M22 120 150 16 278 120" fill="none" stroke="#A77B42" strokeWidth=".8" opacity=".5" />
        </svg>
      </m.div>

      {/* wax seal */}
      <m.div
        className="absolute left-1/2 top-[63%] w-[23%] -translate-x-1/2 -translate-y-1/2"
        style={{ zIndex: 5 }}
        initial={false}
        animate={isOpen ? { scale: [1, 1.14, 0], opacity: [1, 1, 0] } : { scale: 1, opacity: 1 }}
        transition={{ duration: 0.5, ease: EASE_ROYAL }}
      >
        <svg viewBox="0 0 100 100" className="h-auto w-full drop-shadow-[0_6px_8px_rgba(74,22,38,.45)]" aria-hidden="true">
          <defs>
            <radialGradient id={`${id}-wax`} cx=".42" cy=".38" r=".7">
              <stop offset="0" stopColor="#86304A" />
              <stop offset=".7" stopColor="#641F32" />
              <stop offset="1" stopColor="#4A1626" />
            </radialGradient>
          </defs>
          <path d={SEAL_EDGE} fill={`url(#${id}-wax)`} />
          <circle cx="50" cy="50" r="37" fill="none" stroke="#3F1220" strokeWidth="1.6" opacity=".55" />
          <circle cx="50" cy="50" r="34" fill="none" stroke="#E2C894" strokeWidth=".6" opacity=".7" />
        </svg>
        <Monogram crest={false} tone="champagne" knockout="#5E1C2F" className="absolute inset-[18%]" />
      </m.div>
    </div>
  );
}

function InvitationCard() {
  return (
    <div className="relative h-full w-full overflow-hidden rounded-[4px] bg-[#FFFCF5] shadow-[0_10px_30px_-12px_rgba(61,43,31,.45)]">
      <div className="absolute inset-[5px] rounded-[2px] border border-gold/55" />
      <div className="absolute inset-[9px] rounded-[2px] border border-champagne/60" />
      <div className="relative flex h-full flex-col items-center justify-center px-4 text-center">
        <Monogram className="h-[30%] w-auto" />
        <p className="mt-[3%] font-script text-[clamp(1.5rem,7.4*var(--vw),2.2rem)] leading-none text-maroon">
          {FIRST_NAME} &amp; {SECOND_NAME}
        </p>
        <p className="mt-[4%] font-cinzel text-[clamp(0.55rem,2.4*var(--vw),0.7rem)] tracking-[0.28em] text-gold-deep uppercase">{wedding.datesLabel}</p>
        <p className="mt-[2%] font-display text-[clamp(0.8rem,3.4*var(--vw),1rem)] text-brown italic">
          {wedding.city}, {wedding.region}
        </p>
      </div>
    </div>
  );
}
