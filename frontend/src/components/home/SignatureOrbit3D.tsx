import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  CalendarOutlined,
  EnvironmentOutlined,
  ExpandOutlined,
  HeartFilled,
  HeartOutlined,
  LeftOutlined,
  RightOutlined,
} from '@ant-design/icons';
import { resolveImageUrl } from '../../api/axiosClient';
import { Project } from '../../types';
import { Reveal } from '../ui/Reveal';
import { SpotlightCard } from '../ui/SpotlightCard';

interface SignatureOrbit3DProps {
  projects: Project[];
  likedIds?: Set<number>;
  onLikeProject?: (projectId: number) => void;
  onSelectProject: (project: Project) => void;
}

interface SignatureItem {
  key: string;
  title: string;
  location: string;
  dateLabel: string;
  description: string;
  imageUrl: string;
  project?: Project;
}

const DEMO_SIGNATURES: Omit<SignatureItem, 'key'>[] = [
  {
    title: 'Bình minh trên đồi chè Cầu Đất',
    location: 'Đà Lạt, Lâm Đồng',
    dateLabel: '14/11/2025',
    description:
      'Khoảnh khắc sương sớm còn vương trên từng luống chè xanh mướt, ánh nắng đầu ngày xuyên qua màn mây lạnh — một cảm giác bình yên đến lạ giữa núi rừng Tây Nguyên.',
    imageUrl:
      'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=900&q=80',
  },
  {
    title: 'Đêm phố cổ rực ánh đèn',
    location: 'Hội An, Quảng Nam',
    dateLabel: '22/08/2025',
    description:
      'Dạo bước bên dòng sông Hoài lấp lánh hoa đăng, nghe tiếng gió khẽ lùa qua những mái ngói rêu phong và lưu giữ trọn vẹn nhịp sống chậm rãi.',
    imageUrl:
      'https://images.unsplash.com/photo-1579546929518-9e396f3cc809?auto=format&fit=crop&w=900&q=80',
  },
  {
    title: 'Hoàng hôn sân trường Hòa Lạc',
    location: 'FPT University, Hà Nội',
    dateLabel: '02/09/2025',
    description:
      'Những buổi chiều tan học cùng bạn bè dưới bầu trời tím hồng, nơi bắt đầu của rất nhiều ý tưởng code và kỷ niệm tuổi trẻ.',
    imageUrl:
      'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=900&q=80',
  },
  {
    title: 'Góc làm việc lúc nửa đêm',
    location: 'TP. Hồ Chí Minh',
    dateLabel: '20/05/2024',
    description:
      'Ánh sáng màn hình, tách cà phê ấm và những dòng TypeScript chạy mượt mà — nơi biến những ý tưởng trừu tượng thành sản phẩm thực tế.',
    imageUrl:
      'https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&w=900&q=80',
  },
  {
    title: 'Sắc tím không gian tối giản',
    location: 'Hà Nội, Việt Nam',
    dateLabel: '26/12/2026',
    description:
      'Tìm kiếm sự cân bằng giữa ánh sáng, chiều sâu 3D và chuyển động mượt mà trong từng khung hình thiết kế.',
    imageUrl:
      'https://images.unsplash.com/photo-1634017839464-5c339ebe3cb4?auto=format&fit=crop&w=900&q=80',
  },
];

function formatDate(project: Project): string {
  if (project.EventDate) {
    return new Date(project.EventDate).toLocaleDateString('vi-VN', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    });
  }
  if (project.EventYear) return `Năm ${project.EventYear}`;
  return new Date(project.CreatedAt).toLocaleDateString('vi-VN', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  });
}

export const SignatureOrbit3D: React.FC<SignatureOrbit3DProps> = ({
  projects,
  likedIds,
  onLikeProject,
  onSelectProject,
}) => {
  const items: SignatureItem[] = useMemo(() => {
    const imageOnly = projects.filter((p) => p.MediaType === 'image');
    const featured = imageOnly.filter((p) => p.IsFeatured);
    const chosen = (featured.length > 0 ? featured : imageOnly).slice(0, 8);

    if (chosen.length > 0) {
      return chosen.map((p) => {
        const ownDesc = p.Description?.trim();
        const tripFallbackDesc = ownDesc
          ? ownDesc
          : imageOnly
            .find(
              (other) =>
                other.Description?.trim() &&
                (other.Title.trim().toLowerCase() === p.Title.trim().toLowerCase() ||
                  (Boolean(p.Location?.trim()) &&
                    other.Location?.trim().toLowerCase() ===
                    p.Location?.trim().toLowerCase()))
            )
            ?.Description?.trim() || '';

        return {
          key: `sig-${p.Id}`,
          title: p.Title,
          location: p.Location || '',
          dateLabel: formatDate(p),
          description: tripFallbackDesc,
          imageUrl: resolveImageUrl(p.ImageUrl),
          project: p,
        };
      });
    }

    return DEMO_SIGNATURES.map((d, idx) => ({
      ...d,
      key: `demo-sig-${idx}`,
    }));
  }, [projects]);

  const count = items.length;
  const stepAngle = 360 / Math.max(1, count);

  const [angle, setAngle] = useState(0);
  const [mobileIndex, setMobileIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

  const angleRef = useRef(0);
  const dragStartRef = useRef<{ x: number; startAngle: number } | null>(null);
  const dragDistRef = useRef(0);
  const touchStartXRef = useRef<number | null>(null);

  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth < 768);
    check();
    window.addEventListener('resize', check);
    return () => window.removeEventListener('resize', check);
  }, []);

  useEffect(() => {
    setMobileIndex(0);
  }, [count]);

  // Desktop continuous 3D rotation
  useEffect(() => {
    const reducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;
    if (reducedMotion || count <= 1 || isMobile) return;

    let rafId = 0;
    const tick = () => {
      if (!isPaused && !isDragging) {
        angleRef.current -= 0.12;
        setAngle(angleRef.current);
      }
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [isPaused, isDragging, count, isMobile]);

  // Mobile smooth auto-advance Coverflow
  useEffect(() => {
    const reducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;
    if (reducedMotion || count <= 1 || !isMobile || isPaused) return;

    const timer = window.setInterval(() => {
      setMobileIndex((prev) => (prev + 1) % count);
    }, 4000);
    return () => window.clearInterval(timer);
  }, [isMobile, isPaused, count]);

  const radius = Math.min(370, Math.max(260, count * 46));

  const frontIndex = useMemo(() => {
    if (count === 0) return 0;
    if (isMobile) return ((mobileIndex % count) + count) % count;
    const raw = Math.round(-angle / stepAngle);
    return ((raw % count) + count) % count;
  }, [angle, stepAngle, count, isMobile, mobileIndex]);

  const activeItem = items[frontIndex] ?? items[0];

  const handleDesktopPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return;
    if ((e.target as HTMLElement).closest('button')) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    setIsDragging(true);
    dragDistRef.current = 0;
    dragStartRef.current = { x: e.clientX, startAngle: angleRef.current };
  };

  const handleDesktopPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDragging || !dragStartRef.current) return;
    const dx = e.clientX - dragStartRef.current.x;
    dragDistRef.current = Math.abs(dx);
    const nextAngle = dragStartRef.current.startAngle + dx * 0.28;
    angleRef.current = nextAngle;
    setAngle(nextAngle);
  };

  const handleDesktopPointerUp = () => {
    setIsDragging(false);
    dragStartRef.current = null;
  };

  const handleMobilePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    touchStartXRef.current = e.clientX;
    dragDistRef.current = 0;
    setIsPaused(true);
  };

  const handleMobilePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (touchStartXRef.current === null) return;
    dragDistRef.current = Math.abs(e.clientX - touchStartXRef.current);
  };

  const handleMobilePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (touchStartXRef.current !== null) {
      const dx = e.clientX - touchStartXRef.current;
      if (dx > 40) {
        setMobileIndex((prev) => (prev - 1 + count) % count);
      } else if (dx < -40) {
        setMobileIndex((prev) => (prev + 1) % count);
      }
    }
    touchStartXRef.current = null;
    setIsPaused(false);
  };

  const stepRotate = (direction: -1 | 1) => {
    if (isMobile) {
      setMobileIndex((prev) => (prev - direction + count) % count);
    } else {
      angleRef.current += direction * stepAngle;
      setAngle(angleRef.current);
    }
  };

  const getCircularOffset = (idx: number): number => {
    let diff = idx - frontIndex;
    if (diff > count / 2) diff -= count;
    if (diff < -count / 2) diff += count;
    return diff;
  };

  return (
    <section
      id="signature"
      className="mx-auto max-w-6xl overflow-x-hidden px-4 py-14 sm:px-6"
    >
      <Reveal className="mb-8 flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="m-0 text-xs font-semibold uppercase tracking-widest text-[var(--accent-2)]">
            Hành trình &amp; Trải nghiệm
          </p>
          <h2 className="animate-cosmic-text m-0 mt-1.5 text-2xl font-extrabold tracking-tight sm:text-4xl">
            KỶ NIỆM
          </h2>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            aria-label="Ảnh trước"
            onClick={() => stepRotate(1)}
            className="cosmic-glass flex h-9 w-9 cursor-pointer items-center justify-center rounded-full text-[var(--text-main)] transition-transform hover:scale-105"
          >
            <LeftOutlined className="text-xs" />
          </button>
          <button
            type="button"
            aria-label="Ảnh tiếp theo"
            onClick={() => stepRotate(-1)}
            className="cosmic-glass flex h-9 w-9 cursor-pointer items-center justify-center rounded-full text-[var(--text-main)] transition-transform hover:scale-105"
          >
            <RightOutlined className="text-xs" />
          </button>
        </div>
      </Reveal>

      <Reveal delayMs={100}>
        {isMobile ? (
          /* Mobile 3D Coverflow / Swipe Carousel (< 768px) */
          <div
            onPointerDown={handleMobilePointerDown}
            onPointerMove={handleMobilePointerMove}
            onPointerUp={handleMobilePointerUp}
            onPointerCancel={handleMobilePointerUp}
            className="relative mx-auto flex h-[350px] w-full touch-pan-y select-none items-center justify-center overflow-x-hidden"
          >
            {items.map((item, idx) => {
              const offset = getCircularOffset(idx);
              const isCenter = offset === 0;
              const isAdjacent = Math.abs(offset) === 1;

              const translateX = isCenter ? 0 : offset * 110;
              const scale = isCenter ? 1 : isAdjacent ? 0.82 : 0.7;
              const opacity = isCenter ? 1 : isAdjacent ? 0.45 : 0;
              const zIndex = isCenter ? 20 : isAdjacent ? 10 : 0;

              return (
                <div
                  key={item.key}
                  onClick={() => {
                    if (dragDistRef.current > 10) return;
                    if (isCenter && item.project) {
                      onSelectProject(item.project);
                    } else if (isAdjacent) {
                      setMobileIndex(idx);
                    }
                  }}
                  style={{
                    transform: `translateX(${translateX}px) scale(${scale})`,
                    opacity,
                    zIndex,
                    backfaceVisibility: 'hidden',
                    pointerEvents: isCenter || isAdjacent ? 'auto' : 'none',
                    boxShadow: isCenter
                      ? '0 16px 40px -12px var(--spotlight)'
                      : 'none',
                  }}
                  className="cosmic-glass absolute h-[320px] w-[260px] overflow-hidden rounded-2xl p-2 will-change-transform transition-all duration-500 ease-out"
                >
                  <div className="relative h-full w-full overflow-hidden rounded-xl bg-black/40">
                    <img
                      src={item.imageUrl}
                      alt={item.title}
                      loading="lazy"
                      decoding="async"
                      draggable={false}
                      className="h-full w-full object-cover"
                    />
                    <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/85 via-transparent to-transparent" />
                    {isCenter && (
                      <div className="absolute bottom-3 left-3 right-3">
                        <p className="m-0 truncate text-sm font-semibold text-[#fbfaff]">
                          {item.title}
                        </p>
                        {item.location && (
                          <p className="m-0 mt-0.5 truncate text-[11px] text-[var(--accent-2)]">
                            📍 {item.location}
                          </p>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          /* Desktop 3D Perspective Ring Carousel (>= 768px) */
          <div
            onMouseEnter={() => setIsPaused(true)}
            onMouseLeave={() => setIsPaused(false)}
            onPointerDown={handleDesktopPointerDown}
            onPointerMove={handleDesktopPointerMove}
            onPointerUp={handleDesktopPointerUp}
            onPointerCancel={handleDesktopPointerUp}
            className={`relative mx-auto flex h-[340px] w-full touch-none select-none items-center justify-center ${isDragging ? 'cursor-grabbing' : 'cursor-grab'
              }`}
            style={{ perspective: '1400px' }}
          >
            <div
              className="relative flex h-[240px] w-[320px] items-center justify-center"
              style={{
                transformStyle: 'preserve-3d',
                transform: `rotateY(${angle}deg)`,
                transition: isDragging ? 'none' : 'transform 0.25s ease-out',
              }}
            >
              {items.map((item, idx) => {
                const cardAngle = idx * stepAngle;
                const relativeRad = ((angle + cardAngle) * Math.PI) / 180;
                const depthFactor = Math.cos(relativeRad);
                const opacity = Math.max(0.28, 0.35 + (depthFactor + 1) * 0.325);
                const isFront = idx === frontIndex;

                return (
                  <div
                    key={item.key}
                    data-cursor="view"
                    onClick={() => {
                      if (dragDistRef.current > 6) return;
                      if (item.project) onSelectProject(item.project);
                    }}
                    style={{
                      transform: `rotateY(${cardAngle}deg) translateZ(${radius}px)`,
                      opacity,
                      backfaceVisibility: 'hidden',
                      boxShadow: isFront
                        ? '0 18px 42px -12px var(--spotlight)'
                        : 'none',
                    }}
                    className={`cosmic-glass absolute inset-0 overflow-hidden rounded-2xl p-2 will-change-transform transition-shadow duration-300 ${item.project ? 'cursor-pointer' : ''
                      }`}
                  >
                    <div className="relative h-full w-full overflow-hidden rounded-xl bg-black/40">
                      <img
                        src={item.imageUrl}
                        alt={item.title}
                        loading="lazy"
                        decoding="async"
                        draggable={false}
                        className="h-full w-full object-cover"
                      />
                      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/85 via-transparent to-transparent" />
                      <div className="absolute bottom-3 left-3 right-3">
                        <p className="m-0 truncate text-sm font-semibold text-[#fbfaff]">
                          {item.title}
                        </p>
                        {item.location && (
                          <p className="m-0 mt-0.5 truncate text-[10px] text-[var(--accent-2)]">
                            📍 {item.location}
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </Reveal>

      {/* Editorial Location & Experience Card for Front-Facing Photo */}
      {activeItem && (
        <Reveal delayMs={160} className="mx-auto mt-6 max-w-3xl">
          <SpotlightCard className="rounded-3xl p-6 sm:p-8">
            <div
              key={activeItem.key}
              className="flex flex-col gap-4 transition-all duration-300"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-3 text-xs font-medium">
                  {activeItem.location && (
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--glass-border)] bg-white/5 px-3 py-1 text-[var(--accent-2)]">
                      <EnvironmentOutlined />
                      <span>{activeItem.location}</span>
                    </span>
                  )}
                  <span className="inline-flex items-center gap-1.5 text-[var(--text-muted)]">
                    <CalendarOutlined />
                    <span>{activeItem.dateLabel}</span>
                  </span>
                </div>

                {activeItem.project && (
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      disabled={likedIds?.has(activeItem.project.Id)}
                      onClick={() => onLikeProject?.(activeItem.project!.Id)}
                      className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-transform hover:scale-105 disabled:cursor-default ${likedIds?.has(activeItem.project.Id)
                          ? 'border-rose-400/60 bg-rose-500/20 text-rose-300'
                          : 'border-[var(--glass-border)] bg-white/10 text-[var(--text-main)]'
                        }`}
                    >
                      {likedIds?.has(activeItem.project.Id) ? (
                        <HeartFilled className="text-rose-400" />
                      ) : (
                        <HeartOutlined />
                      )}
                      <span>{activeItem.project.LikeCount ?? 0}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => onSelectProject(activeItem.project!)}
                      className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[var(--glass-border)] bg-white/10 px-3.5 py-1.5 text-xs font-semibold text-[var(--text-main)] transition-transform hover:scale-105"
                    >
                      <ExpandOutlined />
                      <span>Xem trọn khoảnh khắc</span>
                    </button>
                  </div>
                )}
              </div>

              <h3 className="m-0 text-xl font-bold tracking-tight text-[var(--text-main)] sm:text-2xl">
                {activeItem.title}
              </h3>

              {activeItem.description && (
                <blockquote className="m-0 border-l-2 border-[var(--accent)] pl-4 text-sm italic leading-relaxed text-[var(--text-muted)] sm:text-base">
                  &ldquo;{activeItem.description}&rdquo;
                </blockquote>
              )}
            </div>
          </SpotlightCard>
        </Reveal>
      )}
    </section>
  );
};
