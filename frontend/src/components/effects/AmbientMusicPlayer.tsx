import React, { useEffect, useRef, useState } from 'react';
import { CustomerServiceOutlined, PauseOutlined, SoundOutlined } from '@ant-design/icons';
import { resolveImageUrl } from '../../api/axiosClient';
import { useTheme } from '../../context/ThemeContext';

const INTERACTION_EVENTS: Array<keyof WindowEventMap> = [
  'click',
  'touchstart',
  'pointerdown',
  'keydown',
];

export const AmbientMusicPlayer: React.FC = () => {
  const { theme, themeMusic } = useTheme();
  const currentTrack = themeMusic[theme];
  const hasActiveTrack =
    Boolean(currentTrack?.enabled) && Boolean(currentTrack?.url?.trim());

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const userMutedRef = useRef(false);
  const [isPlaying, setIsPlaying] = useState(false);

  const trackUrl = hasActiveTrack ? resolveImageUrl(currentTrack.url) : '';

  useEffect(() => {
    const audio = audioRef.current;
    userMutedRef.current = false;
    setIsPlaying(false);

    if (!hasActiveTrack || !trackUrl || !audio) {
      if (audio) {
        audio.pause();
        audio.currentTime = 0;
      }
      return;
    }

    audio.load();

    const cleanupListeners = () => {
      INTERACTION_EVENTS.forEach((evt) => {
        window.removeEventListener(evt, handleFirstInteraction, true);
      });
    };

    const tryPlay = () => {
      if (userMutedRef.current) return;
      audio
        .play()
        .then(() => {
          cleanupListeners();
        })
        .catch(() => {
          // Browser blocked autoplay before user gesture; wait for first interaction
        });
    };

    const handleFirstInteraction = () => {
      cleanupListeners();
      if (!userMutedRef.current && audio.paused) {
        audio.play().catch(() => {});
      }
    };

    // Attempt immediate autoplay
    tryPlay();

    // Register one-time listeners on first user gesture anywhere
    INTERACTION_EVENTS.forEach((evt) => {
      window.addEventListener(evt, handleFirstInteraction, {
        once: true,
        capture: true,
      });
    });

    return () => {
      cleanupListeners();
      audio.pause();
    };
  }, [theme, trackUrl, hasActiveTrack]);

  if (!hasActiveTrack) return null;

  const togglePlay = async () => {
    const audio = audioRef.current;
    if (!audio) return;

    if (!audio.paused) {
      userMutedRef.current = true;
      audio.pause();
    } else {
      userMutedRef.current = false;
      try {
        await audio.play();
      } catch {
        // Ignore playback rejection
      }
    }
  };

  return (
    <div className="fixed bottom-4 left-4 z-40">
      <audio
        ref={audioRef}
        src={trackUrl}
        loop
        preload="auto"
        onPlay={() => setIsPlaying(true)}
        onPause={() => setIsPlaying(false)}
      />

      <button
        type="button"
        onClick={togglePlay}
        title={isPlaying ? 'Tạm dừng nhạc nền' : 'Phát nhạc nền'}
        className="cosmic-glass group flex cursor-pointer items-center gap-2.5 rounded-full px-3.5 py-2 text-xs font-medium text-[var(--text-main)] shadow-lg transition-all hover:border-[var(--accent)] hover:shadow-[0_0_20px_var(--spotlight)]"
      >
        <span
          className={`flex h-7 w-7 items-center justify-center rounded-full text-xs text-[#fbfaff] ${
            isPlaying ? 'animate-spin' : ''
          }`}
          style={{
            background: 'linear-gradient(135deg, var(--accent), var(--accent-2))',
            animationDuration: '4s',
          }}
        >
          {isPlaying ? <PauseOutlined /> : <CustomerServiceOutlined />}
        </span>

        <span className="max-w-[140px] truncate text-left">
          {currentTrack.title || 'Ambient Audio'}
        </span>

        {isPlaying && <SoundOutlined className="text-[var(--accent-2)]" />}
      </button>
    </div>
  );
};
