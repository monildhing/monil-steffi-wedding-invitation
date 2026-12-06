import type { ReactNode } from 'react';
import { Divider } from '../art/Ornaments';
import { Reveal } from './Reveal';

interface SectionHeadingProps {
  eyebrow: string;
  title: ReactNode;
  children?: ReactNode;
  /** Light text for dark sections. */
  light?: boolean;
  id?: string;
  className?: string;
}

/** Eyebrow label, display heading and lotus divider — the shared section header. */
export function SectionHeading({ eyebrow, title, children, light = false, id, className = '' }: SectionHeadingProps) {
  return (
    <header className={`mx-auto max-w-2xl text-center ${className}`}>
      <Reveal>
        <p className={`eyebrow ${light ? '!text-champagne' : ''}`}>{eyebrow}</p>
      </Reveal>
      <Reveal delay={0.08}>
        <h2 id={id} className={`heading-display mt-4 ${light ? '!text-ivory' : ''}`}>
          {title}
        </h2>
      </Reveal>
      <Reveal delay={0.16}>
        <Divider className="mx-auto mt-5 h-6 w-44 sm:w-52" color={light ? '#D8BD91' : '#A77B42'} />
      </Reveal>
      {children && (
        <Reveal delay={0.24}>
          <p
            className={`mx-auto mt-5 max-w-xl font-display text-[1.2rem] leading-relaxed italic sm:text-[1.35rem] ${
              light ? 'text-cream/90' : 'text-brown'
            }`}
          >
            {children}
          </p>
        </Reveal>
      )}
    </header>
  );
}
