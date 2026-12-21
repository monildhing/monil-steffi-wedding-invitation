import { m, useReducedMotion } from 'framer-motion';
import { useEffect, useRef, useState } from 'react';
import { activeDates, activeSide } from '../config/side';
import { copy, couple, wedding } from '../config/wedding';
import { useMusic } from '../context/MusicContext';
import { useSvgId } from '../hooks/useSvgId';
import { waxBlob } from './art/geometry';
import { Monogram } from './art/Monogram';
import { BlossomSpray, GoldSprig, HangingLantern, PageBorder, PalaceSkyline, Sparkle } from './art/OpeningArt';
import { Divider } from './art/Ornaments';
import { OpeningBackdrop, OpeningPetals } from './ui/Ambient';
import { EASE_ROYAL } from './ui/Reveal';

type Phase = 'closed' | 'opening' | 'revealing';

const SILK = [0.65, 0, 0.35, 1] as const;
const GOLD = '#B8955A';
const SEAL_EDGE = waxBlob(15, 44, 0.055, 11);
/** First names in this invitation's order: Monil first on the groom's, Steffi first on the bride's. */
const [FIRST_NAME, SECOND_NAME] = activeSide.order.map((partner) => couple[partner].firstName);
/** "Together with our families … Invite you to celebrate their wedding" around the names, or just "Monil Weds Steffi" (the groom's). */
const FORMAL = activeSide.opening === 'formal';

/**
 * Section 1 — the opening invitation. An ivory envelope sealed in crimson wax
 * with the M + S monogram, inside a gold border hung with blossom and a
 * lantern; the guest taps the envelope or the button to break the seal, the
 * flap opens, the card slides out, and the invitation fades into the main
 * page. Nothing happens until the guest interacts (this is also the gesture
 * that is allowed to start music).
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
      <OpeningBackdrop mandala={false} className="absolute inset-0" />
      <Scenery />
      <OpeningPetals />

      <div className="relative mx-auto flex min-h-full w-full max-w-lg flex-col items-center justify-center px-6 pt-[clamp(3.25rem,10svh,6rem)] pb-[clamp(5rem,17svh,9.5rem)] text-center [@media(max-height:760px)]:pt-10 [@media(max-height:760px)]:pb-[12svh]">
        <m.div {...fadeUp(0.2)}>
          <Divider color={GOLD} className="h-5 w-[min(48*var(--vw),210px)]" />
        </m.div>
        <m.p {...fadeUp(0.35)} className="mt-[1svh] font-cinzel text-[0.68rem] font-medium tracking-[0.3em] text-gold-deep uppercase">
          ॥ {copy.invocation} ॥
        </m.p>

        <m.div {...fadeUp(0.6)} className="mt-[1.6svh] flex items-center justify-center">
          <GoldSprig className="w-[clamp(46px,15*var(--vw),70px)] -scale-x-100" />
          <MonogramRing delay={t(0.8)} reveal={!reduce} />
          <GoldSprig className="w-[clamp(46px,15*var(--vw),70px)]" />
        </m.div>

        {FORMAL && (
          <m.p {...fadeUp(1.7)} className="mt-[2svh] font-cinzel text-[0.66rem] font-medium tracking-[0.26em] text-ink/80 uppercase">
            {copy.opening.lead}
          </m.p>
        )}
        <m.h1
          {...fadeUp(1.85)}
          className={`font-display leading-[1.05] font-medium text-crimson ${
            // (one line, sized down on a narrow phone to fit the longer "Weds")
            FORMAL ? 'mt-1 text-[clamp(2.1rem,6.4svh,3.5rem)]' : 'mt-[2svh] text-[min(clamp(2.1rem,6.4svh,3.5rem),10.5*var(--vw))] whitespace-nowrap'
          }`}
        >
          {FIRST_NAME}
          <span className="text-gold-foil mx-2 font-script text-[1.05em] font-normal">{FORMAL ? '&' : 'Weds'}</span>
          {SECOND_NAME}
        </m.h1>
        <m.div {...fadeUp(1.95)} className="mt-[0.6svh]">
          <Divider color={GOLD} className="h-5 w-[min(62*var(--vw),280px)]" />
        </m.div>
        {FORMAL && (
          <m.p {...fadeUp(2)} className="mt-[0.4svh] font-display text-[clamp(1.05rem,2.6svh,1.3rem)] text-brown italic">
            {copy.opening.invite}
          </m.p>
        )}

        {/* ── Envelope ─────────────────────────────────────────────── */}
        <div className="relative mt-[2.8svh] w-[min(78*var(--vw),350px,calc((100svh-420px)*1.5))] min-w-[220px] [@media(max-height:760px)]:w-[min(64*var(--vw),calc((100svh-430px)*1.5))]">
          {/* gold sprigs peeking out either side, behind the envelope */}
          <m.div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            initial={{ opacity: 0 }}
            animate={{ opacity: phase === 'closed' ? 1 : 0 }}
            transition={phase === 'closed' ? { duration: 1.2, delay: t(2.6), ease: EASE_ROYAL } : { duration: 0.5 }}
          >
            <GoldSprig className="absolute left-[-22%] top-[12%] w-[40%] rotate-[-110deg]" />
            <GoldSprig className="absolute right-[-22%] top-[58%] w-[40%] rotate-[-70deg]" />
          </m.div>

          {/* Tapping the envelope opens it too. It is hidden from assistive tech so
              the button below stays the single labelled control for keyboard and
              screen-reader users; handleOpen ignores repeat taps. */}
          <m.div
            onClick={handleOpen}
            aria-hidden="true"
            className={`relative w-full touch-manipulation select-none ${phase === 'closed' ? 'cursor-pointer' : ''}`}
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
        </div>

        <m.div
          initial={{ opacity: 0, y: 12 }}
          animate={phase === 'closed' ? { opacity: 1, y: 0 } : { opacity: 0, y: 8 }}
          transition={phase === 'closed' ? { duration: 0.9, delay: t(3), ease: EASE_ROYAL } : { duration: 0.4 }}
          className="relative mt-[3.4svh] [@media(max-height:760px)]:mt-[2.6svh]"
        >
          {!reduce && phase === 'closed' && (
            <m.span
              aria-hidden="true"
              className="absolute inset-0 rounded-full border border-gold/50"
              animate={{ scale: [1, 1.12], opacity: [0.7, 0] }}
              transition={{ duration: 2.2, repeat: Infinity, delay: t(4), ease: 'easeOut' }}
            />
          )}
          <button type="button" onClick={handleOpen} disabled={phase !== 'closed'} className="btn btn-invite relative gap-3 px-[clamp(1rem,5*var(--vw),1.75rem)] text-[clamp(0.66rem,3.1*var(--vw),0.8rem)] whitespace-nowrap">
            <Sparkle color="#E2C07E" className="h-2.5 w-2.5 shrink-0" />
            {copy.opening.cta}
            <Sparkle color="#E2C07E" className="h-2.5 w-2.5 shrink-0" />
          </button>
        </m.div>

        <m.div {...fadeUp(3.2)} className="mt-[2.6svh] [@media(max-height:760px)]:mt-[1.6svh]">
          <Divider color={GOLD} className="h-5 w-[min(48*var(--vw),210px)]" />
        </m.div>
      </div>
    </m.section>
  );
}

/* ─── Border, florals, lantern and palace ────────────────────────────────── */

function Scenery() {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      <PalaceSkyline className="absolute inset-x-[11px] bottom-[11px] max-h-[17svh] w-[calc(100%-22px)] opacity-60 [mask-image:linear-gradient(to_top,#000_45%,transparent)]" />
      <PageBorder />
      <HangingLantern className="absolute right-[4%] top-[11px] w-[clamp(52px,16*var(--vw),72px)]" />
      <BlossomSpray className="absolute left-0 top-0 w-[clamp(140px,42*var(--vw),196px)]" />
      <BlossomSpray className="absolute bottom-0 right-0 w-[clamp(140px,42*var(--vw),196px)] -scale-100" />
    </div>
  );
}

/* ─── The monogram in its gold ring ──────────────────────────────────────── */

function MonogramRing({ delay, reveal }: { delay: number; reveal: boolean }) {
  const draw = reveal
    ? {
        initial: { pathLength: 0, opacity: 0 },
        animate: { pathLength: 1, opacity: 1 },
        transition: { duration: 1.6, delay, ease: SILK },
      }
    : {};
  return (
    <div className="relative mx-1.5 aspect-square h-[clamp(64px,10.5svh,100px)]">
      <svg viewBox="0 0 100 100" className="absolute inset-0 h-full w-full -rotate-90" aria-hidden="true">
        <m.circle cx="50" cy="50" r="48.4" fill="none" stroke={GOLD} strokeWidth={1.3} {...draw} />
        <m.circle cx="50" cy="50" r="45.2" fill="none" stroke={GOLD} strokeWidth={0.5} strokeOpacity={0.7} {...draw} />
      </svg>
      <Monogram
        crest={false}
        reveal
        delay={delay + 0.5}
        shimmer
        className="absolute inset-[13%]"
        label={`${FIRST_NAME} and ${SECOND_NAME} monogram`}
      />
    </div>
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
        className="absolute inset-0 rounded-[5px]"
        style={{
          background:
            'radial-gradient(circle at 50% 30%, rgba(255,255,255,.3), transparent 60%), repeating-linear-gradient(45deg, rgba(167,123,66,.14) 0 1px, transparent 1px 9px), repeating-linear-gradient(-45deg, rgba(167,123,66,.14) 0 1px, transparent 1px 9px), linear-gradient(180deg, #e6d1aa, #d9bf92)',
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

      {/* front pocket: side flaps, then the bottom flap over them */}
      <svg viewBox="0 0 300 200" className="absolute inset-0 h-full w-full drop-shadow-[0_18px_24px_rgba(61,43,31,.22)]" style={{ zIndex: 3 }} aria-hidden="true">
        <defs>
          <linearGradient id={`${id}-pocket`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#F1E5CF" />
            <stop offset="1" stopColor="#E7D7BB" />
          </linearGradient>
          <linearGradient id={`${id}-bottom`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#F6ECDA" />
            <stop offset="1" stopColor="#EFE1C8" />
          </linearGradient>
          <filter id={`${id}-soft`} x="-10%" y="-10%" width="120%" height="120%">
            <feGaussianBlur stdDeviation="2.2" />
          </filter>
        </defs>
        <path
          d="M0 4Q0 0 4 1.5L150 112 296 1.5Q300 0 300 4V195Q300 200 295 200H5Q0 200 0 195Z"
          fill={`url(#${id}-pocket)`}
          stroke="#C5A468"
          strokeWidth={1.2}
        />
        {/* the bottom flap's shadow on the side flaps, then the flap itself */}
        <path d="M3 199 150 104 297 199" fill="none" stroke="#8B6535" strokeWidth={3} opacity={0.18} filter={`url(#${id}-soft)`} />
        <path d="M1.5 199.2 150 102 298.5 199.2Z" fill={`url(#${id}-bottom)`} />
        <path d="M1.5 199.2 150 102 298.5 199.2" fill="none" stroke="#C5A468" strokeWidth={1} strokeLinejoin="round" />
        <path d="M8 196 150 106" fill="none" stroke="#FFF8EA" strokeWidth={0.8} opacity={0.7} />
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
          className="absolute inset-0 h-full w-full drop-shadow-[0_5px_6px_rgba(61,43,31,.18)]"
          style={{ backfaceVisibility: 'hidden', WebkitBackfaceVisibility: 'hidden' }}
          aria-hidden="true"
        >
          <defs>
            <linearGradient id={`${id}-flap`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#F7EEDE" />
              <stop offset="1" stopColor="#EEE0C6" />
            </linearGradient>
          </defs>
          <path d="M0 3Q0 0 4 0H296Q300 0 300 3L163 119Q150 128 137 119Z" fill={`url(#${id}-flap)`} />
          <path
            d="M.6 3.4 137 119Q150 128 163 119L299.4 3.4"
            fill="none"
            stroke="#C5A468"
            strokeWidth={1.1}
            vectorEffect="non-scaling-stroke"
          />
          <path d="M4 .6H296" fill="none" stroke="#C5A468" strokeWidth={1.2} vectorEffect="non-scaling-stroke" />
          <path d="M6 4 150 118 294 4" fill="none" stroke="#FFF8EA" strokeWidth={0.8} opacity={0.75} vectorEffect="non-scaling-stroke" />
        </svg>
        {/* inside face (seen once the flap is open) */}
        <svg
          viewBox="0 0 300 126"
          preserveAspectRatio="none"
          className="absolute inset-0 h-full w-full"
          style={{ transform: 'rotateX(180deg)', backfaceVisibility: 'hidden', WebkitBackfaceVisibility: 'hidden' }}
          aria-hidden="true"
        >
          <path d="M0 123Q0 126 4 126H296Q300 126 300 123L163 7Q150-2 137 7Z" fill="#EFE3CC" />
          <path d="M22 120 150 16 278 120" fill="none" stroke="#C5A468" strokeWidth={0.8} opacity={0.6} vectorEffect="non-scaling-stroke" />
        </svg>
      </m.div>

      {/* wax seal */}
      <m.div
        className="absolute left-1/2 top-[61%] w-[21%] -translate-x-1/2 -translate-y-1/2"
        style={{ zIndex: 5 }}
        initial={false}
        animate={isOpen ? { scale: [1, 1.14, 0], opacity: [1, 1, 0] } : { scale: 1, opacity: 1 }}
        transition={{ duration: 0.5, ease: EASE_ROYAL }}
      >
        <svg viewBox="0 0 100 100" className="h-auto w-full drop-shadow-[0_6px_8px_rgba(90,12,40,.42)]" aria-hidden="true">
          <defs>
            <radialGradient id={`${id}-wax`} cx=".4" cy=".36" r=".72">
              <stop offset="0" stopColor="#B42A57" />
              <stop offset=".55" stopColor="#8E1A42" />
              <stop offset="1" stopColor="#62102E" />
            </radialGradient>
            <radialGradient id={`${id}-press`} cx=".55" cy=".6" r=".6">
              <stop offset="0" stopColor="#951D47" />
              <stop offset="1" stopColor="#7A1438" />
            </radialGradient>
          </defs>
          <path d={SEAL_EDGE} fill={`url(#${id}-wax)`} />
          {/* the pressed disc: shadowed lower right, lit upper left */}
          <circle cx="50" cy="50" r="32" fill={`url(#${id}-press)`} />
          <path d="M72.6 27.4A32 32 0 0 1 27.4 72.6" fill="none" stroke="#4E0A22" strokeWidth={2.2} opacity={0.45} />
          <path d="M27.4 72.6A32 32 0 0 1 72.6 27.4" fill="none" stroke="#E68AA6" strokeWidth={1.4} opacity={0.35} />
          <circle cx="50" cy="50" r="28.6" fill="none" stroke="#E2C894" strokeWidth={0.6} opacity={0.65} />
          <ellipse cx="33" cy="25" rx="11" ry="5" transform="rotate(-32 33 25)" fill="#fff" opacity={0.12} />
        </svg>
        <Monogram crest={false} tone="champagne" knockout="#871A40" className="absolute inset-[21%]" />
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
        <p className="mt-[3%] font-script text-[clamp(1.5rem,7.4*var(--vw),2.2rem)] leading-none text-crimson">
          {FIRST_NAME} &amp; {SECOND_NAME}
        </p>
        <p className="mt-[4%] font-cinzel text-[clamp(0.55rem,2.4*var(--vw),0.7rem)] tracking-[0.28em] text-gold-deep uppercase">{activeDates.label}</p>
        <p className="mt-[2%] font-display text-[clamp(0.8rem,3.4*var(--vw),1rem)] text-brown italic">
          {wedding.city}, {wedding.region}
        </p>
      </div>
    </div>
  );
}
