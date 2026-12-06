import { useEffect, useState } from 'react';
import { getCountdown, getPhase, type CelebrationPhase, type CountdownParts } from '../lib/time';

/**
 * Live countdown to `targetIso`, ticking on whole seconds. The timer is
 * cleared on unmount and stops once the celebrations are over.
 */
export function useCountdown(targetIso: string, endIso: string): { parts: CountdownParts; phase: CelebrationPhase } {
  const target = Date.parse(targetIso);
  const end = Date.parse(endIso);
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    if (Date.now() >= end) return;
    let interval: ReturnType<typeof setInterval> | undefined;
    const tick = () => {
      const current = Date.now();
      setNow(current);
      if (current >= end) clearInterval(interval);
    };
    // Align ticks to the start of the next second so digits change crisply.
    const align = setTimeout(() => {
      tick();
      interval = setInterval(tick, 1000);
    }, 1000 - (Date.now() % 1000));
    return () => {
      clearTimeout(align);
      clearInterval(interval);
    };
  }, [end]);

  return { parts: getCountdown(target, now), phase: getPhase(now, target, end) };
}
