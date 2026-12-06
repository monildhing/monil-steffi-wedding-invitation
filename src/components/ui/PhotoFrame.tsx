import { m, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import { useRef, useState } from 'react';
import type { ImageAsset } from '../../config/assets';
import { resolveAsset } from '../../lib/assets';
import { Mandala } from '../art/Ornaments';

type Shape = 'arch' | 'rect' | 'circle';

interface PhotoFrameProps {
  asset: ImageAsset;
  shape?: Shape;
  /** Sizing / aspect-ratio classes for the frame, e.g. "aspect-[3/4] w-full". */
  className?: string;
  /** Script initials shown on the placeholder until the photo exists. */
  initials?: string;
  /** Gentle scroll-linked drift of the photo inside its frame. */
  parallax?: boolean;
  /** Load immediately instead of lazily (only for above-the-fold images). */
  eager?: boolean;
  /** Shown under the placeholder initials while developing. */
  hint?: string;
}

const OUTER: Record<Shape, string> = {
  arch: 'rounded-t-[999px] rounded-b-[14px]',
  rect: 'rounded-[18px]',
  circle: 'rounded-full',
};
const INNER: Record<Shape, string> = {
  arch: 'rounded-t-[999px] rounded-b-[9px]',
  rect: 'rounded-[12px]',
  circle: 'rounded-full',
};

/**
 * A photograph in a thin antique-gold frame. Falls back to an elegant
 * placeholder when the file hasn't been added yet or fails to load.
 */
export function PhotoFrame({ asset, shape = 'rect', className = '', initials, parallax = false, eager = false, hint }: PhotoFrameProps) {
  const url = resolveAsset(asset.src);
  const [status, setStatus] = useState<'loading' | 'loaded' | 'error'>('loading');
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] });
  const y = useTransform(scrollYProgress, [0, 1], ['-5%', '5%']);
  const drift = parallax && !reduce && asset.fit !== 'contain';
  const showImage = url && status !== 'error';

  return (
    <figure className={`gold-frame ${OUTER[shape]} ${className}`}>
      <div ref={ref} className={`relative h-full w-full overflow-hidden ${INNER[shape]} bg-cream`}>
        {showImage ? (
          <m.img
            src={url}
            alt={asset.alt}
            loading={eager ? 'eager' : 'lazy'}
            decoding="async"
            draggable={false}
            onLoad={() => setStatus('loaded')}
            onError={() => setStatus('error')}
            style={{
              y: drift ? y : 0,
              scale: drift ? 1.1 : 1,
              objectFit: asset.fit ?? 'cover',
              objectPosition: asset.focus ?? '50% 50%',
            }}
            className={`absolute inset-0 h-full w-full transition-opacity duration-1000 ${
              status === 'loaded' ? 'opacity-100' : 'opacity-0'
            }`}
          />
        ) : (
          <Placeholder initials={initials} label={asset.alt} hint={hint ?? asset.src ?? undefined} />
        )}
      </div>
    </figure>
  );
}

function Placeholder({ initials, label, hint }: { initials?: string; label: string; hint?: string }) {
  return (
    <div role="img" aria-label={label} className="absolute inset-0 flex flex-col items-center justify-center overflow-hidden bg-gradient-to-b from-cream via-[#efe0c6] to-parchment">
      <Mandala className="absolute left-1/2 top-1/2 w-[150%] max-w-none -translate-x-1/2 -translate-y-1/2 opacity-[0.14]" />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_40%,rgba(255,250,240,.75),transparent_65%)]" />
      {initials && (
        <span aria-hidden="true" className="relative font-script text-[clamp(2.6rem,9*var(--vw),4.2rem)] leading-none text-gold/80">
          {initials}
        </span>
      )}
      {import.meta.env.DEV && hint && (
        <span className="absolute bottom-3 left-1/2 max-w-[90%] -translate-x-1/2 truncate rounded-full bg-ink/70 px-2.5 py-1 font-sans text-[10px] tracking-wide text-ivory">
          add src/assets/{hint}
        </span>
      )}
    </div>
  );
}
