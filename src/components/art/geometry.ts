/** Small helpers that generate ornamental SVG paths procedurally. */

const rot = (x: number, y: number, a: number, cx: number, cy: number): [number, number] => {
  const c = Math.cos(a);
  const s = Math.sin(a);
  const dx = x - cx;
  const dy = y - cy;
  return [cx + dx * c - dy * s, cy + dx * s + dy * c];
};

const f = (n: number) => n.toFixed(2);

/**
 * A ring of `n` almond petals between radius r0 and r1, as a single path.
 * `w` is the petal half-width; `offset` rotates the ring (degrees).
 */
export function petalRing(n: number, r0: number, r1: number, w: number, cx = 100, cy = 100, offset = 0): string {
  const h = r1 - r0;
  let d = '';
  for (let i = 0; i < n; i++) {
    const a = ((i * 360) / n + offset) * (Math.PI / 180);
    const pts: Array<[number, number]> = [
      [cx, cy - r0],
      [cx + w, cy - r0 - h * 0.35],
      [cx + w * 0.8, cy - r1 + h * 0.25],
      [cx, cy - r1],
      [cx - w * 0.8, cy - r1 + h * 0.25],
      [cx - w, cy - r0 - h * 0.35],
    ].map(([x, y]) => rot(x, y, a, cx, cy));
    const [p0, c1, c2, p1, c3, c4] = pts;
    d += `M${f(p0[0])} ${f(p0[1])}C${f(c1[0])} ${f(c1[1])} ${f(c2[0])} ${f(c2[1])} ${f(p1[0])} ${f(p1[1])}C${f(c3[0])} ${f(c3[1])} ${f(c4[0])} ${f(c4[1])} ${f(p0[0])} ${f(p0[1])}Z`;
  }
  return d;
}

/** A ring of `n` dots, as a single path of tiny circles. */
export function dotRing(n: number, r: number, size: number, cx = 100, cy = 100, offset = 0): string {
  let d = '';
  for (let i = 0; i < n; i++) {
    const a = ((i * 360) / n + offset) * (Math.PI / 180);
    const x = cx + r * Math.sin(a);
    const y = cy - r * Math.cos(a);
    d += `M${f(x - size)} ${f(y)}a${size} ${size} 0 1 0 ${f(size * 2)} 0a${size} ${size} 0 1 0 ${f(-size * 2)} 0`;
  }
  return d;
}

/** A scalloped circle (lotus/rangoli edge) with `n` bumps. */
export function scallopCircle(n: number, r: number, depth: number, cx = 100, cy = 100): string {
  const pt = (a: number, radius: number) => [cx + radius * Math.sin(a), cy - radius * Math.cos(a)];
  const [sx, sy] = pt(0, r);
  let d = `M${f(sx)} ${f(sy)}`;
  for (let i = 0; i < n; i++) {
    const [qx, qy] = pt(((i + 0.5) / n) * Math.PI * 2, r + depth * 2);
    const [ex, ey] = pt(((i + 1) / n) * Math.PI * 2, r);
    d += `Q${f(qx)} ${f(qy)} ${f(ex)} ${f(ey)}`;
  }
  return `${d}Z`;
}

/**
 * An irregular, smooth-edged circle (a pressed wax seal) of radius ≈ r: `n`
 * points whose radii vary by up to ±`jitter` (a fraction of r), joined by
 * curves through their midpoints. The same seed always gives the same shape.
 */
export function waxBlob(n: number, r: number, jitter: number, seed: number, cx = 50, cy = 50): string {
  const rnd = seeded(seed);
  const pts = Array.from({ length: n }, (_, i) => {
    const a = (i / n) * Math.PI * 2;
    const radius = r * (1 + (rnd() * 2 - 1) * jitter);
    return [cx + radius * Math.sin(a), cy - radius * Math.cos(a)] as const;
  });
  const mid = (i: number) => {
    const [ax, ay] = pts[i % n];
    const [bx, by] = pts[(i + 1) % n];
    return `${f((ax + bx) / 2)} ${f((ay + by) / 2)}`;
  };
  let d = `M${mid(n - 1)}`;
  for (let i = 0; i < n; i++) d += `Q${f(pts[i][0])} ${f(pts[i][1])} ${mid(i)}`;
  return `${d}Z`;
}

/** Points along a hanging garland (quadratic sag) from x1 to x2. */
export function garlandPoints(x1: number, x2: number, y: number, sag: number, count: number): Array<[number, number]> {
  const pts: Array<[number, number]> = [];
  for (let i = 0; i < count; i++) {
    const t = count === 1 ? 0.5 : i / (count - 1);
    pts.push([x1 + (x2 - x1) * t, y + sag * 4 * t * (1 - t)]);
  }
  return pts;
}

/** Deterministic pseudo-random generator (stable layouts between renders). */
export function seeded(seed: number) {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}
