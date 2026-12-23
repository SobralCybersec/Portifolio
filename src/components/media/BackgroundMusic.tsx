'use client';

import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import { Volume2, VolumeX } from 'lucide-react';
import { useTheme } from 'next-themes';
import { useTranslations } from 'next-intl';
import { useHydrated } from '@/hooks/browser/useHydrated';

const preferenceKey = 'portfolioMusic';

const MusicContext = createContext<{
  playing: boolean;
  toggle: () => void;
} | null>(null);

export function BackgroundMusic({ children }: { children?: ReactNode }) {
  const { resolvedTheme, theme } = useTheme();
  const mounted = useHydrated();
  const audioRef = useRef<HTMLAudioElement>(null);
  const enabled = useRef<boolean>(false);
  const [playing, setPlaying] = useState(false);
  const track = mounted && (resolvedTheme ?? theme) === 'light' ? '/sounds/sound2.mp3' : '/sounds/sound.mp3';

  useEffect(() => {
    try {
      enabled.current = localStorage.getItem(preferenceKey) === 'on';
    } catch {
      // The player still works when browser storage is disabled.
    }
  }, []);

  useEffect(() => {
    const audio = audioRef.current;
    if (!mounted || !audio) return;
    audio.volume = 0.35;
    if (enabled.current) void audio.play().catch(() => setPlaying(false));
  }, [mounted, track]);

  const toggle = () => {
    const audio = audioRef.current;
    if (!audio) return;
    enabled.current = audio.paused;
    try {
      localStorage.setItem(preferenceKey, enabled.current ? 'on' : 'off');
    } catch {
      // Keep the preference for this visit.
    }
    if (enabled.current) {
      void audio.play().catch(() => setPlaying(false));
    } else {
      audio.pause();
    }
  };

  return (
    <MusicContext.Provider value={{ playing, toggle }}>
      {children}
      <audio
        ref={audioRef}
        src={track}
        loop
        preload="none"
        onPlaying={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onError={() => setPlaying(false)}
      />
    </MusicContext.Provider>
  );
}

export function MusicToggle({ className }: { className?: string }) {
  const t = useTranslations('nav');
  const music = useContext(MusicContext);
  if (!music) return null;
  const label = t('music');
  return (
    <button
      type="button"
      className={className}
      aria-label={label}
      title={label}
      aria-pressed={music.playing}
      onClick={music.toggle}
    >
      {music.playing ? <Volume2 size={18} aria-hidden="true" /> : <VolumeX size={18} aria-hidden="true" />}
    </button>
  );
}
