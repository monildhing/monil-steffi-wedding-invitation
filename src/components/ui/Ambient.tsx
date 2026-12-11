import { useInView, useReducedMotion } from 'framer-motion';
import { useMemo, useRef, type CSSProperties } from 'react';
import { seeded } from '../art/geometry';
import { Mandala } from '../art/Ornaments';

const PETAL = 'M10 0C16 4 20 12 17 20 15 24 12 26 10 26 8 26 5 24 3 20 0 12 4 4 10 0Z';
const PETAL_COLORS = ['#B5536C', '#C9707F', '#E39B2D', '#D8BD91', '#9E2A3A', '#EDB23A'];
/** Rose petals only: the opening page's shower, which carries on over every section. */
const ROSE_PETALS = ['#A81C4B', '#C2385F', '#D3587C', '#8E1640', '#E07F9C'];

type Vars = CSSProperties & Record<`--${string}`, string | number>;

/**
 * Gently falling rose & marigold petals. Pure CSS transforms (GPU composited),
 * paused while off-screen and disabled for reduced-motion users.
 */
export function FloatingPetals({
  count = 10,
  seed = 1,
  colors = PETAL_COLORS,
  className = '',
}: {
  count?: number;
  seed?: number;
  colors?: readonly string[];
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref);
  const reduce = useReducedMotion();
  const petals = useMemo(() => {
    const rnd = seeded(seed * 9973);
    return Array.from({ length: count }, (_, i) => {
      const size = 9 + rnd() * 9;
      return {
        key: i,
        size,
        color: colors[Math.floor(rnd() * colors.length)],
        style: {
          left: `${(i / count) * 100 + rnd() * (100 / count)}%`,
          '--dur': `${11 + rnd() * 9}s`,
          '--delay': `${-rnd() * 20}s`,
          '--drift': `${(rnd() - 0.5) * 140}px`,
          '--alpha': (0.45 + rnd() * 0.4).toFixed(2),
          '--sway-dur': `${3.5 + rnd() * 3}s`,
          '--spin-dur': `${6 + rnd() * 8}s`,
        } as Vars,
      };
    });
  }, [count, seed, colors]);

  if (reduce) return null;
  return (
    <div ref={ref} aria-hidden="true" data-paused={!inView} className={`petal-layer pointer-events-none absolute inset-0 overflow-hidden ${className}`}>
      {petals.map((p) => (
        <span key={p.key} className="petal" style={p.style}>
          <span>
            <svg width={p.size} height={p.size * 1.3} viewBox="0 0 20 26">
              <path d={PETAL} fill={p.color} />
            </svg>
          </span>
        </span>
      ))}
    </div>
  );
}

/** The opening page's falling rose petals. */
export function OpeningPetals() {
  return <FloatingPetals count={12} seed={2} colors={ROSE_PETALS} />;
}

/**
 * The opening page's petal shower, falling over every section of the
 * invitation: fixed to the screen within the phone-width column, above the
 * page content but under the header, music player and photo viewer.
 */
export function PetalShower() {
  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-30 mx-auto max-w-(--app-width)">
      <OpeningPetals />
    </div>
  );
}

/**
 * The opening page's backdrop: a soft ivory glow with a faint lotus mandala.
 * App fixes it to the screen behind every section; the envelope's own page
 * draws the glow without the mandala, under its palace and florals.
 */
export function OpeningBackdrop({ className = '', mandala = true }: { className?: string; mandala?: boolean }) {
  return (
    <div aria-hidden="true" className={`pointer-events-none overflow-hidden ${className}`}>
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_42%,rgba(255,251,242,.95)_0%,rgba(248,241,229,0)_60%),radial-gradient(ellipse_at_50%_110%,rgba(216,189,145,.35),transparent_55%)]" />
      {mandala && (
        <Mandala className="absolute left-1/2 top-[62%] w-[min(150*var(--vw),980px)] -translate-x-1/2 -translate-y-1/2 opacity-[0.07]" />
      )}
    </div>
  );
}

/** Softly rising golden particles (closing section). */
export function GoldParticles({ count = 18, seed = 3, className = '' }: { count?: number; seed?: number; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref);
  const reduce = useReducedMotion();
  const particles = useMemo(() => {
    const rnd = seeded(seed * 7919);
    return Array.from({ length: count }, (_, i) => {
      const size = 4 + rnd() * 7;
      return {
        key: i,
        style: {
          left: `${rnd() * 100}%`,
          top: `${30 + rnd() * 65}%`,
          width: size,
          height: size,
          '--dur': `${7 + rnd() * 7}s`,
          '--delay': `${-rnd() * 12}s`,
          '--drift': `${(rnd() - 0.5) * 60}px`,
        } as Vars,
      };
    });
  }, [count, seed]);

  if (reduce) return null;
  return (
    <div ref={ref} aria-hidden="true" data-paused={!inView} className={`particle-layer pointer-events-none absolute inset-0 overflow-hidden ${className}`}>
      {particles.map((p) => (
        <span key={p.key} className="particle" style={p.style} />
      ))}
    </div>
  );
}

/* ─── Glitter backdrop ──────────────────────────────────────────────────── */

const GLITTER_COLORS = ['#B8893F', '#C9A45C', '#D8BD91', '#E2C27E', '#F3E2B8'];

/** A tile of fine gold specks and a few four-point sparkles, as a data URI. */
function glitterTile(seed: number, width: number, height: number, specks: number, sparkles: number): string {
  const rnd = seeded(seed);
  const x = () => (6 + rnd() * (width - 12)).toFixed(1);
  const y = () => (6 + rnd() * (height - 12)).toFixed(1);
  const colour = () => GLITTER_COLORS[Math.floor(rnd() * GLITTER_COLORS.length)];
  let marks = '';
  for (let i = 0; i < specks; i++) {
    marks += `<circle cx='${x()}' cy='${y()}' r='${(0.5 + rnd() * 0.8).toFixed(2)}' fill='${colour()}' opacity='${(0.45 + rnd() * 0.5).toFixed(2)}'/>`;
  }
  for (let i = 0; i < sparkles; i++) {
    const s = 2.5 + rnd() * 2.5;
    const c = s * 0.18;
    marks += `<path transform='translate(${x()} ${y()})' d='M0 ${-s}Q${c} ${-c} ${s} 0Q${c} ${c} 0 ${s}Q${-c} ${c} ${-s} 0Q${-c} ${-c} 0 ${-s}Z' fill='#C9A45C' opacity='.8'/>`;
  }
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' width='${width}' height='${height}'>${marks}</svg>`;
  return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
}

/**
 * Four layers, each twinkling on its own beat. The specks repeat in small
 * tiles (too fine to notice); the sparkles are spread over tiles larger than a
 * phone screen, so they never line up in a visible grid.
 */
const GLITTER_LAYERS = [
  { image: glitterTile(11, 151, 151, 9, 0), width: 151, height: 151, dur: '3.4s', delay: '0s' },
  { image: glitterTile(23, 211, 211, 11, 0), width: 211, height: 211, dur: '4.6s', delay: '-1.7s' },
  { image: glitterTile(37, 430, 940, 8, 5), width: 430, height: 940, dur: '5.8s', delay: '-3.9s' },
  { image: glitterTile(53, 470, 1010, 8, 5), width: 470, height: 1010, dur: '4.9s', delay: '-0.8s' },
];

/**
 * Fine gold glitter behind the whole invitation, twinkling softly. It sits
 * under every section and card (see .glitter in theme.css), stays put while
 * the page scrolls, and holds still for reduced-motion users.
 */
export function GlitterBackdrop() {
  return (
    <div aria-hidden="true" className="glitter">
      {GLITTER_LAYERS.map((layer) => (
        <span
          key={layer.width}
          style={
            {
              backgroundImage: layer.image,
              backgroundSize: `${layer.width}px ${layer.height}px`,
              '--dur': layer.dur,
              '--delay': layer.delay,
            } as Vars
          }
        />
      ))}
    </div>
  );
}
