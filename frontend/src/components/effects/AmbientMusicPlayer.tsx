import React, { useEffect, useRef, useState } from 'react';
import { CustomerServiceOutlined, PauseOutlined, SoundOutlined } from '@ant-design/icons';
import { useTheme } from '../../context/ThemeContext';

export const AmbientMusicPlayer: React.FC = () => {
  const { theme, themeMusic } = useTheme();
  const currentTrack = themeMusic[theme];
  const hasTrack = Boolean(currentTrack?.url?.trim());

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [playing, setPlaying] = useState(false);

  // Stop & reset when theme or track changes (never auto-play unprompted)
  useEffect(() => {
    setPlaying(false);
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }
  }, [theme, currentTrack?.url]);

  if (!hasTrack) return null;

  const togglePlay = async () => {
    const audio = audioRef.current;
    if (!audio) return;

    if (playing) {
      audio.pause();
      setPlaying(false);
    } else {
      try {
        await audio.play();
        setPlaying(true);
      } catch {
        setPlaying(false);
      }
    }
  };

  return (
    <div className="fixed bottom-4 left-4 z-50">
      <audio ref={audioRef} src={currentTrack.url} loop preload="none" />

      <button
        type="button"
        onClick={togglePlay}
        title={playing ? 'Tạm dừng nhạc nền' : 'Phát nhạc nền'}
        className="cosmic-glass group flex cursor-pointer items-center gap-2.5 rounded-full px-3.5 py-2 text-xs font-medium text-[var(--text-main)] shadow-lg transition-all hover:border-[var(--accent)] hover:shadow-[0_0_20px_var(--spotlight)]"
      >
        <span
          className={`flex h-7 w-7 items-center justify-center rounded-full text-xs text-[#fbfaff] ${
            playing ? 'animate-spin' : ''
          }`}
          style={{
            background: 'linear-gradient(135deg, var(--accent), var(--accent-2))',
            animationDuration: '4s',
          }}
        >
          {playing ? <PauseOutlined /> : <CustomerServiceOutlined />}
        </span>

        <span className="max-w-[140px] truncate text-left">
          {currentTrack.title || 'Ambient Audio'}
        </span>

        {playing && <SoundOutlined className="text-[var(--accent-2)]" />}
      </button>
    </div>
  );
};
