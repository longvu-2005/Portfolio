import React, { useEffect, useRef, useState } from 'react';
import { CustomerServiceOutlined, PauseOutlined, SoundOutlined } from '@ant-design/icons';
import { resolveImageUrl } from '../../api/axiosClient';
import { useTheme } from '../../context/ThemeContext';

export const AmbientMusicPlayer: React.FC = () => {
  const { theme, themeMusic } = useTheme();
  const currentTrack = themeMusic[theme];
  const hasActiveTrack =
    Boolean(currentTrack?.enabled) && Boolean(currentTrack?.url?.trim());

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);

  // Strictly OFF by default and reset whenever theme or track changes
  useEffect(() => {
    setIsPlaying(false);
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }
  }, [theme, currentTrack?.url, currentTrack?.enabled]);

  if (!hasActiveTrack) return null;

  const togglePlay = async () => {
    const audio = audioRef.current;
    if (!audio) return;

    if (isPlaying) {
      audio.pause();
      setIsPlaying(false);
    } else {
      try {
        await audio.play();
        setIsPlaying(true);
      } catch {
        setIsPlaying(false);
      }
    }
  };

  return (
    <div className="fixed bottom-4 left-4 z-50">
      <audio
        ref={audioRef}
        src={resolveImageUrl(currentTrack.url)}
        loop
        preload="none"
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
