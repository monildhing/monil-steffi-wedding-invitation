import { m } from 'framer-motion';
import type { ReactNode } from 'react';

export const EASE_ROYAL = [0.22, 0.61, 0.36, 1] as const;

interface RevealProps {
  children: ReactNode;
  className?: string;
  delay?: number;
  /** Vertical travel in px (ignored with reduced motion). */
  y?: number;
  /** Fraction of the element that must be visible before it animates. */
  amount?: number;
  duration?: number;
}

/** Fades and lifts its children into place the first time they scroll into view. */
export function Reveal({ children, className, delay = 0, y = 26, amount = 0.25, duration = 0.9 }: RevealProps) {
  return (
    <m.div
      className={className}
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount }}
      transition={{ duration, delay, ease: EASE_ROYAL }}
    >
      {children}
    </m.div>
  );
}
