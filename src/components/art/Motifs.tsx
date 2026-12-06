/**
 * Reusable decorative motifs — marigolds, toran garlands, diyas, kalash,
 * thali, gifts, bunting, lights. Each renders an SVG <g> to compose scenes.
 */
import { garlandPoints, petalRing, scallopCircle } from './geometry';

const MARIGOLD_OUTER = scallopCircle(14, 8.4, 1.15, 0, 0);
const MARIGOLD_INNER = scallopCircle(10, 5.4, 0.9, 0, 0);

/** A marigold flower head of radius ≈ r. */
export function Marigold({ cx, cy, r = 6, tone = 'orange' }: { cx: number; cy: number; r?: number; tone?: 'orange' | 'yellow' }) {
  const [outer, inner, core] =
    tone === 'orange' ? ['#E3892B', '#C96A1B', '#9C4A12'] : ['#EDB23A', '#D9952A', '#B0711C'];
  return (
    <g transform={`translate(${cx} ${cy}) scale(${r / 10})`}>
      <path d={MARIGOLD_OUTER} fill={outer} />
      <path d={MARIGOLD_INNER} fill={inner} />
      <circle r={2.6} fill={core} />
    </g>
  );
}

const Leaf = ({ x, y, a = 0, s = 1, color = '#4E7A55' }: { x: number; y: number; a?: number; s?: number; color?: string }) => (
  <path
    d="M0 0C3-4 9-5 13-3 9 1 4 2 0 0Z"
    transform={`translate(${x} ${y}) rotate(${a}) scale(${s})`}
    fill={color}
  />
);

/** A hanging strand of marigolds ending in a leaf. */
export function MarigoldStrand({ x, y, count = 5, r = 4 }: { x: number; y: number; count?: number; r?: number }) {
  return (
    <g>
      <path d={`M${x} ${y}V${y + count * r * 1.7}`} stroke="#8B6535" strokeWidth={0.6} />
      {Array.from({ length: count }, (_, i) => (
        <Marigold key={i} cx={x} cy={y + r + i * r * 1.7} r={r} tone={i % 2 ? 'yellow' : 'orange'} />
      ))}
      <Leaf x={x} y={y + count * r * 1.7 + 1} a={80} s={0.7} />
    </g>
  );
}

/** Toran — a festive marigold garland draped across the top of a scene. */
export function Toran({ x1, x2, y, sag = 16, flowers = 11, strands = true, r = 5 }: { x1: number; x2: number; y: number; sag?: number; flowers?: number; strands?: boolean; r?: number }) {
  const pts = garlandPoints(x1, x2, y, sag, flowers);
  const strandPts = strands ? garlandPoints(x1, x2, y, sag, 5) : [];
  return (
    <g>
      <path d={`M${x1} ${y}Q${(x1 + x2) / 2} ${y + sag * 2} ${x2} ${y}`} stroke="#8B6535" strokeWidth={0.7} fill="none" />
      {strandPts.map(([sx, sy], i) => (
        <MarigoldStrand key={`s${i}`} x={sx} y={sy} count={i % 2 ? 3 : 4} r={r * 0.75} />
      ))}
      {pts.map(([px, py], i) => (
        <g key={i}>
          {i < pts.length - 1 && <Leaf x={(px + pts[i + 1][0]) / 2} y={(py + pts[i + 1][1]) / 2 + 2} a={i % 2 ? 30 : 150} s={0.8} />}
          <Marigold cx={px} cy={py} r={r} tone={i % 2 ? 'yellow' : 'orange'} />
        </g>
      ))}
    </g>
  );
}

/** Clay diya with a gently flickering flame. */
export function Diya({ x, y, s = 1, body = '#8C3B2A', rim = '#D8BD91', id }: { x: number; y: number; s?: number; body?: string; rim?: string; id: string }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <defs>
        <radialGradient id={`${id}-glow`}>
          <stop offset="0" stopColor="#FFD98A" stopOpacity=".75" />
          <stop offset="1" stopColor="#FFD98A" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`${id}-flame`} x1="0" y1="1" x2="0" y2="0">
          <stop offset="0" stopColor="#E8742A" />
          <stop offset=".55" stopColor="#F5B544" />
          <stop offset="1" stopColor="#FFF1B8" />
        </linearGradient>
      </defs>
      <circle cx="0" cy="-12" r="16" fill={`url(#${id}-glow)`} />
      <path className="flame" d="M0-22C3.6-17 4.4-13 3-10.4 2-8.6.9-8 0-8-.9-8-2-8.6-3-10.4-4.4-13-3.6-17 0-22Z" fill={`url(#${id}-flame)`} />
      <path d="M-16-8C-12 2-4 5 0 5 4 5 12 2 16-8 9-5.5-9-5.5-16-8Z" fill={body} />
      <path d="M-16-8C-9-5.5 9-5.5 16-8 19-9.5 20-11 18-11.5 12-9-12-9-18-11.5-20-11-19-9.5-16-8Z" fill={rim} />
      <path d="M-9-1.5Q0 1.5 9-1.5" stroke={rim} strokeWidth={0.8} fill="none" opacity={0.8} />
    </g>
  );
}

/** Decorated kalash with coconut, mango leaves and a swastik (≈ 60 × 80 box). */
export function KalashPot({ x, y, s = 1, body = '#B07A36', band = '#641F32', accent = '#F2E7D5' }: { x: number; y: number; s?: number; body?: string; band?: string; accent?: string }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      {/* mango leaves */}
      <g fill="#4E7A55">
        <path d="M30 22C24 14 14 12 6 14 12 20 22 23 30 22Z" />
        <path d="M30 22C36 14 46 12 54 14 48 20 38 23 30 22Z" />
        <path d="M30 22C25 12 17 6 9 5 13 13 22 19 30 22Z" fill="#3F6A48" />
        <path d="M30 22C35 12 43 6 51 5 47 13 38 19 30 22Z" fill="#3F6A48" />
      </g>
      {/* coconut */}
      <ellipse cx="30" cy="13" rx="7.5" ry="9" fill="#7A4B2A" />
      <path d="M26 6.5Q30 2 34 6.5" stroke="#5E3820" strokeWidth={1.2} fill="none" />
      <path d="M30 0C31 3 31 5 30 7 29 5 29 3 30 0Z" fill="#9E2A3A" />
      {/* rim + neck */}
      <rect x="19" y="21" width="22" height="4" rx="2" fill={body} />
      <path d="M21 25H39L38 29H22Z" fill={body} />
      <path d="M21.5 27.2H38.5" stroke="#B83A2E" strokeWidth={1.4} />
      {/* body */}
      <path d="M22 29C10 33 5 44 7.5 55 10 66 20 72 30 72 40 72 50 66 52.5 55 55 44 50 33 38 29Z" fill={body} />
      <path d="M9 44Q30 50 51 44" stroke={band} strokeWidth={3.2} fill="none" />
      <path d="M9.6 60Q30 66 50.4 60" stroke={band} strokeWidth={2} fill="none" />
      <g fill={accent}>
        <circle cx="14" cy="45.6" r=".9" />
        <circle cx="22" cy="47.6" r=".9" />
        <circle cx="38" cy="47.6" r=".9" />
        <circle cx="46" cy="45.6" r=".9" />
      </g>
      {/* swastik */}
      <g stroke="#9E2A3A" strokeWidth={1.4} strokeLinecap="round" fill="none">
        <path d="M30 51V61M25 56H35M30 51H34.5M35 56V60.5M30 61H25.5M25 56V51.5" />
      </g>
      <g fill="#9E2A3A">
        <circle cx="27.2" cy="53.4" r=".75" />
        <circle cx="32.8" cy="53.4" r=".75" />
        <circle cx="27.2" cy="58.6" r=".75" />
        <circle cx="32.8" cy="58.6" r=".75" />
      </g>
      <path d="M24 72H36L38 76H22Z" fill={body} />
      <path d="M14 34Q20 31 26 31" stroke="#FFF1D0" strokeWidth={1.6} fill="none" opacity={0.35} strokeLinecap="round" />
    </g>
  );
}

/** Puja thali with diya, kumkum, rice and flowers (≈ 120 × 50 box, centred at x). */
export function Thali({ x, y, s = 1, id }: { x: number; y: number; s?: number; id: string }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <ellipse cx="0" cy="6" rx="58" ry="15" fill="#8B6535" />
      <ellipse cx="0" cy="3" rx="58" ry="15" fill="#D8BD91" />
      <ellipse cx="0" cy="3" rx="50" ry="11.6" fill="#E9D3A6" />
      <ellipse cx="0" cy="3" rx="54" ry="13.3" fill="none" stroke="#A77B42" strokeWidth={0.9} strokeDasharray="0 3.4" strokeLinecap="round" />
      {/* rice heap */}
      <path d="M-34 6C-32-2-20-3-16 6Z" fill="#FBF6EA" />
      {/* kumkum & haldi bowls */}
      <ellipse cx="18" cy="6" rx="8" ry="3.4" fill="#8B6535" />
      <ellipse cx="18" cy="4.6" rx="7" ry="2.6" fill="#B3261E" />
      <ellipse cx="32" cy="3" rx="6" ry="2.8" fill="#8B6535" />
      <ellipse cx="32" cy="2" rx="5.2" ry="2.1" fill="#E6A817" />
      {/* flowers */}
      <Marigold cx={-44} cy={2} r={4.6} />
      <Marigold cx={44} cy={6} r={4.6} tone="yellow" />
      <Marigold cx={-4} cy={9} r={3.6} tone="yellow" />
      <path d="M-24-4C-21-7-17-6-17-3-20-2-22-2-24-4Z" fill="#B5536C" />
      <path d="M8-6C11-8 14-6 13-3 11-2 9-3 8-6Z" fill="#B5536C" />
      <Diya x={2} y={-2} s={0.62} id={id} />
    </g>
  );
}

/** Gift box with ribbon and bow. */
export function GiftBox({ x, y, w, h, body, ribbon = '#D8BD91', lid }: { x: number; y: number; w: number; h: number; body: string; ribbon?: string; lid?: string }) {
  const lidH = Math.max(5, h * 0.18);
  return (
    <g>
      <rect x={x} y={y + lidH * 0.6} width={w} height={h - lidH * 0.6} rx={1.5} fill={body} />
      <rect x={x - 2} y={y} width={w + 4} height={lidH} rx={1.5} fill={lid ?? body} />
      <rect x={x - 2} y={y + lidH - 1.4} width={w + 4} height={1.4} fill="#000" opacity={0.12} />
      <rect x={x + w / 2 - 2.5} y={y} width={5} height={h} fill={ribbon} />
      <path
        d={`M${x + w / 2} ${y}C${x + w / 2 - 10} ${y - 10} ${x + w / 2 - 16} ${y - 2} ${x + w / 2} ${y}C${x + w / 2 + 16} ${y - 2} ${x + w / 2 + 10} ${y - 10} ${x + w / 2} ${y}Z`}
        fill={ribbon}
        stroke={ribbon}
        strokeWidth={1.4}
        strokeLinejoin="round"
      />
      <circle cx={x + w / 2} cy={y} r={2.2} fill={ribbon} />
    </g>
  );
}

/** A string of triangular pennants. */
export function Bunting({ x1, x2, y, sag = 10, colors, flags = 9 }: { x1: number; x2: number; y: number; sag?: number; colors: string[]; flags?: number }) {
  const pts = garlandPoints(x1, x2, y, sag, flags * 2 + 1);
  const out = [];
  for (let i = 0; i < flags; i++) {
    const [ax, ay] = pts[i * 2];
    const [, by] = pts[i * 2 + 1];
    const [cx, cy] = pts[i * 2 + 2];
    out.push(<path key={i} d={`M${ax} ${ay}L${(ax + cx) / 2} ${by + 13}L${cx} ${cy}Z`} fill={colors[i % colors.length]} />);
  }
  return (
    <g>
      <path d={`M${x1} ${y}Q${(x1 + x2) / 2} ${y + sag * 2} ${x2} ${y}`} stroke="#8B6535" strokeWidth={0.7} fill="none" />
      {out}
    </g>
  );
}

/** String lights along a sagging wire; bulbs twinkle out of phase. */
export function StringLights({ x1, x2, y, sag = 14, bulbs = 12, color = '#FFE2A0', wire = '#8B6535' }: { x1: number; x2: number; y: number; sag?: number; bulbs?: number; color?: string; wire?: string }) {
  const pts = garlandPoints(x1, x2, y, sag, bulbs);
  return (
    <g>
      <path d={`M${x1} ${y}Q${(x1 + x2) / 2} ${y + sag * 2} ${x2} ${y}`} stroke={wire} strokeWidth={0.6} fill="none" opacity={0.8} />
      {pts.map(([px, py], i) => (
        <g key={i} className="bulb" style={{ ['--delay' as string]: `${(i * 0.37) % 2.4}s`, ['--dur' as string]: `${2.2 + (i % 3) * 0.6}s` }}>
          <circle cx={px} cy={py + 3} r={4.2} fill={color} opacity={0.22} />
          <circle cx={px} cy={py + 3} r={1.7} fill={color} />
        </g>
      ))}
    </g>
  );
}

/** Ferris wheel with cabins and an A-frame stand (centre cx, cy). */
export function FerrisWheel({ cx, cy, r, rim = '#2E7D74', cabins = ['#B8336A', '#E39B2D', '#2E7D74', '#641F32'] }: { cx: number; cy: number; r: number; rim?: string; cabins?: string[] }) {
  const n = 8;
  return (
    <g>
      <path d={`M${cx} ${cy}L${cx - r * 0.62} ${cy + r * 1.28}M${cx} ${cy}L${cx + r * 0.62} ${cy + r * 1.28}`} stroke={rim} strokeWidth={2.2} strokeLinecap="round" />
      <circle cx={cx} cy={cy} r={r} fill="none" stroke={rim} strokeWidth={1.6} />
      <circle cx={cx} cy={cy} r={r * 0.82} fill="none" stroke={rim} strokeWidth={0.6} opacity={0.6} />
      {Array.from({ length: n }, (_, i) => {
        const a = (i / n) * Math.PI * 2;
        const ex = cx + r * Math.cos(a);
        const ey = cy + r * Math.sin(a);
        return (
          <g key={i}>
            <path d={`M${cx} ${cy}L${ex} ${ey}`} stroke={rim} strokeWidth={0.7} opacity={0.8} />
            <path d={`M${ex} ${ey}v4`} stroke="#8B6535" strokeWidth={0.6} />
            <rect x={ex - 4.2} y={ey + 3.6} width={8.4} height={6.4} rx={2} fill={cabins[i % cabins.length]} />
          </g>
        );
      })}
      <circle cx={cx} cy={cy} r={2.8} fill="#E39B2D" />
    </g>
  );
}

/** Carnival stall with a striped canopy (x, y = top-left of canopy). */
export function Stall({ x, y, w = 70, stripeA = '#B8336A', stripeB = '#FBF1DE' }: { x: number; y: number; w?: number; stripeA?: string; stripeB?: string }) {
  const stripes = 7;
  const sw = w / stripes;
  return (
    <g>
      <rect x={x + 4} y={y + 18} width={2.4} height={46} fill="#8B6535" />
      <rect x={x + w - 6.4} y={y + 18} width={2.4} height={46} fill="#8B6535" />
      <rect x={x + 2} y={y + 44} width={w - 4} height={20} rx={1.5} fill="#E39B2D" />
      <rect x={x + 2} y={y + 44} width={w - 4} height={4} fill="#C96A1B" />
      {Array.from({ length: stripes }, (_, i) => (
        <path
          key={i}
          d={`M${x + i * sw} ${y + 10}L${x + w / 2} ${y - 6}L${x + (i + 1) * sw} ${y + 10}V${y + 18}Q${x + (i + 0.5) * sw} ${y + 24} ${x + i * sw} ${y + 18}Z`}
          fill={i % 2 ? stripeB : stripeA}
        />
      ))}
      <circle cx={x + w / 2} cy={y - 7} r={2.2} fill="#E39B2D" />
    </g>
  );
}

/** Balloon with a curly string. */
export function Balloon({ x, y, r = 7, color }: { x: number; y: number; r?: number; color: string }) {
  return (
    <g>
      <path d={`M${x} ${y + r * 1.25}q-3 6 0 10t0 12`} stroke="#8B6535" strokeWidth={0.5} fill="none" />
      <ellipse cx={x} cy={y} rx={r} ry={r * 1.2} fill={color} />
      <path d={`M${x - 1.6} ${y + r * 1.32}h3.2l-1.6-2z`} fill={color} />
      <ellipse cx={x - r * 0.35} cy={y - r * 0.45} rx={r * 0.22} ry={r * 0.36} fill="#fff" opacity={0.35} />
    </g>
  );
}

/** A single eighth / beamed music note. */
export function MusicNote({ x, y, s = 1, color = '#E0C48F', beamed = false }: { x: number; y: number; s?: number; color?: string; beamed?: boolean }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} fill={color}>
      {beamed ? (
        <>
          <ellipse cx="3" cy="16" rx="3.3" ry="2.4" transform="rotate(-20 3 16)" />
          <ellipse cx="15" cy="13.6" rx="3.3" ry="2.4" transform="rotate(-20 15 13.6)" />
          <rect x="5.4" y="2" width="1.3" height="14" />
          <rect x="17.4" y="-0.4" width="1.3" height="14" />
          <path d="M5.4 2 18.7-.4v3.4L5.4 5.4Z" />
        </>
      ) : (
        <>
          <ellipse cx="3" cy="14" rx="3.3" ry="2.4" transform="rotate(-20 3 14)" />
          <rect x="5.4" y="0" width="1.3" height="14" />
          <path d="M6.7 0c1.6 3 6.4 4.2 5.6 9.4-1-3-3-4.4-5.6-4.8Z" />
        </>
      )}
    </g>
  );
}

/** Small rangoli / lotus mandala used to ground a scene. */
const RANGOLI_PETALS = petalRing(12, 4, 13, 4.2, 0, 0);
const RANGOLI_INNER = petalRing(8, 2, 7, 2.6, 0, 0, 22.5);
export function Rangoli({ cx, cy, s = 1, outer = '#E39B2D', inner = '#9E2A3A' }: { cx: number; cy: number; s?: number; outer?: string; inner?: string }) {
  return (
    <g transform={`translate(${cx} ${cy}) scale(${s} ${s * 0.42})`}>
      <path d={RANGOLI_PETALS} fill={outer} opacity={0.85} />
      <path d={RANGOLI_INNER} fill={inner} />
      <circle r={2} fill="#F8F1E5" />
    </g>
  );
}
