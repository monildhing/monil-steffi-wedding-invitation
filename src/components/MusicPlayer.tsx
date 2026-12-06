import { AnimatePresence, m } from 'framer-motion';
import { Pause, Play, Volume2, VolumeX } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { music } from '../config/assets';
import { useMusic } from '../context/MusicContext';

/**
 * Floating music control: play/pause (with animated equaliser bars) and
 * mute/unmute. Hidden entirely until a licensed audio file is added.
 */
export function MusicPlayer() {
  const { available, playing, muted, togglePlay, toggleMute } = useMusic();
  const [showTitle, setShowTitle] = useState(false);
  const shownOnce = useRef(false);

  // Briefly show "Now playing" the first time music starts.
  useEffect(() => {
    if (!playing || shownOnce.current) return;
    shownOnce.current = true;
    setShowTitle(true);
    const timer = setTimeout(() => setShowTitle(false), 4200);
    return () => clearTimeout(timer);
  }, [playing]);

  if (!available) return null;

  const active = playing && !muted;

  return (
    <m.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, delay: 0.6 }}
      className="fixed z-40 flex items-center gap-2"
      // Sits 1rem inside the right edge of the phone-width column.
      style={{ bottom: 'max(1rem, env(safe-area-inset-bottom))', right: 'max(1rem, calc((100% - var(--app-width)) / 2 + 1rem))' }}
    >
      <AnimatePresence>
        {showTitle && (
          <m.p
            initial={{ opacity: 0, x: 10 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 10 }}
            className="hidden rounded-full border border-champagne/60 bg-ivory/90 px-4 py-2 text-xs text-brown shadow-sm backdrop-blur min-[380px]:block"
            aria-live="polite"
          >
            Now playing · <span className="font-display text-sm text-maroon italic">{music.title}</span>
          </m.p>
        )}
      </AnimatePresence>

      <div className="flex items-center gap-1 rounded-full border border-gold/45 bg-ivory/90 p-1 shadow-[0_12px_30px_-14px_rgba(61,43,31,.55)] backdrop-blur-md">
        <button
          type="button"
          onClick={togglePlay}
          aria-label={playing ? `Pause music (${music.title})` : `Play music (${music.title})`}
          aria-pressed={playing}
          className="group relative flex size-11 items-center justify-center rounded-full bg-maroon text-ivory transition hover:bg-maroon-deep"
        >
          {playing ? (
            <>
              <span className="flex h-4 items-end gap-[3px] group-hover:hidden group-focus-visible:hidden" aria-hidden="true">
                {[0, 0.25, 0.5, 0.15].map((delay, i) => (
                  <span
                    key={i}
                    className="music-bar block h-full w-[3px] rounded-full bg-champagne"
                    style={{ animationDelay: `${delay}s`, animationPlayState: active ? 'running' : 'paused' }}
                  />
                ))}
              </span>
              <Pause className="hidden size-4 group-hover:block group-focus-visible:block" aria-hidden="true" />
            </>
          ) : (
            <Play className="ml-0.5 size-4" aria-hidden="true" />
          )}
        </button>
        <button
          type="button"
          onClick={toggleMute}
          aria-label={muted ? 'Unmute music' : 'Mute music'}
          aria-pressed={muted}
          className="flex size-11 items-center justify-center rounded-full text-gold-deep transition hover:bg-cream"
        >
          {muted ? <VolumeX className="size-[18px]" aria-hidden="true" /> : <Volume2 className="size-[18px]" aria-hidden="true" />}
        </button>
      </div>
    </m.div>
  );
}
