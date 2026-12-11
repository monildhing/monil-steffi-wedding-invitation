/**
 * Decoration for the Ganesh blessing: a cusped Mughal arch framing the page,
 * brass temple bells, and a faint temple among trees on the horizon.
 */
import { useSvgId } from '../../hooks/useSvgId';
import { scallopCircle } from './geometry';

const GOLD = '#B8955A';
const f = (n: number) => +n.toFixed(2);

/* ─── Cusped arch ────────────────────────────────────────────────────────── */

type Pt = readonly [number, number];

/** The arch's left half, from the shoulder up to the apex (viewBox 0 -10 400 160). */
const SPINE: readonly Pt[] = [
  [0.6, 140],
  [0.6, 72],
  [132, 32],
  [200, 4],
];
const LOBES = 7;

const bezier = (t: number): Pt => {
  const u = 1 - t;
  const [a, b, c, d] = SPINE;
  return [
    u * u * u * a[0] + 3 * u * u * t * b[0] + 3 * u * t * t * c[0] + t * t * t * d[0],
    u * u * u * a[1] + 3 * u * u * t * b[1] + 3 * u * t * t * c[1] + t * t * t * d[1],
  ];
};

/** Lobe end points, evenly spaced along the spine, each with its outward normal. */
const LOBE_POINTS = (() => {
  const samples = Array.from({ length: 201 }, (_, i) => bezier(i / 200));
  const lengths = [0];
  for (let i = 1; i < samples.length; i++) {
    lengths.push(lengths[i - 1] + Math.hypot(samples[i][0] - samples[i - 1][0], samples[i][1] - samples[i - 1][1]));
  }
  const total = lengths[lengths.length - 1];
  return Array.from({ length: LOBES + 1 }, (_, k) => {
    const i = Math.max(1, Math.min(199, lengths.findIndex((l) => l >= (k / LOBES) * total)));
    const [px, py] = samples[i - 1];
    const [nx, ny] = samples[i + 1];
    const len = Math.hypot(nx - px, ny - py);
    // outward (up and to the left) is the direction of travel turned anticlockwise
    return { p: k === 0 ? SPINE[0] : k === LOBES ? SPINE[3] : samples[i], n: [(ny - py) / len, -(nx - px) / len] as Pt };
  });
})();

/**
 * One line of the arch as `[control, end]` quadratic pairs, offset from the
 * spine by `offset` (positive outwards); each lobe bulges outwards.
 */
function lobes(offset: number): Array<[Pt, Pt]> {
  // (the apex stays on the centre line, so the two halves meet)
  const pts = LOBE_POINTS.map(({ p, n }, k) => [k === LOBES ? 200 : p[0] + n[0] * offset, p[1] + n[1] * offset] as Pt);
  const out: Array<[Pt, Pt]> = [];
  for (let k = 0; k < LOBES; k++) {
    const [ax, ay] = pts[k];
    const [bx, by] = pts[k + 1];
    const len = Math.hypot(bx - ax, by - ay);
    const depth = len * 0.36;
    out.push([[f((ax + bx) / 2 + ((by - ay) / len) * depth), f((ay + by) / 2 - ((bx - ax) / len) * depth)], [f(bx), f(by)]]);
  }
  return out;
}

/** The full arch (left half, then the right half mirrored), as a path that starts with `start`. */
function archPath(offset: number, start: string, end: string) {
  const left = lobes(offset);
  const first = LOBE_POINTS[0];
  const p0: Pt = [f(first.p[0] + first.n[0] * offset), f(first.p[1] + first.n[1] * offset)];
  const mirror = ([x, y]: Pt): Pt => [f(400 - x), y];
  const right: Array<[Pt, Pt]> = [];
  for (let k = LOBES - 1; k >= 0; k--) right.push([mirror(left[k][0]), mirror(k === 0 ? p0 : left[k - 1][1])]);
  const q = (segs: Array<[Pt, Pt]>) => segs.map(([[cx, cy], [x, y]]) => `Q${cx} ${cy} ${x} ${y}`).join('');
  return `${start}${p0[0]} ${p0[1]}${q(left)}${q(right)}${end}`;
}

const ARCH_OUTER = archPath(0, 'M0.6 150L', 'L399.4 150');
const ARCH_INNER = archPath(-4.5, 'M', '');
/** Everything above and outside the arch, for a faint tint. */
const SPANDREL = `${ARCH_OUTER}L430 150V-40H-30V150Z`;

/**
 * The top of the page frame: a cusped arch in a double gold line, its
 * shoulders meeting the frame's sides, crowned with a lotus bud. Spans the
 * width of the frame; the sides and foot are drawn by the parent.
 */
export function ArchTop({ className }: { className?: string }) {
  const id = useSvgId('arch');
  return (
    <svg viewBox="0 -10 400 160" className={`overflow-visible ${className ?? ''}`} aria-hidden="true">
      <defs>
        <linearGradient id={`${id}-tint`} gradientUnits="userSpaceOnUse" x1="0" y1="-10" x2="0" y2="150">
          <stop offset="0" stopColor="#E6D3AE" stopOpacity=".6" />
          <stop offset="1" stopColor="#E6D3AE" stopOpacity=".12" />
        </linearGradient>
      </defs>
      <path d={SPANDREL} fill={`url(#${id}-tint)`} />
      <g fill="none" stroke={GOLD} strokeLinecap="round" strokeLinejoin="round">
        <path d={ARCH_OUTER} strokeWidth={1.4} />
        <path d={ARCH_INNER} strokeWidth={0.7} opacity={0.8} />
      </g>
      <g fill={GOLD}>
        <path d="M200 -9C203.2-5.4 203.4-2 200 1.6 196.6-2 196.8-5.4 200-9Z" />
        <path d="M198.8 2C195 1.6 192.4-.6 191.4-3.6 194.8-3 197.2-1.2 198.8 2ZM201.2 2C205 1.6 207.6-.6 208.6-3.6 205.2-3 202.8-1.2 201.2 2Z" />
        <circle cx="5.1" cy="140" r="1.3" />
        <circle cx="394.9" cy="140" r="1.3" />
      </g>
    </svg>
  );
}

/* ─── Temple bells ───────────────────────────────────────────────────────── */

const bellBody = (cx: number, y: number) =>
  `M${cx - 4.5} ${y}C${cx - 7.5} ${y + 2} ${cx - 8.6} ${y + 8} ${cx - 9} ${y + 14}C${cx - 9.3} ${y + 18} ${cx - 11} ${y + 20.6} ${cx - 12.5} ${y + 22}` +
  `H${cx + 12.5}C${cx + 11} ${y + 20.6} ${cx + 9.3} ${y + 18} ${cx + 9} ${y + 14}C${cx + 8.6} ${y + 8} ${cx + 7.5} ${y + 2} ${cx + 4.5} ${y}Z`;

/** A brass bell hanging from the top edge on a chain `drop` long; it swings from the top. */
function Bell({ cx, drop, delay, id }: { cx: number; drop: number; delay: number; id: string }) {
  const y = drop;
  return (
    <g className="bell-sway" style={{ transformOrigin: `${cx}px 0px`, animationDelay: `${delay}s` }}>
      <path d={`M${cx} 0V${y}`} stroke={GOLD} strokeWidth={1.1} strokeDasharray="2.4 1.2" />
      <circle cx={cx} cy={y + 2.5} r={2.3} fill="none" stroke={GOLD} strokeWidth={1} />
      <path d={`M${cx - 2.6} ${y + 4.8}h5.2v3.6h-5.2Z`} fill={`url(#${id}-brass)`} />
      <path d={bellBody(cx, y + 8)} fill={`url(#${id}-brass)`} />
      <g fill="none" stroke="#7E5A2B" strokeWidth={0.6} opacity={0.7}>
        <path d={`M${cx - 7.4} ${y + 15}Q${cx} ${y + 17.2} ${cx + 7.4} ${y + 15}`} />
        <path d={`M${cx - 9} ${y + 23.4}Q${cx} ${y + 25.8} ${cx + 9} ${y + 23.4}`} />
      </g>
      <ellipse cx={cx} cy={y + 30} rx={12.5} ry={2} fill="#8A6330" />
      <path d={`M${cx} ${y + 30}V${y + 33}`} stroke="#8A6330" strokeWidth={1} />
      <circle cx={cx} cy={y + 34.6} r={2.3} fill={`url(#${id}-brass)`} />
    </g>
  );
}

/**
 * Two brass temple bells for the top-left corner, the outer one hanging
 * lower; mirror with `-scale-x-100` for the top-right. They swing gently
 * (off for reduced motion).
 */
export function TempleBells({ className }: { className?: string }) {
  const id = useSvgId('bells');
  return (
    <svg viewBox="0 0 64 154" className={`overflow-visible ${className ?? ''}`} aria-hidden="true">
      <defs>
        <linearGradient id={`${id}-brass`} x1="0" x2="1">
          <stop offset="0" stopColor="#8E6733" />
          <stop offset=".45" stopColor="#F0D79A" />
          <stop offset="1" stopColor="#9E7336" />
        </linearGradient>
      </defs>
      <Bell cx={16} drop={112} delay={0} id={id} />
      <Bell cx={46} drop={70} delay={-1.4} id={id} />
    </svg>
  );
}

/* ─── Temple on the horizon ──────────────────────────────────────────────── */

/** A curvilinear shikhara (temple spire) with its amalaka and kalash. */
const shikhara = (cx: number, w: number, base: number, h: number) => {
  const top = base - h;
  const a = w * 0.2;
  const b = Math.max(1.6, w * 0.06);
  return (
    `M${cx - w / 2} ${base}C${cx - w / 2} ${base - h * 0.55} ${cx - w * 0.3} ${top + h * 0.12} ${cx - w * 0.13} ${top}` +
    `H${cx + w * 0.13}C${cx + w * 0.3} ${top + h * 0.12} ${cx + w / 2} ${base - h * 0.55} ${cx + w / 2} ${base}Z` +
    `M${cx - a} ${top}a${a} ${b} 0 1 0 ${2 * a} 0a${a} ${b} 0 1 0 ${-2 * a} 0Z` +
    `M${cx} ${top - b - 6}c2.2 1.6 2.6 3.8 0 6-2.6-2.2-2.2-4.4 0-6Z` +
    `M${cx - 0.4} ${top - b - 6}v-5h.8v5Z`
  );
};

/** The spire's inner ribs: the same outline, narrower. */
const ribs = (cx: number, w: number, base: number, h: number) => {
  const top = base - h;
  return (
    `M${cx - w * 0.25} ${base}C${cx - w * 0.25} ${base - h * 0.55} ${cx - w * 0.16} ${top + h * 0.12} ${cx - w * 0.07} ${top + 1}` +
    `M${cx + w * 0.25} ${base}C${cx + w * 0.25} ${base - h * 0.55} ${cx + w * 0.16} ${top + h * 0.12} ${cx + w * 0.07} ${top + 1}` +
    `M${cx} ${base}V${top + 1}`
  );
};

/** A pointed arch opening. */
const arch = (cx: number, w: number, spring: number, base: number) =>
  `M${cx - w / 2} ${base}V${spring}C${cx - w / 2} ${spring - w * 0.42} ${cx - w * 0.14} ${spring - w * 0.6} ${cx} ${spring - w * 0.8}C${cx + w * 0.14} ${spring - w * 0.6} ${cx + w / 2} ${spring - w * 0.42} ${cx + w / 2} ${spring}V${base}Z`;

const SPIRES: Array<readonly [number, number, number, number]> = [
  [112, 26, 128, 30],
  [152, 40, 114, 46],
  [200, 76, 106, 86],
  [248, 40, 114, 46],
  [288, 26, 128, 30],
];

const TREES = [
  [16, 122, 14],
  [30, 104, 15],
  [52, 96, 13],
  [44, 120, 15],
  [70, 114, 11],
  [62, 136, 13],
  [22, 142, 13],
].flatMap(([x, y, r]) => [scallopCircle(11, r, r * 0.07, x, y), scallopCircle(11, r, r * 0.07, 400 - x, y)]);

/** A faint sepia Hindu temple with spires, among trees. */
export function TempleSkyline({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 400 170" className={className} aria-hidden="true" preserveAspectRatio="xMidYMax meet">
      <g fill="none" stroke="#B8996D" strokeWidth={1.2} strokeLinecap="round">
        <path d="M30 166V118M52 166V108M66 166V124M370 166V118M348 166V108M334 166V124" />
      </g>
      <g fill="#E0CDA6" stroke="#C6AA7C" strokeWidth={0.5}>
        {TREES.map((d, i) => (
          <path key={i} d={d} />
        ))}
      </g>

      <g fill="#E2CC9E" stroke="#B8996D" strokeWidth={0.6} strokeLinejoin="round">
        {SPIRES.map(([cx, w, base, h]) => (
          <path key={cx} d={shikhara(cx, w, base, h)} />
        ))}
        {/* halls, wings and the porch with its own small spire */}
        <path d="M128 152V106H272V152Z" />
        <path d="M124 108V103H276V108Z" />
        <path d="M96 152V128H128V152ZM272 152V128H304V152Z" />
        <path d="M93 130V126H131V130ZM269 130V126H307V130Z" />
        <path d={shikhara(200, 46, 124, 22)} />
        <path d="M176 152V122H224V152Z" />
        <path d="M173 124V120H227V124Z" />
        {/* plinth, steps and ground */}
        <path d="M86 158V152H314V158Z" />
        <path d="M76 164V158H324V164Z" />
        <path d="M0 170V164H400V170Z" />
      </g>
      <g fill="none" stroke="#B8996D" strokeWidth={0.5} opacity={0.8}>
        {SPIRES.map(([cx, w, base, h]) => (
          <path key={cx} d={ribs(cx, w, base, h)} />
        ))}
        <path d="M130 112H270" strokeDasharray="1.4 2" />
      </g>
      <g fill="#CFB283" stroke="#B8996D" strokeWidth={0.6}>
        <path d={arch(200, 18, 140, 152)} />
        {[142, 158, 242, 258].map((x) => (
          <path key={x} d={arch(x, 10, 140, 152)} />
        ))}
        {[106, 118, 282, 294].map((x) => (
          <path key={x} d={arch(x, 8, 143, 152)} />
        ))}
        {[142, 158, 242, 258].map((x) => (
          <path key={`w${x}`} d={arch(x, 7, 122, 128)} />
        ))}
      </g>
    </svg>
  );
}
