import React, { useEffect, useMemo, useState } from 'react';
import { CloseOutlined, GiftOutlined } from '@ant-design/icons';
import { Modal } from 'antd';
import { useTheme } from '../../context/ThemeContext';

interface FallingItem {
  id: number;
  symbol: string;
  leftPercent: number;
  durationSec: number;
  delaySec: number;
  sizePx: number;
}

const TET_SYMBOLS = ['🧧', '🌸', '🌼', '🏮'];
const NEWYEAR_SYMBOLS = ['✨', '🥂', '🎉', '⭐'];

export const FestiveOverlay: React.FC = () => {
  const { theme, themeMessages } = useTheme();
  const currentConfig = themeMessages[theme];
  const isFestiveParticles = theme === 'tet' || theme === 'newyear';

  const [bannerVisible, setBannerVisible] = useState(true);
  const [wishOpen, setWishOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    setBannerVisible(true);
  }, [theme, currentConfig?.enabled]);

  useEffect(() => {
    const checkEnv = () => {
      setIsMobile(window.innerWidth < 768);
      setReducedMotion(
        window.matchMedia('(prefers-reduced-motion: reduce)').matches
      );
    };
    checkEnv();
    window.addEventListener('resize', checkEnv);
    return () => window.removeEventListener('resize', checkEnv);
  }, []);

  const fallingItems: FallingItem[] = useMemo(() => {
    if (!isFestiveParticles || reducedMotion) return [];
    const count = isMobile ? 6 : 12;
    const symbols = theme === 'tet' ? TET_SYMBOLS : NEWYEAR_SYMBOLS;

    return Array.from({ length: count }, (_, idx) => ({
      id: idx,
      symbol: symbols[idx % symbols.length],
      leftPercent: ((idx * 17 + 7) % 94) + 2,
      durationSec: 8 + (idx % 6) * 1.4,
      delaySec: -((idx * 1.3) % 10),
      sizePx: isMobile ? 16 + (idx % 3) * 3 : 18 + (idx % 4) * 4,
    }));
  }, [isFestiveParticles, isMobile, reducedMotion, theme]);

  if (!isFestiveParticles && !currentConfig?.enabled) {
    return null;
  }

  return (
    <>
      {/* Non-blocking Falling Festive Icons Layer (for Tet / New Year) */}
      {isFestiveParticles && !reducedMotion && (
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 z-40 overflow-hidden"
        >
          {fallingItems.map((item) => (
            <span
              key={item.id}
              className="animate-festive-fall absolute -top-10 select-none"
              style={
                {
                  left: `${item.leftPercent}%`,
                  fontSize: `${item.sizePx}px`,
                  '--fall-duration': `${item.durationSec}s`,
                  '--fall-delay': `${item.delaySec}s`,
                } as React.CSSProperties
              }
            >
              {item.symbol}
            </span>
          ))}
        </div>
      )}

      {/* Custom Greeting Badge */}
      {currentConfig?.enabled && bannerVisible && (
        <div className="fixed bottom-4 left-4 right-4 z-[100] flex flex-wrap items-end justify-between gap-3 sm:left-auto sm:right-5 sm:max-w-md">
          <div className="cosmic-glass flex w-full items-start justify-between gap-3 rounded-2xl px-4 py-3 shadow-2xl">
            <div className="min-w-0">
              <p className="m-0 text-xs font-bold text-[var(--accent-2)]">
                {currentConfig.icons} {currentConfig.title}
              </p>
              <p className="m-0 mt-1 line-clamp-2 text-xs leading-relaxed text-[var(--text-main)]">
                {currentConfig.message}
              </p>

              <button
                type="button"
                onClick={() => setWishOpen(true)}
                className="mt-2 inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[var(--glass-border)] bg-white/10 px-3 py-1 text-[11px] font-semibold text-[var(--text-main)] transition-transform hover:scale-105"
              >
                <GiftOutlined />
                <span>Xem lời chúc</span>
              </button>
            </div>

            <button
              type="button"
              aria-label="Đóng lời chúc"
              onClick={() => setBannerVisible(false)}
              className="flex h-6 w-6 shrink-0 cursor-pointer items-center justify-center rounded-full border-0 bg-white/10 text-[11px] text-[var(--text-main)] transition-colors hover:bg-white/20"
            >
              <CloseOutlined />
            </button>
          </div>
        </div>
      )}

      {/* Greeting Modal */}
      {currentConfig && (
        <Modal
          open={wishOpen}
          onCancel={() => setWishOpen(false)}
          footer={null}
          centered
          zIndex={1100}
          width={440}
          title={
            <span className="text-base font-bold text-[var(--accent-2)]">
              {currentConfig.icons} {currentConfig.title}
            </span>
          }
        >
          <div className="py-3 text-center">
            {currentConfig.icons && (
              <p className="m-0 text-3xl">{currentConfig.icons}</p>
            )}
            <p className="m-0 mt-4 whitespace-pre-line text-base font-medium leading-relaxed text-[var(--text-main)]">
              {currentConfig.message}
            </p>
            {currentConfig.signature && (
              <p className="m-0 mt-3 text-xs text-[var(--text-muted)]">
                {currentConfig.signature}
              </p>
            )}
          </div>
        </Modal>
      )}
    </>
  );
};
