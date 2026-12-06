import { useState } from 'react';
import { caricatures } from '../../config/assets';
import type { CaricatureSlot } from '../../config/wedding';
import { resolveAsset } from '../../lib/assets';
import { CoupleStanding, DancingMan, DancingWoman, Groom } from '../art/Figures';
import { petalRing } from '../art/geometry';

interface CaricatureProps {
  slot: CaricatureSlot;
  className?: string;
  /**
   * "medallion": circular gold-ringed badge (used on event cards).
   * "figure": the artwork on its own, e.g. beside a photograph.
   */
  variant?: 'medallion' | 'figure';
}

const MEDALLION_RING = petalRing(24, 47, 52, 2.4, 60, 60);

/**
 * Bride & groom caricature for a named slot. Shows the configured image when
 * it exists (config/assets.ts → caricatures), otherwise a consistent
 * silhouette placeholder in the same pose family.
 */
export function Caricature({ slot, className = '', variant = 'medallion' }: CaricatureProps) {
  const asset = caricatures[slot];
  const url = resolveAsset(asset.src);
  const [failed, setFailed] = useState(false);
  const hasImage = url && !failed;

  if (variant === 'figure') {
    return hasImage ? (
      <img src={url} alt={asset.alt} loading="lazy" decoding="async" onError={() => setFailed(true)} className={`object-contain ${className}`} />
    ) : (
      <svg viewBox="0 0 140 120" className={className} role="img" aria-label={asset.alt}>
        <PlaceholderFigures slot={slot} />
      </svg>
    );
  }

  return (
    <div className={`relative aspect-square rounded-full ${className}`}>
      <div className="absolute inset-0 rounded-full border border-gold/60 bg-ivory shadow-[0_14px_30px_-16px_rgba(61,43,31,.55)]" />
      {hasImage ? (
        <img
          src={url}
          alt={asset.alt}
          loading="lazy"
          decoding="async"
          onError={() => setFailed(true)}
          className="absolute inset-[7%] h-[86%] w-[86%] rounded-full bg-cream object-contain"
        />
      ) : (
        <svg viewBox="0 0 120 120" className="absolute inset-0 h-full w-full" role="img" aria-label={asset.alt}>
          <defs>
            <clipPath id={`car-${slot}`}>
              <circle cx="60" cy="60" r="44" />
            </clipPath>
          </defs>
          <circle cx="60" cy="60" r="44" fill="#F2E7D5" />
          <g clipPath={`url(#car-${slot})`}>
            <svg x="10" y="22" width="100" height="86" viewBox="0 0 140 120">
              <PlaceholderFigures slot={slot} />
            </svg>
          </g>
          <circle cx="60" cy="60" r="44" fill="none" stroke="#A77B42" strokeWidth=".8" />
          <path d={MEDALLION_RING} fill="none" stroke="#A77B42" strokeWidth=".6" opacity=".8" />
        </svg>
      )}
      {import.meta.env.DEV && !hasImage && (
        <span className="absolute -bottom-2 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-ink/75 px-2 py-0.5 font-sans text-[9px] tracking-wide text-ivory">
          caricature: {slot}
        </span>
      )}
    </div>
  );
}

function PlaceholderFigures({ slot }: { slot: CaricatureSlot }) {
  if (slot === 'sangeet') {
    return (
      <>
        <DancingWoman x={-4} y={4} s={0.95} fill="#641F32" accent="#C9A56C" />
        <DancingMan x={46} y={2} s={0.98} fill="#263A32" accent="#C9A56C" />
      </>
    );
  }
  if (slot === 'barat') {
    return <Groom x={20} y={2} s={1} fill="#263A32" accent="#C9A56C" />;
  }
  return <CoupleStanding y={2} s={1} groomFill="#263A32" brideFill="#641F32" accent="#C9A56C" />;
}
