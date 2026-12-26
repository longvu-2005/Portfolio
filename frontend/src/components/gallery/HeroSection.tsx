import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRightOutlined,
  DownloadOutlined,
  PauseCircleOutlined,
  PlayCircleOutlined,
  RedoOutlined,
  StepForwardOutlined,
} from '@ant-design/icons';
import { resolveImageUrl } from '../../api/axiosClient';
import { Project } from '../../types';

interface HeroSectionProps {
  projects: Project[];
  cvUrl?: string | null;
  onSelectProject: (project: Project) => void;
}

interface ReelSlide {
  id: number;
  title: string;
  category: string;
  mediaUrl: string;
  mediaType: 'image' | 'video';
  project?: Project;
}

const FALLBACK_SLIDES: ReelSlide[] = [
  {
    id: -1,
    title: 'Cosmic UI Architecture',
    category: 'Dự án Code',
    mediaType: 'image',
    mediaUrl:
      'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=1200&q=80',
  },
  {
    id: -2,
    title: 'Neon Night Reflections',
    category: 'Nhiếp ảnh',
    mediaType: 'image',
    mediaUrl:
      'https://images.unsplash.com/photo-1579546929518-9e396f3cc809?auto=format&fit=crop&w=1200&q=80',
  },
  {
    id: -3,
    title: 'Minimalist Design System',
    category: 'Thiết kế',
    mediaType: 'image',
    mediaUrl:
      'https://images.unsplash.com/photo-1634017839464-5c339ebe3cb4?auto=format&fit=crop&w=1200&q=80',
  },
];

const DEFAULT_ROTATION = { x: 4, y: -10 };

export const HeroSection: React.FC<HeroSectionProps> = ({
  projects,
  cvUrl,
  onSelectProject,
}) => {
  const slides: ReelSlide[] = useMemo(() => {
    const showreelItems = projects.filter((p) => p.IsShowreel);
    const source = showreelItems.length > 0 ? showreelItems : projects.slice(0, 5);

    if (source.length > 0) {
      return source.map((p) => ({
        id: p.Id,
        title: p.Title,
        category: p.CategoryName,
        mediaUrl: resolveImageUrl(p.ImageUrl),
        mediaType: p.MediaType === 'video' ? 'video' : 'image',
        project: p,
      }));
    }
    return FALLBACK_SLIDES;
  }, [projects]);

  const [activeIndex, setActiveIndex] = useState(0);
  const [autoPlay, setAutoPlay] = useState(true);
  const [rotation, setRotation] = useState(DEFAULT_ROTATION);
  const [isDragging, setIsDragging] = useState(false);

  const dragStartRef = useRef<{ x: number; y: number; rotX: number; rotY: number } | null>(
    null
  );
  const movedDistanceRef = useRef(0);
  const videoRef = useRef<HTMLVideoElement | null>(null);

  useEffect(() => {
    setActiveIndex(0);
  }, [slides.length]);

  useEffect(() => {
    if (!autoPlay || slides.length <= 1) return;
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % slides.length);
    }, 4500);
    return () => window.clearInterval(timer);
  }, [autoPlay, slides.length]);

  useEffect(() => {
    if (!videoRef.current) return;
    if (autoPlay) {
      videoRef.current.play().catch(() => {});
    } else {
      videoRef.current.pause();
    }
  }, [autoPlay, activeIndex]);

  const currentSlide = slides[activeIndex] ?? slides[0];

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return;
    if ((e.target as HTMLElement).closest('button')) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    setIsDragging(true);
    movedDistanceRef.current = 0;
    dragStartRef.current = {
      x: e.clientX,
      y: e.clientY,
      rotX: rotation.x,
      rotY: rotation.y,
    };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDragging || !dragStartRef.current) return;
    const dx = e.clientX - dragStartRef.current.x;
    const dy = e.clientY - dragStartRef.current.y;
    movedDistanceRef.current = Math.hypot(dx, dy);

    const nextY = Math.max(-35, Math.min(35, dragStartRef.current.rotY + dx * 0.25));
    const nextX = Math.max(-22, Math.min(22, dragStartRef.current.rotX - dy * 0.25));
    setRotation({ x: nextX, y: nextY });
  };

  const handlePointerUp = () => {
    setIsDragging(false);
    dragStartRef.current = null;
  };

  const handleFrameClick = () => {
    if (movedDistanceRef.current > 6) return;
    if (currentSlide?.project) {
      onSelectProject(currentSlide.project);
    }
  };

  return (
    <section
      id="reels"
      className="mx-auto max-w-6xl overflow-hidden px-4 pb-12 pt-10 sm:px-6 sm:pb-16 sm:pt-14"
    >
      <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
        {/* Left: Cinematic Introduction */}
        <div className="lg:col-span-6">
          <div className="cosmic-glass mb-5 inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-xs font-medium text-[#c3bfe6]">
            <span className="h-2 w-2 animate-pulse rounded-full bg-cyan-400 shadow-[0_0_10px_#22e4ff]" />
            <span>Web Developer / FPT University</span>
          </div>

          <h1 className="m-0 text-[clamp(2.5rem,8vw,4.5rem)] font-extrabold leading-none tracking-tight text-[#fbfaff]">
            LONG VŨ
          </h1>

          <p className="animate-cosmic-text m-0 mt-3 text-xl font-bold tracking-tight sm:text-3xl">
            Những thước phim của tôi
          </p>

          <p className="mt-4 max-w-xl text-sm leading-relaxed text-[#c3bfe6] sm:mt-5 sm:text-lg">
            Front-end / Full-stack Developer tập trung vào xây dựng giao diện web hiện đại
            (TypeScript, React, SQL Server). Nơi lưu trữ từng dòng code, thước phim và khoảnh khắc
            sáng tạo trong không gian số.
          </p>

          <div className="mt-7 flex flex-wrap items-center gap-3 sm:mt-9 sm:gap-4">
            <a href="#orbit" className="cta">
              <span>Xem khoảnh khắc</span>
              <ArrowRightOutlined className="text-xs text-cyan-300" />
            </a>

            <a
              href="#stats"
              className="cosmic-glass inline-flex items-center gap-2 rounded-full px-5 py-3 text-sm font-semibold text-[#fbfaff] transition-all hover:border-violet-400/70 hover:bg-violet-500/15 sm:px-6"
            >
              <PlayCircleOutlined className="text-pink-400" />
              <span>Thống kê dự án</span>
            </a>

            {cvUrl && (
              <a
                href={resolveImageUrl(cvUrl)}
                target="_blank"
                rel="noopener noreferrer"
                download
                className="cosmic-glass inline-flex items-center gap-2 rounded-full px-5 py-3 text-sm font-semibold text-[var(--accent-2)] transition-all hover:border-[var(--accent-2)] hover:bg-white/10"
              >
                <DownloadOutlined />
                <span>Tải CV (PDF)</span>
              </a>
            )}
          </div>
        </div>

        {/* Right: Landscape 16:9 Draggable 3D Showreel Frame */}
        <div className="relative flex flex-col items-center justify-center py-6 lg:col-span-6">
          <div className="hfx relative flex w-full max-w-[340px] items-center justify-center sm:max-w-[460px] lg:max-w-[540px]">
            <s aria-hidden="true">
              <span className="absolute -top-1.5 left-1/2 h-3 w-3 -translate-x-1/2 rounded-full bg-violet-400 shadow-[0_0_14px_#8b5cf6]" />
            </s>
            <div className="ring-cyan hidden sm:block" aria-hidden="true">
              <span className="absolute -bottom-1.5 left-1/2 h-2.5 w-2.5 -translate-x-1/2 rounded-full bg-cyan-400 shadow-[0_0_14px_#22e4ff]" />
            </div>
            <div className="ring-pink" aria-hidden="true" />

            {/* Landscape 16:9 3D Screen */}
            <div
              data-cursor="view"
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onPointerCancel={handlePointerUp}
              onClick={handleFrameClick}
              style={{
                transform: `perspective(1100px) rotateY(${rotation.y}deg) rotateX(${rotation.x}deg)`,
                transition: isDragging ? 'none' : 'transform 0.35s ease-out',
              }}
              className={`cosmic-glass relative aspect-video w-full touch-none select-none overflow-hidden rounded-[22px] p-2 shadow-[0_25px_70px_-15px_rgba(139,92,246,0.6)] sm:rounded-[24px] sm:p-2.5 ${
                isDragging ? 'cursor-grabbing' : 'cursor-grab'
              }`}
            >
              <div className="relative h-full w-full overflow-hidden rounded-[16px] bg-[#0a061c]">
                {currentSlide.mediaType === 'video' ? (
                  <video
                    ref={videoRef}
                    key={currentSlide.id}
                    src={currentSlide.mediaUrl}
                    preload="metadata"
                    autoPlay={autoPlay}
                    muted
                    loop
                    playsInline
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <img
                    key={currentSlide.id}
                    src={currentSlide.mediaUrl}
                    alt={currentSlide.title}
                    draggable={false}
                    className="h-full w-full object-cover transition-all duration-700"
                  />
                )}

                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0a061c]/95 via-transparent to-[#0a061c]/35" />

                {/* Top Controls */}
                <div className="absolute left-3 right-3 top-3 flex items-center justify-between gap-2">
                  <span className="rounded-full bg-[#0a061c]/75 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-cyan-300 backdrop-blur-md">
                    Cinema 16:9 • Kéo xoay 3D
                  </span>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      title={autoPlay ? 'Tạm dừng tự động phát' : 'Tiếp tục tự động phát'}
                      onClick={(e) => {
                        e.stopPropagation();
                        setAutoPlay((prev) => !prev);
                      }}
                      className="flex h-7 w-7 items-center justify-center rounded-full bg-[#0a061c]/75 text-xs text-[#fbfaff] backdrop-blur-md transition-colors hover:bg-violet-600/80"
                    >
                      {autoPlay ? <PauseCircleOutlined /> : <PlayCircleOutlined />}
                    </button>

                    <button
                      type="button"
                      title="Thước phim tiếp theo"
                      onClick={(e) => {
                        e.stopPropagation();
                        setActiveIndex((prev) => (prev + 1) % slides.length);
                      }}
                      className="flex h-7 w-7 items-center justify-center rounded-full bg-[#0a061c]/75 text-xs text-[#fbfaff] backdrop-blur-md transition-colors hover:bg-violet-600/80"
                    >
                      <StepForwardOutlined />
                    </button>

                    <button
                      type="button"
                      title="Đặt lại góc nghiêng 3D"
                      onClick={(e) => {
                        e.stopPropagation();
                        setRotation(DEFAULT_ROTATION);
                      }}
                      className="flex h-7 w-7 items-center justify-center rounded-full bg-[#0a061c]/75 text-xs text-[#fbfaff] backdrop-blur-md transition-colors hover:bg-violet-600/80"
                    >
                      <RedoOutlined />
                    </button>
                  </div>
                </div>

                {/* Bottom Caption & Indicators */}
                <div className="absolute bottom-3 left-4 right-4 flex items-end justify-between gap-3">
                  <div className="min-w-0">
                    <span className="inline-block rounded-full border border-violet-400/40 bg-violet-500/20 px-2.5 py-0.5 text-[10px] font-medium text-[#fbfaff] backdrop-blur-sm">
                      {currentSlide.category}
                    </span>
                    <h3 className="m-0 mt-1.5 truncate text-sm font-bold text-[#fbfaff] sm:text-base">
                      {currentSlide.title}
                    </h3>
                  </div>

                  <div className="flex shrink-0 gap-1 pb-1">
                    {slides.map((s, idx) => (
                      <button
                        key={s.id}
                        type="button"
                        aria-label={`Slide ${idx + 1}`}
                        onClick={(e) => {
                          e.stopPropagation();
                          setActiveIndex(idx);
                        }}
                        className={`h-1.5 rounded-full transition-all ${
                          idx === activeIndex ? 'w-5 bg-cyan-400' : 'w-1.5 bg-white/35'
                        }`}
                      />
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
