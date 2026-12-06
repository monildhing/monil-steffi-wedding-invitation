import { m, useReducedMotion } from 'framer-motion';
import { useSvgId } from '../../hooks/useSvgId';
import { M_PATH, M_SCALE, M_TRANSFORM, S_PATH, S_SCALE, S_TRANSFORM } from './monogramGlyphs';

interface MonogramProps {
  className?: string;
  /** Ornamental ring with lotus crown and jewels. */
  crest?: boolean;
  /** Use the gold-foil gradient (default) or a flat colour. */
  tone?: 'foil' | 'champagne' | 'ivory';
  /** Colour behind the monogram — used to cut the interlacing gaps. */
  knockout?: string;
  /** Draw the ring and reveal the letters when first shown. */
  reveal?: boolean;
  /** Delay (seconds) before the reveal starts. */
  delay?: number;
  /** Slow, subtle gold highlight sweeping across the letters. */
  shimmer?: boolean;
  /** Accessible label. Omit when decorative. */
  label?: string;
}

const ring = (r: number, a0: number, a1: number) => {
  const p = (a: number) =>
    `${(100 + r * Math.cos((a * Math.PI) / 180)).toFixed(2)} ${(100 + r * Math.sin((a * Math.PI) / 180)).toFixed(2)}`;
  return `M${p(a0)} A${r} ${r} 0 0 1 ${p(a1)}`;
};
const OUTER = `${ring(92, -80, 80)} ${ring(92, 100, 260)}`;
const INNER = `${ring(87, -84, 84)} ${ring(87, 96, 264)}`;

/** The custom M + S wedding emblem: an interlaced Cormorant "M" and script "S". */
export function Monogram({
  className,
  crest = true,
  tone = 'foil',
  knockout = '#F8F1E5',
  reveal = false,
  delay = 0,
  shimmer = false,
  label,
}: MonogramProps) {
  const id = useSvgId('mono');
  const reduce = useReducedMotion();
  const animate = reveal && !reduce;
  const fill = tone === 'foil' ? `url(#${id}-foil)` : tone === 'champagne' ? '#E2C894' : '#F8F1E5';
  const line = tone === 'foil' ? '#A77B42' : fill;

  const draw = (d: number) =>
    animate
      ? {
          initial: { pathLength: 0, opacity: 0 },
          animate: { pathLength: 1, opacity: 1 },
          transition: { duration: 1.6, delay: delay + d, ease: [0.65, 0, 0.35, 1] as const },
        }
      : {};
  const fade = (d: number, extra: object = {}) =>
    animate
      ? {
          initial: { opacity: 0, ...extra },
          animate: { opacity: 1, scale: 1, y: 0 },
          transition: { duration: 1.1, delay: delay + d, ease: [0.22, 0.61, 0.36, 1] as const },
        }
      : {};

  return (
    <svg
      viewBox="0 0 200 200"
      className={className}
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
    >
      <defs>
        <linearGradient id={`${id}-foil`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#C9A56C" />
          <stop offset=".45" stopColor="#A77B42" />
          <stop offset="1" stopColor="#8B6535" />
        </linearGradient>
        <linearGradient id={`${id}-shine`} gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="200" y2="60">
          <stop offset=".35" stopColor="#FFF6DF" stopOpacity="0" />
          <stop offset=".5" stopColor="#FFF6DF" stopOpacity=".55" />
          <stop offset=".65" stopColor="#FFF6DF" stopOpacity="0" />
          {shimmer && !reduce && (
            <animateTransform
              attributeName="gradientTransform"
              type="translate"
              values="-260 0; 260 0; 260 0"
              keyTimes="0; .35; 1"
              dur="7s"
              begin={`${delay + 1.5}s`}
              repeatCount="indefinite"
            />
          )}
        </linearGradient>
        <clipPath id={`${id}-weave`}>
          <rect x="128" y="88" width="15" height="22" />
          <rect x="51" y="131" width="15" height="18" />
        </clipPath>
        <path id={`${id}-m`} d={M_PATH} transform={M_TRANSFORM} />
        <path id={`${id}-s`} d={S_PATH} transform={S_TRANSFORM} />
      </defs>

      {crest && (
        <g>
          <g fill="none" stroke={line} strokeLinecap="round">
            <m.path d={OUTER} strokeWidth={1} {...draw(0)} />
            <m.path d={INNER} strokeWidth={0.5} {...draw(0.15)} />
          </g>
          <m.g fill={line} {...fade(0.9, { y: 4 })}>
            {/* lotus crown */}
            <path d="M100 2C103.5 6.5 104 10.5 100 15 96 10.5 96.5 6.5 100 2Z" />
            <path d="M98.6 15C93.5 14.6 89.8 11.8 88.6 7.6 93.2 8.2 96.4 10.8 98.6 15Z" />
            <path d="M101.4 15C106.5 14.6 110.2 11.8 111.4 7.6 106.8 8.2 103.6 10.8 101.4 15Z" />
            <path d="M90.5 16.2Q100 19.6 109.5 16.2 100 18 90.5 16.2Z" />
            {/* base sprig */}
            <path d="M100 185.2 102.6 189 100 192.8 97.4 189Z" />
            <path d="M96.4 189C92.4 186.2 88.2 186 85.2 188.2 88.6 191 92.6 191 96.4 189Z" />
            <path d="M103.6 189C107.6 186.2 111.8 186 114.8 188.2 111.4 191 107.4 191 103.6 189Z" />
            <circle cx="100" cy="196.5" r="1.3" />
            {/* side jewels */}
            <path d="M8 100 10.4 97.6 12.8 100 10.4 102.4Z" />
            <path d="M192 100 189.6 97.6 187.2 100 189.6 102.4Z" />
            <circle cx="4.2" cy="100" r="1" />
            <circle cx="195.8" cy="100" r="1" />
          </m.g>
        </g>
      )}

      <m.g fill={fill} {...fade(crest ? 0.45 : 0, { scale: 0.94 })} style={{ transformOrigin: '100px 100px' }}>
        <use href={`#${id}-m`} />
        <use href={`#${id}-s`} stroke={knockout} strokeWidth={(3 / S_SCALE).toFixed(2)} paintOrder="stroke" />
        <g clipPath={`url(#${id}-weave)`}>
          <use href={`#${id}-m`} stroke={knockout} strokeWidth={(2.6 / M_SCALE).toFixed(2)} paintOrder="stroke" />
        </g>
        {shimmer && !reduce && (
          <g fill={`url(#${id}-shine)`}>
            <use href={`#${id}-m`} />
            <use href={`#${id}-s`} />
          </g>
        )}
      </m.g>
    </svg>
  );
}
