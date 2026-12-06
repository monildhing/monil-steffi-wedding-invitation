import { AnimatePresence, m, useReducedMotion } from 'framer-motion';
import { Play } from 'lucide-react';
import { useEffect, useRef, useState, type ReactNode } from 'react';

interface EventVideoProps {
  src: string;
  poster: string | null;
  /** Describes the video for screen readers. */
  label: string;
  /** Called when the file can't be played, so the card can show its artwork instead. */
  onError: () => void;
  /** Shown behind the video until its first frame is ready (the event artwork). */
  children?: ReactNode;
}

/** The guest asked their browser to save data (Android "Data Saver", Chrome Lite). */
const saveData = () =>
  typeof navigator !== 'undefined' && Boolean((navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData);

/**
 * A short clip that plays silently on a loop while it is on screen, like a
 * moving photograph; it has no sound, so the background music plays on.
 * Nothing downloads until the guest scrolls to it. With reduced motion or
 * Data Saver on, it waits for a tap instead.
 */
export function EventVideo({ src, poster, label, onError, children }: EventVideoProps) {
  const wrap = useRef<HTMLDivElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const reduce = useReducedMotion();
  const [autoplay] = useState(() => !saveData());

  const [near, setNear] = useState(false); // attach the file once the guest scrolls close
  const [inView, setInView] = useState(false);
  const [pageVisible, setPageVisible] = useState(true);
  const [started, setStarted] = useState(false); // tapped to play (when it doesn't autoplay)
  const [userPaused, setUserPaused] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [ready, setReady] = useState(false);
  const [buffering, setBuffering] = useState(false);
  const shouldAutoplay = autoplay && !reduce;

  useEffect(() => {
    const el = wrap.current;
    if (!el) return;
    const nearObserver = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setNear(true);
        nearObserver.disconnect();
      }
    }, { rootMargin: '400px 0px' });
    const viewObserver = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), { threshold: 0.5 });
    nearObserver.observe(el);
    viewObserver.observe(el);
    return () => {
      nearObserver.disconnect();
      viewObserver.disconnect();
    };
  }, []);

  useEffect(() => {
    const onVisibility = () => setPageVisible(!document.hidden);
    document.addEventListener('visibilitychange', onVisibility);
    return () => document.removeEventListener('visibilitychange', onVisibility);
  }, []);

  // React doesn't reliably sync the `muted` attribute, and phones only allow
  // silent autoplay, so set the element's property by hand.
  useEffect(() => {
    if (video.current) video.current.muted = true;
  }, []);

  // Play while on screen (unless the guest paused it); pause when scrolled away.
  useEffect(() => {
    const el = video.current;
    if (!el || !near) return;
    if (inView && pageVisible && !userPaused && (shouldAutoplay || started)) {
      if (el.paused) {
        if (!ready) setBuffering(true);
        el.play().catch(() => setBuffering(false));
      }
    } else if (!el.paused) {
      el.pause();
    }
  }, [near, inView, pageVisible, userPaused, shouldAutoplay, started, ready]);

  const start = () => {
    const el = video.current;
    if (!el) return;
    setNear(true);
    setStarted(true);
    setUserPaused(false);
    if (!ready) setBuffering(true);
    el.play().catch(() => setBuffering(false));
  };

  const togglePlay = () => {
    if (video.current?.paused) start();
    else {
      setUserPaused(true);
      video.current?.pause();
    }
  };

  return (
    <div ref={wrap} className="absolute inset-0 overflow-hidden bg-[#2a1420]">
      {children && <div className={`absolute inset-0 transition-opacity duration-700 ${ready ? 'opacity-0' : 'opacity-100'}`}>{children}</div>}

      <video
        ref={video}
        src={near ? src : undefined}
        poster={poster ?? undefined}
        aria-label={label}
        muted
        loop
        playsInline
        preload="none"
        disablePictureInPicture
        onLoadedData={() => setReady(true)}
        onPlaying={() => {
          setReady(true);
          setBuffering(false);
        }}
        onWaiting={() => setBuffering(true)}
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onError={onError}
        className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-700 ${ready || poster ? 'opacity-100' : 'opacity-0'}`}
      />

      {/* Tap anywhere on the clip to pause or play. */}
      <button type="button" onClick={togglePlay} aria-label={playing ? 'Pause video' : 'Play video'} className="absolute inset-0 z-[1] cursor-pointer">
        <AnimatePresence>
          {!playing && !buffering && (
            <m.span
              key="play"
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.8 }}
              className="absolute top-1/2 left-1/2 flex size-16 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-champagne/50 bg-[#1a0c12]/60 text-ivory shadow-[0_10px_30px_-10px_rgba(0,0,0,.7)] backdrop-blur-md transition hover:bg-[#1a0c12]/80"
            >
              <Play className="ml-1 size-7 fill-current" aria-hidden="true" />
            </m.span>
          )}
        </AnimatePresence>
        {buffering && (
          <span aria-hidden="true" className="absolute top-1/2 left-1/2 size-10 -translate-x-1/2 -translate-y-1/2 animate-spin rounded-full border-2 border-champagne/30 border-t-champagne" />
        )}
      </button>
    </div>
  );
}
