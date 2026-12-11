import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { music as tracks } from '../config/assets';
import { activeSide } from '../config/side';
import { resolveAsset } from '../lib/assets';

interface MusicState {
  /** A playable audio file is configured. */
  available: boolean;
  playing: boolean;
  muted: boolean;
  /** Start playback — call from a user gesture (the "open invitation" tap). */
  start: () => void;
  togglePlay: () => void;
  toggleMute: () => void;
}

const MusicContext = createContext<MusicState>({
  available: false,
  playing: false,
  muted: false,
  start: () => {},
  togglePlay: () => {},
  toggleMute: () => {},
});

const MUTE_KEY = 'ms-wedding-music-muted';

/** This invitation's song. */
export const music = tracks[activeSide.id];

const readMuted = () => {
  try {
    return sessionStorage.getItem(MUTE_KEY) === '1';
  } catch {
    return false;
  }
};

/**
 * Owns the single background-music <audio> element. Playback only starts after
 * the guest interacts (browsers block autoplay); the mute choice is remembered
 * for the browser session; music pauses while the tab is hidden.
 */
export function MusicProvider({ children }: { children: ReactNode }) {
  const src = useMemo(() => resolveAsset(music.src), []);
  const audioRef = useRef<HTMLAudioElement>(null);
  const [available, setAvailable] = useState(Boolean(src));
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(readMuted);
  const mutedRef = useRef(muted);
  const resumeOnVisible = useRef(false);
  const fadeFrame = useRef(0);

  useEffect(() => {
    if (!src && import.meta.env.DEV) {
      console.info(`[music] No audio file at src/assets/${music.src} — the music control stays hidden until you add one.`);
    }
  }, [src]);

  const fadeIn = useCallback((audio: HTMLAudioElement) => {
    cancelAnimationFrame(fadeFrame.current);
    const target = music.volume;
    const startTime = performance.now();
    audio.volume = 0;
    const step = (now: number) => {
      const t = Math.min(1, (now - startTime) / 2500);
      audio.volume = target * t;
      if (t < 1) fadeFrame.current = requestAnimationFrame(step);
    };
    fadeFrame.current = requestAnimationFrame(step);
  }, []);

  const play = useCallback(() => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.muted = mutedRef.current;
    const attempt = audio.play();
    fadeIn(audio);
    attempt?.catch(() => setPlaying(false));
  }, [fadeIn]);

  const start = useCallback(() => {
    if (audioRef.current?.paused) play();
  }, [play]);

  const togglePlay = useCallback(() => {
    const audio = audioRef.current;
    if (!audio) return;
    if (audio.paused) play();
    else audio.pause();
  }, [play]);

  const toggleMute = useCallback(() => {
    const next = !mutedRef.current;
    mutedRef.current = next;
    setMuted(next);
    if (audioRef.current) audioRef.current.muted = next;
    try {
      sessionStorage.setItem(MUTE_KEY, next ? '1' : '0');
    } catch {
      /* storage unavailable */
    }
  }, []);

  // Pause while the page is hidden (e.g. guest switches back to WhatsApp).
  useEffect(() => {
    const onVisibility = () => {
      const audio = audioRef.current;
      if (!audio) return;
      if (document.hidden && !audio.paused) {
        resumeOnVisible.current = true;
        audio.pause();
      } else if (!document.hidden && resumeOnVisible.current) {
        resumeOnVisible.current = false;
        audio.play().catch(() => {});
      }
    };
    document.addEventListener('visibilitychange', onVisibility);
    return () => document.removeEventListener('visibilitychange', onVisibility);
  }, []);

  useEffect(() => () => cancelAnimationFrame(fadeFrame.current), []);

  const value = useMemo(
    () => ({ available, playing, muted, start, togglePlay, toggleMute }),
    [available, playing, muted, start, togglePlay, toggleMute],
  );

  return (
    <MusicContext.Provider value={value}>
      {children}
      {src && (
        <audio
          ref={audioRef}
          src={src}
          loop
          preload="none"
          playsInline
          onPlay={() => setPlaying(true)}
          onPause={() => setPlaying(false)}
          onError={() => {
            setPlaying(false);
            setAvailable(false);
          }}
        />
      )}
    </MusicContext.Provider>
  );
}

export const useMusic = () => useContext(MusicContext);
