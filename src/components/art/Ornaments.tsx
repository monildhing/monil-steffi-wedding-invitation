import { useSvgId } from '../../hooks/useSvgId';
import { dotRing, petalRing, scallopCircle } from './geometry';

/* ─── Mandala ────────────────────────────────────────────────────────────── */

const MANDALA = {
  outerScallop: scallopCircle(48, 92, 2.2),
  r1: petalRing(32, 70, 90, 6.2),
  r1b: petalRing(32, 74, 84, 2.6, 100, 100, 0),
  dots1: dotRing(64, 67, 0.7),
  r2: petalRing(24, 46, 64, 6.4, 100, 100, 7.5),
  r3: petalRing(16, 28, 44, 6, 100, 100, 0),
  dots2: dotRing(32, 26, 0.6),
  r4: petalRing(8, 9, 24, 6.4, 100, 100, 22.5),
};

/** A layered lotus mandala, used as a faint background motif. */
export function Mandala({ className, color = '#A77B42' }: { className?: string; color?: string }) {
  return (
    <svg viewBox="0 0 200 200" className={className} aria-hidden="true">
      <g fill="none" stroke={color} strokeWidth={0.45} strokeLinejoin="round">
        <path d={MANDALA.outerScallop} />
        <circle cx="100" cy="100" r="92" />
        <path d={MANDALA.r1} />
        <path d={MANDALA.r1b} />
        <circle cx="100" cy="100" r="68.5" />
        <path d={MANDALA.r2} />
        <circle cx="100" cy="100" r="45" />
        <path d={MANDALA.r3} />
        <circle cx="100" cy="100" r="27.5" />
        <path d={MANDALA.r4} />
        <circle cx="100" cy="100" r="7" />
      </g>
      <g fill={color}>
        <path d={MANDALA.dots1} />
        <path d={MANDALA.dots2} />
        <circle cx="100" cy="100" r="2.4" />
      </g>
    </svg>
  );
}

/* ─── Divider ────────────────────────────────────────────────────────────── */

/** Gold hairline divider with a small lotus at its centre. */
export function Divider({ className, color = '#A77B42' }: { className?: string; color?: string }) {
  const id = useSvgId('divider');
  return (
    <svg viewBox="0 0 240 24" className={className} aria-hidden="true" preserveAspectRatio="xMidYMid meet">
      <defs>
        {/* userSpaceOnUse: a bounding-box gradient on a horizontal line (zero height) is not drawn at all. */}
        <linearGradient id={`${id}-l`} gradientUnits="userSpaceOnUse" x1="8" y1="0" x2="96" y2="0">
          <stop offset="0" stopColor={color} stopOpacity="0" />
          <stop offset="1" stopColor={color} stopOpacity="1" />
        </linearGradient>
        <linearGradient id={`${id}-r`} gradientUnits="userSpaceOnUse" x1="232" y1="0" x2="144" y2="0">
          <stop offset="0" stopColor={color} stopOpacity="0" />
          <stop offset="1" stopColor={color} stopOpacity="1" />
        </linearGradient>
      </defs>
      <path d="M8 13H96" stroke={`url(#${id}-l)`} strokeWidth=".9" />
      <path d="M144 13H232" stroke={`url(#${id}-r)`} strokeWidth=".9" />
      <g fill={color}>
        <path d="M120 2.5C123.2 6.2 123.6 9.8 120 14 116.4 9.8 116.8 6.2 120 2.5Z" />
        <path d="M118.6 14.2C114 13.8 110.6 11.2 109.4 7.4 113.6 8 116.6 10.4 118.6 14.2Z" />
        <path d="M121.4 14.2C126 13.8 129.4 11.2 130.6 7.4 126.4 8 123.4 10.4 121.4 14.2Z" />
        <path d="M111 16Q120 19.4 129 16 120 17.6 111 16Z" />
        <path d="M101 13 103.4 10.6 105.8 13 103.4 15.4Z" />
        <path d="M139 13 136.6 10.6 134.2 13 136.6 15.4Z" />
        <circle cx="120" cy="20.8" r="1.1" />
      </g>
    </svg>
  );
}

/* ─── Corner flourish ────────────────────────────────────────────────────── */

const CORNER_FLOWER = petalRing(8, 3, 11, 3.6, 20, 20, 22.5);

/**
 * Floral corner ornament for the top-left corner; mirror it with
 * `-scale-x-100` / `-scale-y-100` for the other corners.
 */
export function CornerFlourish({ className, color = '#A77B42' }: { className?: string; color?: string }) {
  return (
    <svg viewBox="0 0 140 140" className={className} aria-hidden="true">
      <g fill="none" stroke={color} strokeLinecap="round" strokeLinejoin="round">
        <path d={CORNER_FLOWER} strokeWidth={0.9} />
        <circle cx="20" cy="20" r="2.4" strokeWidth={0.9} />
        {/* vines */}
        <path d="M33 18C48 10 60 24 76 15 88 8.5 100 11 110 18 117 23 126 22 131 17" strokeWidth={1.1} />
        <path d="M18 33C10 48 24 60 15 76 8.5 88 11 100 18 110 23 117 22 126 17 131" strokeWidth={1.1} />
        <path d="M110 18C114 14 119 14 121 18 122.5 21 120 24 117 23" strokeWidth={0.9} />
        <path d="M18 110C14 114 14 119 18 121 21 122.5 24 120 23 117" strokeWidth={0.9} />
        {/* inner curls */}
        <path d="M30 30C40 34 46 42 44 52 42.5 58 36 59 34 55" strokeWidth={0.9} />
        <path d="M30 30C34 40 42 46 52 44 58 42.5 59 36 55 34" strokeWidth={0.9} />
        {/* hairlines along the edges */}
        <path d="M40 6H138" strokeWidth={0.6} opacity={0.7} />
        <path d="M6 40V138" strokeWidth={0.6} opacity={0.7} />
      </g>
      <g fill={color}>
        {/* leaves on the vines */}
        <path d="M52 15C55 9 61 7 66 8 63 13 58 16 52 15Z" opacity={0.85} />
        <path d="M88 11C92 16 92 21 89 25 86 21 85 16 88 11Z" opacity={0.85} />
        <path d="M15 52C9 55 7 61 8 66 13 63 16 58 15 52Z" opacity={0.85} />
        <path d="M11 88C16 92 21 92 25 89 21 86 16 85 11 88Z" opacity={0.85} />
        <circle cx="76" cy="15" r="1.4" />
        <circle cx="15" cy="76" r="1.4" />
        <circle cx="131" cy="17" r="1.6" />
        <circle cx="17" cy="131" r="1.6" />
        <circle cx="45" cy="45" r="1.5" />
        <path d="M6 6 9 3 12 6 9 9Z" />
      </g>
    </svg>
  );
}

/** Four flourishes, one per corner of the parent (which must be `relative`). */
export function CornerFrame({ className = 'w-24 sm:w-32', color }: { className?: string; color?: string }) {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0">
      <CornerFlourish color={color} className={`absolute left-3 top-3 ${className}`} />
      <CornerFlourish color={color} className={`absolute right-3 top-3 -scale-x-100 ${className}`} />
      <CornerFlourish color={color} className={`absolute bottom-3 left-3 -scale-y-100 ${className}`} />
      <CornerFlourish color={color} className={`absolute bottom-3 right-3 -scale-100 ${className}`} />
    </div>
  );
}

/* ─── Small marks ────────────────────────────────────────────────────────── */

/** A tiny lotus bud, used beside labels and list items. */
export function LotusMark({ className, color = '#A77B42' }: { className?: string; color?: string }) {
  return (
    <svg viewBox="0 0 24 16" className={className} aria-hidden="true">
      <g fill={color}>
        <path d="M12 1C14.6 4 15 7 12 10.6 9 7 9.4 4 12 1Z" />
        <path d="M10.8 10.8C7 10.5 4.2 8.4 3.2 5.2 6.7 5.7 9.2 7.7 10.8 10.8Z" />
        <path d="M13.2 10.8C17 10.5 19.8 8.4 20.8 5.2 17.3 5.7 14.8 7.7 13.2 10.8Z" />
        <path d="M4.5 12.4Q12 15.4 19.5 12.4 12 14 4.5 12.4Z" />
      </g>
    </svg>
  );
}

/** Small diamond separator. */
export function Diamond({ className, color = '#A77B42' }: { className?: string; color?: string }) {
  return (
    <svg viewBox="0 0 10 10" className={className} aria-hidden="true">
      <path d="M5 0 10 5 5 10 0 5Z" fill={color} />
    </svg>
  );
}
