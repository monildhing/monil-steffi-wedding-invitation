/**
 * Illustrated scenes for each celebration, composed from shared motifs and
 * figures on a 320 × 240 canvas so every card has a consistent visual language.
 */
import type { ReactElement } from 'react';
import type { EventArtKey } from '../../config/wedding';
import { useSvgId } from '../../hooks/useSvgId';
import { Ganesha } from './Ganesha';
import { DancingMan, DancingWoman, Dhol, GroomOnHorse, WomanWithKalash } from './Figures';
import { petalRing, seeded } from './geometry';
import {
  Balloon,
  Bunting,
  Diya,
  FerrisWheel,
  GiftBox,
  KalashPot,
  Marigold,
  MusicNote,
  Rangoli,
  Stall,
  StringLights,
  Thali,
  Toran,
} from './Motifs';

const LABELS: Record<EventArtKey, string> = {
  vinayak: 'Illustration of Lord Ganesha with diyas, marigold garlands and a rangoli',
  kalash: 'Illustration of a decorated kalash with women carrying kalash on their heads',
  carnival: 'Illustration of a festive carnival with a ferris wheel, a stall, bunting and balloons',
  mayra: 'Illustration of the Mayra ceremony with gift boxes, folded sarees, a bandhani chunri and a jewellery box',
  tilak: 'Illustration of a tilak thali with a diya, kumkum, rice and flowers',
  sangeet: 'Illustration of a festive stage with string lights, spotlights and dancers',
  barat: 'Illustration of the groom on a decorated horse with a dancing baraati and a dhol',
};

/* ─── Shared scene pieces ────────────────────────────────────────────────── */

function ArchBackdrop({ fill = '#FFFFFF', opacity = 0.42, stroke = '#A77B42' }: { fill?: string; opacity?: number; stroke?: string }) {
  return (
    <g>
      <path d="M58 240V118C58 74 112 52 160 26 208 52 262 74 262 118V240Z" fill={fill} fillOpacity={opacity} />
      <path d="M58 240V118C58 74 112 52 160 26 208 52 262 74 262 118V240" fill="none" stroke={stroke} strokeWidth={0.8} opacity={0.55} />
      <path
        d="M66 240V120C66 80 116 60 160 36 204 60 254 80 254 120V240"
        fill="none"
        stroke={stroke}
        strokeWidth={1.1}
        opacity={0.45}
        strokeDasharray="0 3.2"
        strokeLinecap="round"
      />
    </g>
  );
}

const Ground = ({ y = 222, opacity = 0.07 }: { y?: number; opacity?: number }) => (
  <ellipse cx="160" cy={y} rx="140" ry="9" fill="#3D2B1F" opacity={opacity} />
);

const FlowerScatter = ({ seed, y = 224, count = 9 }: { seed: number; y?: number; count?: number }) => {
  const rnd = seeded(seed);
  return (
    <g>
      {Array.from({ length: count }, (_, i) => {
        const x = 24 + rnd() * 272;
        return <Marigold key={i} cx={x} cy={y + (rnd() - 0.5) * 8} r={3 + rnd() * 1.6} tone={i % 2 ? 'yellow' : 'orange'} />;
      })}
    </g>
  );
};

/* ─── Scenes ─────────────────────────────────────────────────────────────── */

function Vinayak({ id }: { id: string }) {
  return (
    <>
      <ArchBackdrop />
      <path d={petalRing(24, 46, 66, 6.4, 160, 116)} fill="none" stroke="#B36A14" strokeWidth={0.7} opacity={0.35} />
      <circle cx="160" cy="116" r="44" fill="#FFF6DF" opacity={0.6} />
      <Ganesha x={98} y={52} width={124} height={124} color="#9A5F14" wash="#E3A33B" label="Lord Ganesha" />
      <Toran x1={-12} x2={332} y={0} sag={14} flowers={14} />
      <Ground y={220} />
      <Rangoli cx={160} cy={210} s={2.4} />
      <Diya x={86} y={206} s={1.15} id={`${id}-d1`} />
      <Diya x={234} y={206} s={1.15} id={`${id}-d2`} />
      <FlowerScatter seed={7} y={226} count={8} />
    </>
  );
}

function Kalash() {
  return (
    <>
      <ArchBackdrop />
      <Toran x1={-12} x2={332} y={0} sag={14} flowers={14} />
      <Ground y={222} />
      <Rangoli cx={160} cy={212} s={2.6} />
      <KalashPot x={115} y={90} s={1.5} body="#B07A36" band="#641F32" />
      <WomanWithKalash x={20} y={104} s={1} fill="#641F32" accent="#E2C894" pot="#B07A36" />
      <WomanWithKalash x={200} y={104} s={1} flip fill="#9E2A3A" accent="#E2C894" pot="#B07A36" />
      <Marigold cx={112} cy={214} r={6} />
      <Marigold cx={208} cy={214} r={6} tone="yellow" />
      <Marigold cx={124} cy={222} r={4.6} tone="yellow" />
      <Marigold cx={196} cy={222} r={4.6} />
    </>
  );
}

function Carnival() {
  const rnd = seeded(42);
  const confetti = ['#B8336A', '#E39B2D', '#2E7D74', '#641F32', '#EDB23A'];
  return (
    <>
      <Bunting x1={-6} x2={326} y={8} sag={12} flags={12} colors={confetti} />
      {Array.from({ length: 26 }, (_, i) => (
        <rect
          key={i}
          x={rnd() * 320}
          y={36 + rnd() * 120}
          width={3}
          height={1.6}
          rx={0.6}
          fill={confetti[i % confetti.length]}
          opacity={0.75}
          transform={`rotate(${rnd() * 180})`}
          style={{ transformBox: 'fill-box', transformOrigin: 'center' }}
        />
      ))}
      <Ground y={204} opacity={0.08} />
      <FerrisWheel cx={96} cy={112} r={54} />
      <Stall x={176} y={128} w={94} />
      <Balloon x={286} y={74} r={8} color="#B8336A" />
      <Balloon x={302} y={92} r={6.5} color="#2E7D74" />
      <Balloon x={272} y={96} r={6.5} color="#E39B2D" />
      <path d="M0 206H320" stroke="#A77B42" strokeWidth={0.8} opacity={0.5} />
      <FlowerScatter seed={13} y={216} count={7} />
    </>
  );
}

function Mayra({ id }: { id: string }) {
  return (
    <>
      <defs>
        <pattern id={`${id}-bandhani`} width="6" height="6" patternUnits="userSpaceOnUse">
          <rect width="6" height="6" fill="#B3261E" />
          <circle cx="3" cy="3" r="0.9" fill="#F8E9C8" />
          <circle cx="0" cy="0" r="0.6" fill="#F8E9C8" />
          <circle cx="6" cy="6" r="0.6" fill="#F8E9C8" />
        </pattern>
      </defs>
      <ArchBackdrop />
      <Toran x1={-12} x2={332} y={0} sag={14} flowers={14} />
      <Ground y={206} />
      {/* gifts */}
      <GiftBox x={62} y={150} w={60} h={52} body="#641F32" ribbon="#E2C894" />
      <GiftBox x={71} y={112} w={42} h={38} body="#2F5A45" ribbon="#E39B2D" />
      <GiftBox x={80} y={84} w={24} h={28} body="#D8BD91" ribbon="#641F32" />
      {/* brass tray with a stack of folded sarees and a draped bandhani chunri */}
      <ellipse cx="222" cy="203" rx="64" ry="10" fill="#8B6535" />
      <ellipse cx="222" cy="200" rx="64" ry="10" fill="#D8BD91" />
      <ellipse cx="222" cy="200" rx="56" ry="7" fill="none" stroke="#A77B42" strokeWidth={0.9} strokeDasharray="0 3" strokeLinecap="round" />
      {[
        { y: 182, body: '#2F5A45', border: '#E2C894' },
        { y: 166, body: '#E39B2D', border: '#9E2A3A' },
        { y: 150, body: '#B8336A', border: '#E2C894' },
        { y: 134, body: '#641F32', border: '#E2C894' },
      ].map(({ y, body, border }, i) => (
        <g key={y}>
          <rect x={180 + (i % 2) * 3} y={y} width={84} height={16} rx={4} fill={body} />
          <rect x={180 + (i % 2) * 3} y={y + 11} width={84} height={3} fill={border} />
          <path d={`M${186 + (i % 2) * 3} ${y + 4}H${258 + (i % 2) * 3}`} stroke="#FFFFFF" strokeOpacity={0.18} strokeWidth={1.2} />
          <path d={`M${250 + (i % 2) * 3} ${y}V${y + 16}`} stroke="#000" strokeOpacity={0.12} strokeWidth={1} />
        </g>
      ))}
      {/* chunri draped over the stack */}
      <path d="M190 132H214L218 186 210 194 202 188 194 194 188 186Z" fill={`url(#${id}-bandhani)`} />
      <path d="M188 186 194 194 202 188 210 194 218 186" stroke="#E2C894" strokeWidth={1.6} fill="none" strokeLinejoin="round" />
      <path d="M190 132H214" stroke="#E2C894" strokeWidth={1.6} />
      {/* jewellery box on top */}
      <rect x="228" y="120" width="26" height="14" rx="2" fill="#9E2A3A" />
      <path d="M226 120 230 110H252L256 120Z" fill="#B8336A" />
      <path d="M232 127Q241 133 250 127" stroke="#E2C894" strokeWidth={1.4} fill="none" />
      <circle cx="241" cy="130.5" r="1.6" fill="#E2C894" />
      <Marigold cx={176} cy={198} r={5} />
      <Marigold cx={270} cy={198} r={5} tone="yellow" />
      <Rangoli cx={160} cy={214} s={2} outer="#2F5A45" inner="#E39B2D" />
      <FlowerScatter seed={21} y={224} count={6} />
    </>
  );
}

function Tilak({ id }: { id: string }) {
  return (
    <>
      <ArchBackdrop />
      <Toran x1={-12} x2={332} y={0} sag={14} flowers={14} />
      <path d={petalRing(20, 34, 58, 7, 160, 118)} fill="#A3402E" opacity={0.1} />
      <path d={petalRing(20, 34, 58, 7, 160, 118)} fill="none" stroke="#A3402E" strokeWidth={0.6} opacity={0.4} />
      <circle cx="160" cy="118" r="30" fill="none" stroke="#A77B42" strokeWidth={0.8} opacity={0.6} />
      {/* tilak mark */}
      <path d="M150 96L153 126Q160 134 167 126L170 96" fill="none" stroke="#A3402E" strokeWidth={3} strokeLinecap="round" />
      <path d="M160 108C163.5 113 163.5 117 160 120 156.5 117 156.5 113 160 108Z" fill="#B3261E" />
      <g fill="#FBF6EA">
        <ellipse cx="160" cy="125" rx="1.4" ry="0.8" />
        <ellipse cx="156.5" cy="123" rx="1.2" ry="0.7" />
        <ellipse cx="163.5" cy="123" rx="1.2" ry="0.7" />
      </g>
      <Ground y={214} />
      <Rangoli cx={160} cy={208} s={3} outer="#E39B2D" inner="#A3402E" />
      <Thali x={160} y={176} s={1.4} id={`${id}-thali`} />
      <Diya x={58} y={212} s={1.15} id={`${id}-d1`} />
      <Diya x={262} y={212} s={1.15} id={`${id}-d2`} />
      <FlowerScatter seed={5} y={228} count={6} />
    </>
  );
}

function Sangeet({ id }: { id: string }) {
  return (
    <>
      <defs>
        <linearGradient id={`${id}-sky`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#2A1420" />
          <stop offset="1" stopColor="#1B2A24" />
        </linearGradient>
        <linearGradient id={`${id}-beam`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#FFE9B8" stopOpacity=".42" />
          <stop offset="1" stopColor="#FFE9B8" stopOpacity="0" />
        </linearGradient>
        <radialGradient id={`${id}-floor`} cx=".5" cy=".5" r=".5">
          <stop offset="0" stopColor="#E0C48F" stopOpacity=".5" />
          <stop offset="1" stopColor="#E0C48F" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="320" height="240" fill={`url(#${id}-sky)`} />
      <path d="M30 0 96 0 190 240 112 240Z" fill={`url(#${id}-beam)`} />
      <path d="M290 0 224 0 130 240 208 240Z" fill={`url(#${id}-beam)`} />
      {/* cusped stage arch */}
      <path
        d="M44 240V112Q44 92 58 84 64 70 80 66 88 52 104 50 114 36 130 36 140 24 160 20 180 24 190 36 206 36 216 50 232 52 248 66 256 70 262 84 276 92 276 112V240"
        fill="none"
        stroke="#E0C48F"
        strokeWidth={1.4}
        opacity={0.85}
      />
      <path
        d="M54 240V114Q54 98 66 92 72 79 86 76 94 63 108 61 118 48 132 48 142 36 160 33 178 36 188 48 202 48 212 61 226 63 234 76 248 79 254 92 266 98 266 114V240"
        fill="none"
        stroke="#E0C48F"
        strokeWidth={0.6}
        opacity={0.5}
      />
      {/* curtains */}
      <path d="M0 0H70Q58 60 64 120 66 170 46 240H0Z" fill="#641F32" />
      <path d="M320 0H250Q262 60 256 120 254 170 274 240H320Z" fill="#641F32" />
      <path d="M70 0Q58 60 64 120 66 170 46 240" stroke="#E0C48F" strokeWidth={1.6} fill="none" />
      <path d="M250 0Q262 60 256 120 254 170 274 240" stroke="#E0C48F" strokeWidth={1.6} fill="none" />
      <path d="M22 0Q30 90 18 240M44 0Q48 100 34 240" stroke="#4A1626" strokeWidth={1.4} fill="none" opacity={0.7} />
      <path d="M298 0Q290 90 302 240M276 0Q272 100 286 240" stroke="#4A1626" strokeWidth={1.4} fill="none" opacity={0.7} />
      <StringLights x1={0} x2={320} y={4} sag={18} bulbs={15} />
      <StringLights x1={20} x2={300} y={16} sag={22} bulbs={13} color="#FFD27A" />
      <ellipse cx="160" cy="212" rx="120" ry="20" fill={`url(#${id}-floor)`} />
      <path d="M40 218Q160 236 280 218" stroke="#E0C48F" strokeWidth={1} fill="none" opacity={0.7} />
      <DancingWoman x={86} y={98} s={1.02} fill="#F2E2BF" accent="#C9A56C" />
      <DancingMan x={146} y={94} s={1.04} fill="#F2E2BF" accent="#C9A56C" />
      <MusicNote x={72} y={74} s={1} />
      <MusicNote x={238} y={62} s={1.1} beamed />
      <MusicNote x={252} y={128} s={0.8} />
      <MusicNote x={58} y={140} s={0.8} beamed />
    </>
  );
}

function Barat() {
  return (
    <>
      <ArchBackdrop />
      <Bunting x1={-6} x2={326} y={6} sag={10} flags={12} colors={['#641F32', '#E39B2D', '#A77B42', '#9E2A3A']} />
      <Toran x1={30} x2={290} y={22} sag={8} flowers={11} strands={false} r={4.4} />
      <Ground y={222} opacity={0.09} />
      <path d="M0 226H320" stroke="#A77B42" strokeWidth={0.8} opacity={0.5} />
      <path d="M10 232H40M60 232H90M110 232H140M160 232H190M210 232H240M260 232H290" stroke="#A77B42" strokeWidth={1.2} opacity={0.4} />
      <GroomOnHorse x={74} y={78} s={0.98} />
      <DancingMan x={-6} y={104} s={0.98} fill="#641F32" accent="#E39B2D" />
      <Dhol x={32} y={150} s={0.62} body="#A3402E" />
      <FlowerScatter seed={33} y={230} count={7} />
    </>
  );
}

const SCENES: Record<EventArtKey, (props: { id: string }) => ReactElement> = {
  vinayak: Vinayak,
  kalash: Kalash,
  carnival: Carnival,
  mayra: Mayra,
  tilak: Tilak,
  sangeet: Sangeet,
  barat: Barat,
};

export function EventArt({ art, className }: { art: EventArtKey; className?: string }) {
  const id = useSvgId(art);
  const Scene = SCENES[art];
  return (
    <svg viewBox="0 0 320 240" className={className} role="img" aria-label={LABELS[art]} preserveAspectRatio="xMidYMid slice">
      <Scene id={id} />
    </svg>
  );
}
