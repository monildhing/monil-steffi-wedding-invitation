/**
 * Artwork for the ornate celebration card (EventSection → OrnateEventCard):
 * the palace pillars and cusped arch that frame the scene, the marigold
 * garland across the top, and the scenes drawn for this card: Lord Ganesha
 * between brass diyas (vinayak), a decorated kalash (kalash), wrapped gifts
 * on a brass tray (mayra) and a tilak thali (tilak). Celebrations shown with
 * a photograph or video frame it in the scene instead (FramedSceneDecor).
 *
 * Every piece shares one 360 × 300 canvas, so the card can stack them and
 * place its HTML overlays (sequence medallion, caricature, photo frames) by
 * percentage.
 */
import type { ReactElement } from 'react';
import type { EventArtKey } from '../../config/wedding';
import { useSvgId } from '../../hooks/useSvgId';
import { Ganesha } from './Ganesha';
import { petalRing } from './geometry';
import { Diya, KalashPot, Marigold, MarigoldStrand, Thali } from './Motifs';

export const SCENE_WIDTH = 360;
export const SCENE_HEIGHT = 300;
const VIEW_BOX = `0 0 ${SCENE_WIDTH} ${SCENE_HEIGHT}`;

const GOLD = '#B8955A';
const SEPIA = '#B8996D';

type Pt = readonly [number, number];
const r2 = (n: number) => Math.round(n * 100) / 100;
const mirror = ([x, y]: Pt): Pt => [SCENE_WIDTH - x, y];

/* ─── Arch geometry ──────────────────────────────────────────────────────── */

const cubicAt = ([a, b, c, d]: readonly Pt[], t: number): Pt => {
  const u = 1 - t;
  return [
    u * u * u * a[0] + 3 * u * u * t * b[0] + 3 * u * t * t * c[0] + t * t * t * d[0],
    u * u * u * a[1] + 3 * u * u * t * b[1] + 3 * u * t * t * c[1] + t * t * t * d[1],
  ];
};

/** `n + 1` points spaced evenly (by length) along a cubic Bézier. */
function spaced(curve: readonly Pt[], n: number): Pt[] {
  const samples = Array.from({ length: 241 }, (_, i) => cubicAt(curve, i / 240));
  const lengths = [0];
  for (let i = 1; i < samples.length; i++) {
    lengths.push(lengths[i - 1] + Math.hypot(samples[i][0] - samples[i - 1][0], samples[i][1] - samples[i - 1][1]));
  }
  const total = lengths[lengths.length - 1];
  return Array.from({ length: n + 1 }, (_, k) => samples[Math.max(0, lengths.findIndex((l) => l >= (k / n) * total - 1e-9))]);
}

/** A cubic as a path command, from its first point. */
const cubicPath = ([a, b, c, d]: readonly Pt[]) => `M${a}C${b} ${c} ${d}`;
const reversed = ([a, b, c, d]: readonly Pt[]): Pt[] => [d, c, b, a];

/** The arch's left half, from the springing on the pillar up to the apex. */
const ARCH_OUTER: Pt[] = [
  [45, 112],
  [45, 80],
  [122, 70],
  [180, 44],
];
const ARCH_INNER: Pt[] = [
  [51, 113],
  [51, 90],
  [126, 80],
  [180, 57],
];
const ARCH_DOTS: Pt[] = [
  [38, 110],
  [38, 72],
  [118, 60],
  [180, 34],
];

/**
 * The inner line, as a run of lobes (each bulging outwards, with cusps
 * pointing into the opening), from the left springing over to the right.
 */
const ARCH_LOBES = (() => {
  const left = spaced(ARCH_INNER, 9);
  const pts = [...left, ...left.slice(0, -1).reverse().map(mirror)];
  let d = `M${pts[0].map(r2)}`;
  for (let k = 0; k < pts.length - 1; k++) {
    const [ax, ay] = pts[k];
    const [bx, by] = pts[k + 1];
    const len = Math.hypot(bx - ax, by - ay);
    const depth = len * 0.24;
    // outward is the direction of travel turned anticlockwise
    d += `Q${r2((ax + bx) / 2 + ((by - ay) / len) * depth)} ${r2((ay + by) / 2 - ((bx - ax) / len) * depth)} ${r2(bx)} ${r2(by)}`;
  }
  return d;
})();

const half = (curve: Pt[]) => `${cubicPath(curve)}C${reversed(curve.map(mirror)).slice(1).join(' ')}`;
const ARCH_OUTER_PATH = half(ARCH_OUTER);
const ARCH_DOTS_PATH = half(ARCH_DOTS);

/* ─── Pillars ────────────────────────────────────────────────────────────── */

/** A carved palace pillar, centred on x, from its impost (y 112) to its pedestal (y 292). */
function Pillar({ x }: { x: number }) {
  const flutes = [-4, 0, 4].map((dx) => `M${x + dx} 134V196M${x + dx} 205V270`).join('');
  return (
    <g>
      <g fill="#EEE1C4" stroke={SEPIA} strokeWidth={0.6} strokeLinejoin="round">
        {/* finial bracket above the impost */}
        <path d={`M${x - 11} 112C${x - 11} 106 ${x - 6} 103 ${x} 101 ${x + 6} 103 ${x + 11} 106 ${x + 11} 112Z`} />
        {/* impost, bell capital and necking */}
        <path d={`M${x - 16} 112h32v6h-32Z`} />
        <path d={`M${x - 14} 118C${x - 14} 124 ${x - 10} 126 ${x - 8} 128H${x + 8}C${x + 10} 126 ${x + 14} 124 ${x + 14} 118Z`} />
        <path d={`M${x - 9} 128h18v3h-18Z`} />
        {/* shaft with a beaded band at its middle */}
        <path d={`M${x - 8} 131V272H${x + 8}V131Z`} />
        <path d={`M${x - 10} 197h20v7h-20Z`} />
        {/* base: torus, plinth and pedestal */}
        <path d={`M${x - 10} 272H${x + 10}Q${x + 13} 272 ${x + 13} 276H${x - 13}Q${x - 13} 272 ${x - 10} 272Z`} />
        <path d={`M${x - 14} 276h28v4h-28Z`} />
        <path d={`M${x - 16} 280h32v12h-32Z`} />
      </g>
      <g fill="none" stroke={SEPIA} strokeWidth={0.45} opacity={0.8}>
        <path d={flutes} />
        <path d={`M${x - 12} 286h24`} />
      </g>
      <g fill={SEPIA}>
        {[-6, -2, 2, 6].map((dx) => (
          <circle key={dx} cx={x + dx} cy={200.5} r={1} />
        ))}
        <circle cx={x} cy={107} r={1.3} />
      </g>
    </g>
  );
}

/* ─── Frame ──────────────────────────────────────────────────────────────── */

/**
 * The scene's frame: a cusped arch carried on two palace pillars, with a
 * gold rule and scrolls along the foot.
 */
export function CardFrame({ className }: { className?: string }) {
  const id = useSvgId('frame');
  return (
    <svg viewBox={VIEW_BOX} className={className} aria-hidden="true">
      <defs>
        <linearGradient id={`${id}-rule`} gradientUnits="userSpaceOnUse" x1="50" y1="0" x2="310" y2="0">
          <stop offset="0" stopColor={GOLD} stopOpacity=".5" />
          <stop offset=".18" stopColor={GOLD} />
          <stop offset=".82" stopColor={GOLD} />
          <stop offset="1" stopColor={GOLD} stopOpacity=".5" />
        </linearGradient>
      </defs>

      <g opacity={0.72}>
        <Pillar x={29} />
        <Pillar x={SCENE_WIDTH - 29} />
      </g>

      <g fill="none" stroke={GOLD} strokeLinecap="round" strokeLinejoin="round">
        <path d={ARCH_OUTER_PATH} strokeWidth={1.1} />
        <path d={ARCH_LOBES} strokeWidth={0.7} opacity={0.75} />
        <path d={ARCH_DOTS_PATH} strokeWidth={1.3} strokeDasharray="0 3.4" opacity={0.55} />
      </g>

      {/* the foot: a double gold rule ending in scrolls beside the pedestals */}
      <g fill="none" stroke={`url(#${id}-rule)`} strokeLinecap="round">
        <path d="M60 289H300" strokeWidth={0.95} />
        <path d="M74 292.6H286" strokeWidth={0.5} />
      </g>
      <g fill="none" stroke={GOLD} strokeWidth={0.85} strokeLinecap="round">
        <path d="M60 289C53 289 49.5 286 50.5 282.6 51.4 279.6 55.6 279.8 56 282.6 56.3 284.6 54.2 285.4 53.2 284.2" />
        <path d="M300 289C307 289 310.5 286 309.5 282.6 308.6 279.6 304.4 279.8 304 282.6 303.7 284.6 305.8 285.4 306.8 284.2" />
      </g>
      <g fill={GOLD}>
        <path d="M66 289 68.4 286.6 70.8 289 68.4 291.4Z" />
        <path d="M294 289 291.6 286.6 289.2 289 291.6 291.4Z" />
      </g>
    </svg>
  );
}

/* ─── Marigold garland ───────────────────────────────────────────────────── */

const LEAF = 'M0 0C3-4 9-5 13-3 9 1 4 2 0 0Z';

interface SwagProps {
  from: Pt;
  to: Pt;
  /** How far the middle hangs below the ends. */
  sag: number;
  flowers: number;
  /** Hanging strands: [position along the swag (0 – 1), number of flowers]. */
  strands: Array<readonly [number, number]>;
}

/** One swag of a marigold garland, with strands hanging from it. */
function Swag({ from, to, sag, flowers, strands }: SwagProps) {
  const c: Pt = [(from[0] + to[0]) / 2, (from[1] + to[1]) / 2 + sag * 2];
  const at = (t: number): Pt => {
    const u = 1 - t;
    return [r2(u * u * from[0] + 2 * u * t * c[0] + t * t * to[0]), r2(u * u * from[1] + 2 * u * t * c[1] + t * t * to[1])];
  };
  const heads = Array.from({ length: flowers }, (_, i) => at(i / (flowers - 1)));
  return (
    <g>
      <path d={`M${from}Q${c} ${to}`} stroke="#8B6535" strokeWidth={0.7} fill="none" />
      {strands.map(([t, count]) => {
        const [x, y] = at(t);
        return <MarigoldStrand key={t} x={x} y={y} count={count} r={3.6} />;
      })}
      {heads.slice(0, -1).map(([x, y], i) => {
        const [nx, ny] = heads[i + 1];
        return <path key={i} d={LEAF} transform={`translate(${r2((x + nx) / 2)} ${r2((y + ny) / 2 + (i % 2 ? -3 : 3))}) rotate(${i % 2 ? -150 : 30}) scale(.85)`} fill="#4E7A55" />;
      })}
      {heads.map(([x, y], i) => (
        <Marigold key={i} cx={x} cy={y} r={5.1} tone={i % 2 ? 'yellow' : 'orange'} />
      ))}
    </g>
  );
}

const LEFT_SWAG: SwagProps = {
  from: [6, 20],
  to: [152, 30],
  sag: 26,
  flowers: 19,
  strands: [
    [0.1, 9],
    [0.42, 5],
    [0.72, 3],
  ],
};
const RIGHT_SWAG: SwagProps = {
  from: mirror(LEFT_SWAG.to),
  to: mirror(LEFT_SWAG.from),
  sag: LEFT_SWAG.sag,
  flowers: LEFT_SWAG.flowers,
  strands: LEFT_SWAG.strands.map(([t, n]) => [1 - t, n] as const),
};

/** Two swags of marigolds, meeting behind the medallion at the top of the card. */
export function CardGarland({ className }: { className?: string }) {
  return (
    <svg viewBox={VIEW_BOX} className={className} aria-hidden="true">
      <Swag {...LEFT_SWAG} />
      <Swag {...RIGHT_SWAG} />
    </svg>
  );
}

/* ─── Shared scene pieces ────────────────────────────────────────────────── */

/** A rose petal lying flat, base at the origin. */
const ROSE_PETAL = 'M0 0C1.8-3.2 6-4 8.4-1.6 9.6-.2 8.6 2.4 6 3.2 3.6 4 1.2 2.6 0 0Z';
const PETAL_COLOURS = ['#C8325A', '#E0708E', '#B5244A'];

/** Scattered rose petals: [x, y, rotation, scale]. */
function Petals({ at }: { at: Array<readonly [number, number, number, number]> }) {
  return (
    <g>
      {at.map(([x, y, a, s], i) => (
        <path key={i} d={ROSE_PETAL} transform={`translate(${x} ${y}) rotate(${a}) scale(${s})`} fill={PETAL_COLOURS[i % PETAL_COLOURS.length]} opacity={0.9} />
      ))}
    </g>
  );
}

const ROSE_OUTER = petalRing(8, 1.5, 9, 4.4, 0, 0);
const ROSE_INNER = petalRing(6, 1, 6, 3, 0, 0, 30);

/** A rose seen from a little above. */
function Rose({ x, y, s = 1, outer = '#B3203B', inner = '#D63F5C' }: { x: number; y: number; s?: number; outer?: string; inner?: string }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s} ${s * 0.78})`}>
      <path d={ROSE_OUTER} fill={outer} />
      <path d={ROSE_INNER} fill={inner} />
      <circle r={2} fill="#7A0F27" />
    </g>
  );
}

/** A white frangipani (champa) flower. */
function Frangipani({ x, y, s = 1, id }: { x: number; y: number; s?: number; id: string }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s} ${s * 0.8})`}>
      {[0, 72, 144, 216, 288].map((r) => (
        <path
          key={r}
          d="M0 0C-1.5-3-5.8-6.4-3.6-10.4-1.6-13.6 3.6-11 2.4-5.4 1.8-2.8.9-1.2 0 0Z"
          transform={`rotate(${r})`}
          fill={`url(#${id}-champa)`}
          stroke="#D8C79E"
          strokeWidth={0.35}
        />
      ))}
      <circle r={1.6} fill="#E9B23C" />
    </g>
  );
}

/* ─── Altar pieces: halo, brass tray, diyas ──────────────────────────────── */

/** Gradients for the altar pieces of one scene (each sized to the shape it fills). */
function AltarDefs({ id }: { id: string }) {
  return (
    <defs>
      <radialGradient id={`${id}-aura`}>
        <stop offset="0" stopColor="#FFF4D6" stopOpacity=".95" />
        <stop offset=".75" stopColor="#FFF4D6" stopOpacity=".5" />
        <stop offset="1" stopColor="#FFF4D6" stopOpacity="0" />
      </radialGradient>
      <linearGradient id={`${id}-brass`} x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#E0AE5C" />
        <stop offset=".55" stopColor="#B4702E" />
        <stop offset="1" stopColor="#8A4E1E" />
      </linearGradient>
      <radialGradient id={`${id}-tray`} cx=".45" cy=".4" r=".7">
        <stop offset="0" stopColor="#F8E6B4" />
        <stop offset=".6" stopColor="#E5C27C" />
        <stop offset="1" stopColor="#C99A4E" />
      </radialGradient>
    </defs>
  );
}

/** A soft glow ringed by gold-edged petals (pointed rays, or wider lotus petals), outer radius r. */
function Halo({ id, cx, cy, r, petals = 40, width = 3.8 }: { id: string; cx: number; cy: number; r: number; petals?: number; width?: number }) {
  return (
    <g>
      <circle cx={cx} cy={cy} r={r + 6} fill={`url(#${id}-aura)`} />
      <path d={petalRing(petals, r - 24, r, width, cx, cy)} fill="#FFF9EC" fillOpacity={0.55} stroke="#C9A56C" strokeWidth={0.6} strokeLinejoin="round" />
      <circle cx={cx} cy={cy} r={r - 23.5} fill="none" stroke="#C9A56C" strokeWidth={0.7} />
    </g>
  );
}

/** A round brass tray seen from a little above, centred on (cx, cy). */
function BrassTray({ id, cx, cy, rx, ry }: { id: string; cx: number; cy: number; rx: number; ry: number }) {
  return (
    <g>
      <ellipse cx={cx} cy={cy + 10} rx={rx} ry={ry * 0.75} fill="#5C3A16" opacity={0.2} />
      <ellipse cx={cx} cy={cy + 4.5} rx={rx} ry={ry} fill="#9A6B2C" />
      <ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill={`url(#${id}-tray)`} />
      <ellipse cx={cx} cy={cy} rx={rx - 4} ry={ry - 1.4} fill="none" stroke="#FFF4D2" strokeWidth={1} strokeDasharray="0 3.2" strokeLinecap="round" opacity={0.9} />
      <ellipse cx={cx} cy={cy} rx={rx - 12} ry={ry - 3.6} fill="none" stroke="#A77B42" strokeWidth={0.8} />
    </g>
  );
}

/** Two lit brass diyas, mirrored about the centre line. */
function DiyaPair({ id, x, y, s }: { id: string; x: number; y: number; s: number }) {
  return (
    <>
      <Diya x={x} y={y} s={s} body={`url(#${id}-brass)`} rim="#EDCD86" id={`${id}-d1`} />
      <Diya x={SCENE_WIDTH - x} y={y} s={s} body={`url(#${id}-brass)`} rim="#EDCD86" id={`${id}-d2`} />
    </>
  );
}

/** Marigold heads lying loose: [x, y, radius]. */
function LooseMarigolds({ at }: { at: Array<readonly [number, number, number]> }) {
  return (
    <g>
      {at.map(([x, y, r], i) => (
        <Marigold key={i} cx={x} cy={y} r={r} tone={i % 2 ? 'yellow' : 'orange'} />
      ))}
    </g>
  );
}

/* ─── Scene: Lord Ganesha between brass diyas ────────────────────────────── */

/** A bed of flowers before the deity: leaves, a ring of marigolds and roses in the middle. */
function FlowerBed({ cx, cy }: { cx: number; cy: number }) {
  const ring = Array.from({ length: 12 }, (_, i) => {
    const a = (i / 12) * Math.PI * 2;
    return { x: r2(cx + Math.cos(a) * 34), y: r2(cy + Math.sin(a) * 7), back: Math.sin(a) < 0, i };
  });
  const head = ({ x, y, i }: (typeof ring)[number]) => <Marigold key={i} cx={x} cy={y} r={6} tone={i % 2 ? 'yellow' : 'orange'} />;
  return (
    <g>
      <ellipse cx={cx} cy={cy + 7} rx={60} ry={6.5} fill="#5C3A16" opacity={0.16} />
      {[-6, 186, 16, 164].map((a, i) => (
        <path key={a} d={LEAF} transform={`translate(${cx} ${cy}) rotate(${a}) scale(3.7 2.2)`} fill={i < 2 ? '#3F6B48' : '#4E7A55'} />
      ))}
      {ring.filter((f) => f.back).map(head)}
      <Rose x={cx - 15} y={cy - 1} s={0.95} outer="#C94A6A" inner="#E9839B" />
      <Rose x={cx + 15} y={cy - 1} s={0.95} outer="#C94A6A" inner="#E9839B" />
      <Rose x={cx} y={cy - 3} s={1.35} />
      {ring.filter((f) => !f.back).map(head)}
    </g>
  );
}

function GaneshaScene({ id }: { id: string }) {
  return (
    <>
      <AltarDefs id={id} />
      <Halo id={id} cx={180} cy={158} r={100} />
      <Ganesha embossed halo x={100} y={78} width={160} height={160} label="Lord Ganesha" />

      <ellipse cx="180" cy="272" rx="132" ry="9" fill="#5C3A16" opacity={0.1} />
      <FlowerBed cx={180} cy={264} />
      <DiyaPair id={id} x={86} y={263} s={1.6} />
      <Petals
        at={[
          [64, 206, 30, 1],
          [296, 194, -24, 0.9],
          [120, 282, 70, 0.85],
          [236, 282, 12, 0.9],
          [300, 248, 48, 0.8],
          [58, 152, -40, 0.75],
          [304, 132, 150, 0.7],
        ]}
      />
    </>
  );
}

/* ─── Scene: a decorated kalash on a brass plate ─────────────────────────── */

/** KalashPot is drawn on a 60 × 76 box; this one stands on the plate at (180, 270). */
const KALASH_SCALE = 1.85;

function KalashScene({ id }: { id: string }) {
  return (
    <>
      <AltarDefs id={id} />
      <Halo id={id} cx={180} cy={168} r={96} petals={24} width={8} />
      <ellipse cx="180" cy="280" rx="130" ry="8" fill="#5C3A16" opacity={0.1} />
      <BrassTray id={id} cx={180} cy={268} rx={76} ry={11} />
      <KalashPot x={180 - 30 * KALASH_SCALE} y={270 - 76 * KALASH_SCALE} s={KALASH_SCALE} body={`url(#${id}-brass)`} band="#7A1E34" accent="#F6E7C6" />
      <LooseMarigolds
        at={[
          [118, 270, 6],
          [130, 276, 5.4],
          [242, 270, 6],
          [230, 276, 5.4],
          [108, 279, 4.6],
          [252, 279, 4.6],
        ]}
      />
      <DiyaPair id={id} x={78} y={266} s={1.45} />
      <Petals
        at={[
          [60, 200, 30, 0.95],
          [298, 190, -24, 0.9],
          [150, 286, 70, 0.8],
          [204, 286, 12, 0.85],
          [304, 246, 48, 0.8],
          [56, 150, -40, 0.75],
          [306, 130, 150, 0.7],
        ]}
      />
    </>
  );
}

/* ─── Scene: the tilak thali ─────────────────────────────────────────────── */

const TILAK_RING = petalRing(20, 26, 46, 6.5, 180, 136);

function TilakScene({ id }: { id: string }) {
  return (
    <>
      <AltarDefs id={id} />
      <Halo id={id} cx={180} cy={136} r={72} petals={32} width={4.4} />
      {/* a sindoor lotus with the tilak at its heart */}
      <path d={TILAK_RING} fill="#A3402E" opacity={0.1} />
      <path d={TILAK_RING} fill="none" stroke="#A3402E" strokeWidth={0.6} opacity={0.45} />
      <circle cx="180" cy="136" r="25" fill="#FFFBF2" stroke="#B8955A" strokeWidth={0.9} />
      <g transform="translate(180 137) scale(1.3) translate(-160 -115)">
        <path d="M150 96L153 126Q160 134 167 126L170 96" fill="none" stroke="#A3402E" strokeWidth={3} strokeLinecap="round" />
        <path d="M160 108C163.5 113 163.5 117 160 120 156.5 117 156.5 113 160 108Z" fill="#B3261E" />
        <g fill="#FBF6EA">
          <ellipse cx="160" cy="125" rx="1.4" ry="0.8" />
          <ellipse cx="156.5" cy="123" rx="1.2" ry="0.7" />
          <ellipse cx="163.5" cy="123" rx="1.2" ry="0.7" />
        </g>
      </g>

      <ellipse cx="180" cy="280" rx="132" ry="8" fill="#5C3A16" opacity={0.12} />
      <Thali x={180} y={248} s={1.45} id={`${id}-thali`} />
      <DiyaPair id={id} x={70} y={268} s={1.25} />
      <Petals
        at={[
          [64, 204, 30, 0.95],
          [296, 196, -24, 0.9],
          [112, 286, 70, 0.8],
          [246, 287, 12, 0.85],
          [92, 150, -40, 0.75],
          [270, 152, 150, 0.7],
          [150, 214, 20, 0.7],
        ]}
      />
    </>
  );
}

/* ─── Scene: gifts on a brass tray ───────────────────────────────────────── */

interface GiftTone {
  front: string;
  top: string;
  /** A fill (usually a pattern) laid over the box and lid. */
  pattern?: string;
  ribbon: string;
  ribbonShade: string;
  bow: string;
  bowShade: string;
}

/**
 * A wrapped gift seen from the front and a little above: the box, a lid
 * whose top narrows away from the viewer, a ribbon tied round both ways and
 * a bow on top. x, y: the back left of the lid's top; w × h: the box.
 */
function Gift({ x, y, w, h, d, tone, bow = 1 }: { x: number; y: number; w: number; h: number; d: number; tone: GiftTone; bow?: number }) {
  const lid = Math.max(8, h * 0.17);
  const lx = x - 3;
  const lw = w + 6;
  const front = y + d;
  const bottom = y + h;
  const cx = x + w / 2;
  const rw = Math.max(6, w * 0.12);
  const k = d * 0.85;
  const knot = y + d * 0.5;
  const top = `M${lx} ${front}L${lx + k} ${y}H${lx + lw - k}L${lx + lw} ${front}Z`;
  return (
    <g>
      <ellipse cx={cx} cy={bottom} rx={w * 0.56} ry={3.6} fill="#5C3A16" opacity={0.28} />
      {/* box and lid */}
      <rect x={x} y={front + lid} width={w} height={bottom - front - lid} fill={tone.front} />
      <path d={top} fill={tone.top} />
      <rect x={lx} y={front} width={lw} height={lid} rx={1} fill={tone.front} />
      {tone.pattern && (
        <g fill={tone.pattern}>
          <rect x={x} y={front + lid} width={w} height={bottom - front - lid} />
          <path d={top} opacity={0.7} />
          <rect x={lx} y={front} width={lw} height={lid} rx={1} />
        </g>
      )}
      <rect x={x} y={front + lid} width={w} height={3} fill="#2A0A0E" opacity={0.22} />
      <path d={`M${lx + 0.5} ${front + 0.4}H${lx + lw - 0.5}`} stroke="#FFFFFF" strokeOpacity={0.4} strokeWidth={0.8} />
      {/* ribbon: down the front, back across the top, and side to side across the top */}
      <rect x={cx - rw / 2} y={front} width={rw} height={bottom - front} fill={tone.ribbon} />
      <path d={`M${cx - rw / 2} ${front}L${cx - rw * 0.38} ${y}H${cx + rw * 0.38}L${cx + rw / 2} ${front}Z`} fill={tone.ribbon} />
      <path d={`M${lx + k * 0.5} ${knot - rw * 0.2}H${lx + lw - k * 0.5}L${lx + lw - k * 0.45} ${knot + rw * 0.25}H${lx + k * 0.45}Z`} fill={tone.ribbon} />
      <path d={`M${cx + rw / 2 - 0.8} ${front + lid}V${bottom}`} stroke={tone.ribbonShade} strokeWidth={1.1} opacity={0.6} />
      {/* bow */}
      <g transform={`translate(${cx} ${knot}) scale(${bow})`}>
        <path d="M-1 1L-9 17-5.5 15.6-3.2 19.4 1.5 2Z" fill={tone.bowShade} />
        <path d="M1 1 8 16.5 4.6 15.4 2.6 19-1.5 2Z" fill={tone.bow} />
        <path d="M0 0C-5-9-17-14-21-8-24-3-17 3 0 0Z" fill={tone.bow} />
        <path d="M0 0C5-9 17-14 21-8 24-3 17 3 0 0Z" fill={tone.bow} />
        <path d="M0 0C-6-5-13-8-16-6-15-3-10 0 0 0Z" fill={tone.bowShade} opacity={0.7} />
        <path d="M0 0C6-5 13-8 16-6 15-3 10 0 0 0Z" fill={tone.bowShade} opacity={0.7} />
        <ellipse cx="0" cy="-0.5" rx="3.6" ry="3" fill={tone.bow} stroke={tone.bowShade} strokeWidth={0.6} />
      </g>
    </g>
  );
}

function GiftScene({ id }: { id: string }) {
  const url = (name: string) => `url(#${id}-${name})`;
  const gold: Pick<GiftTone, 'ribbon' | 'ribbonShade' | 'bow' | 'bowShade'> = {
    ribbon: url('satin'),
    ribbonShade: '#9C7330',
    bow: url('bow'),
    bowShade: '#A87A2E',
  };
  return (
    <>
      <defs>
        {/* gold damask printed on the red and green paper */}
        <pattern id={`${id}-damask`} width="12" height="12" patternUnits="userSpaceOnUse">
          <g fill="#F1CF82" opacity=".62">
            <path d="M6 1.6C7.4 3.4 7.4 4.8 6 6 4.6 4.8 4.6 3.4 6 1.6ZM6 10.4C7.4 8.6 7.4 7.2 6 6 4.6 7.2 4.6 8.6 6 10.4ZM1.6 6C3.4 4.6 4.8 4.6 6 6 4.8 7.4 3.4 7.4 1.6 6ZM10.4 6C8.6 4.6 7.2 4.6 6 6 7.2 7.4 8.6 7.4 10.4 6Z" />
            <circle cx="0" cy="0" r=".9" />
            <circle cx="12" cy="0" r=".9" />
            <circle cx="0" cy="12" r=".9" />
            <circle cx="12" cy="12" r=".9" />
          </g>
        </pattern>
        <pattern id={`${id}-dots`} width="8" height="8" patternUnits="userSpaceOnUse">
          <circle cx="2" cy="2" r=".9" fill="#FFFFFF" opacity=".45" />
          <circle cx="6" cy="6" r=".9" fill="#FFFFFF" opacity=".45" />
        </pattern>
        <linearGradient id={`${id}-red`} x1="0" x2="1">
          <stop offset="0" stopColor="#C93440" />
          <stop offset=".55" stopColor="#A3212C" />
          <stop offset="1" stopColor="#7E1620" />
        </linearGradient>
        <linearGradient id={`${id}-red-top`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#C23A44" />
          <stop offset="1" stopColor="#DC5860" />
        </linearGradient>
        <linearGradient id={`${id}-green`} x1="0" x2="1">
          <stop offset="0" stopColor="#2F7D4A" />
          <stop offset=".55" stopColor="#21603A" />
          <stop offset="1" stopColor="#174528" />
        </linearGradient>
        <linearGradient id={`${id}-green-top`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#357F4C" />
          <stop offset="1" stopColor="#4C9C64" />
        </linearGradient>
        <linearGradient id={`${id}-pink`} x1="0" x2="1">
          <stop offset="0" stopColor="#F6C2C3" />
          <stop offset=".55" stopColor="#EAA0A6" />
          <stop offset="1" stopColor="#D47F89" />
        </linearGradient>
        <linearGradient id={`${id}-pink-top`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#F1B6B9" />
          <stop offset="1" stopColor="#FAD7D6" />
        </linearGradient>
        <linearGradient id={`${id}-satin`} x1="0" x2="1">
          <stop offset="0" stopColor="#C99A48" />
          <stop offset=".45" stopColor="#F5DC98" />
          <stop offset=".75" stopColor="#D6AB5C" />
          <stop offset="1" stopColor="#B88A3E" />
        </linearGradient>
        <linearGradient id={`${id}-bow`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#F7E2A6" />
          <stop offset="1" stopColor="#CF9F4C" />
        </linearGradient>
        <linearGradient id={`${id}-rose-satin`} x1="0" x2="1">
          <stop offset="0" stopColor="#B33A52" />
          <stop offset=".45" stopColor="#E77A8E" />
          <stop offset="1" stopColor="#A93049" />
        </linearGradient>
        <radialGradient id={`${id}-champa`} gradientUnits="userSpaceOnUse" cx="0" cy="0" r="12">
          <stop offset="0" stopColor="#F2C94C" />
          <stop offset=".35" stopColor="#FFF4D6" />
          <stop offset="1" stopColor="#FFFFFF" />
        </radialGradient>
      </defs>

      <AltarDefs id={id} />
      <BrassTray id={id} cx={164} cy={262} rx={112} ry={16} />

      <Gift
        x={196}
        y={186}
        w={66}
        h={64}
        d={9}
        tone={{ front: url('pink'), top: url('pink-top'), pattern: url('dots'), ribbon: url('rose-satin'), ribbonShade: '#8E2A40', bow: '#D6566F', bowShade: '#9E2F47' }}
        bow={0.9}
      />
      <Gift x={84} y={160} w={92} h={100} d={13} tone={{ front: url('red'), top: url('red-top'), pattern: url('damask'), ...gold }} bow={1.3} />
      <Gift x={148} y={212} w={80} h={54} d={10} tone={{ front: url('green'), top: url('green-top'), pattern: url('damask'), ...gold }} bow={0.95} />

      <Frangipani x={120} y={272} s={1.15} id={id} />
      <Frangipani x={238} y={270} s={0.8} id={id} />
      <Petals
        at={[
          [70, 262, 20, 0.85],
          [100, 276, -30, 0.7],
          [196, 277, 60, 0.75],
          [62, 204, -20, 0.9],
          [300, 130, 40, 0.8],
          [56, 146, 120, 0.7],
          [262, 282, -10, 0.75],
        ]}
      />
    </>
  );
}

/* ─── Scenes ─────────────────────────────────────────────────────────────── */

const SCENES: Partial<Record<EventArtKey, { label: string; Scene: (props: { id: string }) => ReactElement }>> = {
  vinayak: {
    label: 'Illustration of Lord Ganesha in a lotus halo between two lit brass diyas, with a bed of marigolds and roses',
    Scene: GaneshaScene,
  },
  kalash: {
    label: 'Illustration of a decorated kalash with mango leaves and a coconut on a brass plate, between two lit brass diyas',
    Scene: KalashScene,
  },
  mayra: {
    label: 'Illustration of gifts wrapped in red, green and pink paper with gold ribbons on a brass tray, among rose petals',
    Scene: GiftScene,
  },
  tilak: {
    label: 'Illustration of a tilak in a lotus halo above a puja thali with a diya, kumkum, rice and flowers, between two lit brass diyas',
    Scene: TilakScene,
  },
};

/** Whether the ornate card has a scene drawn for this artwork. */
export const hasOrnateScene = (art: EventArtKey) => Boolean(SCENES[art]);

/** The ornate card's illustration for a celebration (nothing if none is drawn for it). */
export function OrnateScene({ art, className }: { art: EventArtKey; className?: string }) {
  const id = useSvgId(`ornate-${art}`);
  const scene = SCENES[art];
  if (!scene) return null;
  const { label, Scene } = scene;
  return (
    <svg viewBox={VIEW_BOX} className={className} role="img" aria-label={label}>
      <Scene id={id} />
    </svg>
  );
}

/** Rose petals and marigolds around a photograph or video framed in the scene. */
export function FramedSceneDecor({ className }: { className?: string }) {
  return (
    <svg viewBox={VIEW_BOX} className={className} aria-hidden="true">
      <LooseMarigolds
        at={[
          [62, 282, 5.4],
          [72, 287, 4.4],
          [298, 282, 5.4],
          [288, 287, 4.4],
        ]}
      />
      <Petals
        at={[
          [56, 214, 30, 0.95],
          [302, 200, -24, 0.9],
          [108, 288, 70, 0.8],
          [244, 289, 12, 0.85],
          [58, 140, -40, 0.75],
          [304, 124, 150, 0.7],
        ]}
      />
    </svg>
  );
}
