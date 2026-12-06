import { useInView, useReducedMotion } from 'framer-motion';
import { useMemo, useRef, type CSSProperties } from 'react';
import { seeded } from '../art/geometry';

const PETAL = 'M10 0C16 4 20 12 17 20 15 24 12 26 10 26 8 26 5 24 3 20 0 12 4 4 10 0Z';
const PETAL_COLORS = ['#B5536C', '#C9707F', '#E39B2D', '#D8BD91', '#9E2A3A', '#EDB23A'];

type Vars = CSSProperties & Record<`--${string}`, string | number>;

/**
 * Gently falling rose & marigold petals. Pure CSS transforms (GPU composited),
 * paused while off-screen and disabled for reduced-motion users.
 */
export function FloatingPetals({ count = 10, seed = 1, className = '' }: { count?: number; seed?: number; className?: string }) {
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
        color: PETAL_COLORS[Math.floor(rnd() * PETAL_COLORS.length)],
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
  }, [count, seed]);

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
