import React, { useMemo, useState } from 'react';
import { ArrowUpOutlined, EnvironmentOutlined, PlayCircleFilled } from '@ant-design/icons';
import { resolveImageUrl } from '../../api/axiosClient';
import { Project } from '../../types';
import { Reveal } from '../ui/Reveal';

interface MomentsOrbitProps {
  projects: Project[];
  onSelectProject: (project: Project) => void;
}

interface OrbitItem {
  key: string;
  title: string;
  dateLabel: string;
  location: string;
  mediaUrl: string;
  mediaType: 'image' | 'video';
  project?: Project;
  tiltClass: string;
}

function formatDateLabel(project: Project): string {
  if (project.EventDate) {
    return new Date(project.EventDate).toLocaleDateString('vi-VN', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    });
  }
  if (project.EventYear) return String(project.EventYear);
  return new Date(project.CreatedAt).toLocaleDateString('vi-VN', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  });
}

const DEMO_MOMENTS = [
  {
    title: 'Cosmic UI Architecture',
    year: 2026,
    dateLabel: '26/12/2026',
    location: 'Hà Nội, Việt Nam',
    mediaType: 'image' as const,
    mediaUrl:
      'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=750&q=80',
  },
  {
    title: 'Đêm sương phố núi',
    year: 2025,
    dateLabel: '14/11/2025',
    location: 'Đà Lạt',
    mediaType: 'image' as const,
    mediaUrl:
      'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=750&q=80',
  },
  {
    title: 'FPT Campus Sunset',
    year: 2025,
    dateLabel: '02/09/2025',
    location: 'Hòa Lạc, Hà Nội',
    mediaType: 'image' as const,
    mediaUrl:
      'https://images.unsplash.com/photo-1579546929518-9e396f3cc809?auto=format&fit=crop&w=750&q=80',
  },
  {
    title: 'Minimalist Code Studio',
    year: 2024,
    dateLabel: '20/05/2024',
    location: 'TP. Hồ Chí Minh',
    mediaType: 'image' as const,
    mediaUrl:
      'https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&w=750&q=80',
  },
];

const TILT_CLASSES = ['-rotate-2', 'rotate-1', '-rotate-1', 'rotate-2'];

export const MomentsOrbit: React.FC<MomentsOrbitProps> = ({
  projects,
  onSelectProject,
}) => {
  const availableYears = useMemo(() => {
    const yearsSet = new Set<number>();
    projects.forEach((p) => {
      if (p.EventYear) yearsSet.add(p.EventYear);
    });
    if (yearsSet.size === 0) {
      [2026, 2025, 2024].forEach((y) => yearsSet.add(y));
    }
    return Array.from(yearsSet).sort((a, b) => b - a);
  }, [projects]);

  const [selectedYear, setSelectedYear] = useState<string>(() =>
    String(availableYears[0] ?? 'all')
  );
  const [visibleLimit, setVisibleLimit] = useState<number>(12);

  React.useEffect(() => {
    if (
      selectedYear !== 'all' &&
      !availableYears.some((y) => String(y) === selectedYear) &&
      availableYears.length > 0
    ) {
      setSelectedYear(String(availableYears[0]));
    }
  }, [availableYears, selectedYear]);

  const handleSelectYear = (year: string) => {
    setSelectedYear(year);
    setVisibleLimit(12);
  };

  const { loopItems, totalMatching } = useMemo(() => {
    const filteredReal =
      selectedYear === 'all'
        ? projects
        : projects.filter((p) => String(p.EventYear) === selectedYear);

    const source: Omit<OrbitItem, 'key' | 'tiltClass'>[] =
      filteredReal.length > 0
        ? filteredReal.map((p) => ({
            title: p.Title,
            dateLabel: formatDateLabel(p),
            location: p.Location || 'Việt Nam',
            mediaUrl: resolveImageUrl(p.ImageUrl),
            mediaType: p.MediaType === 'video' ? 'video' : 'image',
            project: p,
          }))
        : (selectedYear === 'all'
            ? DEMO_MOMENTS
            : DEMO_MOMENTS.filter((d) => String(d.year) === selectedYear)
          ).map((d) => ({
            title: d.title,
            dateLabel: d.dateLabel,
            location: d.location,
            mediaUrl: d.mediaUrl,
            mediaType: d.mediaType,
          }));

    const effectiveSource = source.length > 0 ? source : DEMO_MOMENTS.map((d) => ({
      title: d.title,
      dateLabel: selectedYear === 'all' ? d.dateLabel : selectedYear,
      location: d.location,
      mediaUrl: d.mediaUrl,
      mediaType: d.mediaType,
    }));

    const cappedSource = effectiveSource.slice(0, visibleLimit);
    const filled: Omit<OrbitItem, 'key' | 'tiltClass'>[] = [];
    while (filled.length < 6) {
      filled.push(...cappedSource);
    }

    const base = filled.map((item, idx) => ({
      ...item,
      key: `orbit-a-${selectedYear}-${idx}`,
      tiltClass: TILT_CLASSES[idx % TILT_CLASSES.length],
    }));

    const duplicate = filled.map((item, idx) => ({
      ...item,
      key: `orbit-b-${selectedYear}-${idx}`,
      tiltClass: TILT_CLASSES[idx % TILT_CLASSES.length],
    }));

    return {
      loopItems: [...base, ...duplicate],
      totalMatching: effectiveSource.length,
    };
  }, [projects, selectedYear, visibleLimit]);

  return (
    <section id="orbit" className="relative py-14">
      <Reveal className="mx-auto mb-7 flex max-w-6xl flex-col justify-between gap-4 px-4 sm:px-6 md:flex-row md:items-end">
        <div>
          <p className="m-0 text-xs font-semibold uppercase tracking-widest text-pink-400">
            Timeline &amp; Locations
          </p>
          <h2 className="m-0 mt-1.5 text-2xl font-bold tracking-tight text-[#fbfaff] sm:text-3xl">
            Khoảnh khắc theo Năm &amp; Địa điểm
          </h2>
        </div>

        {/* Year Filter Pills */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => handleSelectYear('all')}
            className={`rounded-full px-4 py-1.5 text-xs font-semibold transition-all sm:text-sm ${
              selectedYear === 'all'
                ? 'border border-violet-400 bg-gradient-to-r from-violet-600 to-fuchsia-600 text-[#fbfaff] shadow-[0_0_20px_rgba(139,92,246,0.55)]'
                : 'cosmic-glass text-[#c3bfe6] hover:border-violet-400/60 hover:text-[#fbfaff]'
            }`}
          >
            Tất cả
          </button>

          {availableYears.map((yr) => {
            const active = selectedYear === String(yr);
            return (
              <button
                key={yr}
                type="button"
                onClick={() => handleSelectYear(String(yr))}
                className={`rounded-full px-4 py-1.5 text-xs font-semibold transition-all sm:text-sm ${
                  active
                    ? 'border border-violet-400 bg-gradient-to-r from-violet-600 to-fuchsia-600 text-[#fbfaff] shadow-[0_0_20px_rgba(139,92,246,0.55)]'
                    : 'cosmic-glass text-[#c3bfe6] hover:border-violet-400/60 hover:text-[#fbfaff]'
                }`}
              >
                {yr}
              </button>
            );
          })}
        </div>
      </Reveal>

      {/* 3D Orbiting Marquee */}
      <Reveal delayMs={100} className="orbit-wrapper relative w-full overflow-hidden py-5">
        <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-16 bg-gradient-to-r from-[#0a061c] to-transparent sm:w-28" />
        <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-16 bg-gradient-to-l from-[#0a061c] to-transparent sm:w-28" />

        <div className="animate-orbit-marquee gap-6 px-3">
          {loopItems.map((item) => (
            <div
              key={item.key}
              data-cursor="view"
              onClick={() => {
                if (item.project) onSelectProject(item.project);
              }}
              className={`cosmic-glass group relative h-[240px] w-[310px] shrink-0 overflow-hidden rounded-2xl p-2 will-change-transform [backface-visibility:hidden] transition-transform duration-300 hover:z-20 hover:rotate-0 hover:scale-105 hover:border-violet-400 hover:shadow-[0_0_24px_rgba(139,92,246,0.45)] sm:h-[260px] sm:w-[340px] ${
                item.tiltClass
              } ${item.project ? 'cursor-pointer' : ''}`}
            >
              <div className="relative h-full w-full overflow-hidden rounded-xl bg-[#0a061c]">
                {item.mediaType === 'video' ? (
                  <video
                    src={item.mediaUrl}
                    muted
                    loop
                    autoPlay
                    playsInline
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                ) : (
                  <img
                    src={item.mediaUrl}
                    alt={item.title}
                    loading="lazy"
                    decoding="async"
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                )}

                {/* Date Badge Top Left */}
                <div className="absolute left-3 top-3 flex items-center gap-1.5">
                  <span className="rounded-full bg-[#0a061c]/75 px-2.5 py-0.5 text-[11px] font-bold text-cyan-300 backdrop-blur-md">
                    📅 {item.dateLabel}
                  </span>
                  {item.mediaType === 'video' && (
                    <span className="flex h-6 w-6 items-center justify-center rounded-full bg-violet-600/85 text-[11px] text-[#fbfaff] backdrop-blur-md">
                      <PlayCircleFilled />
                    </span>
                  )}
                </div>

                {/* Bottom Overlay with Title & Location */}
                <div className="absolute inset-0 flex flex-col justify-end bg-gradient-to-t from-[#0a061c]/95 via-[#0a061c]/30 to-transparent p-4">
                  <div className="flex items-end justify-between gap-2">
                    <div className="min-w-0">
                      <p className="m-0 flex items-center gap-1 truncate text-[11px] font-medium text-pink-300">
                        <EnvironmentOutlined />
                        <span>{item.dateLabel} • {item.location}</span>
                      </p>
                      <h3 className="m-0 mt-1 truncate text-sm font-bold text-[#fbfaff] sm:text-base">
                        {item.title}
                      </h3>
                    </div>

                    {item.project && (
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-violet-500 to-cyan-400 text-[#fbfaff] opacity-90 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:opacity-100">
                        <ArrowUpOutlined className="rotate-45 text-xs" />
                      </span>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </Reveal>

      {totalMatching > visibleLimit && (
        <div className="mt-4 flex justify-center px-4">
          <button
            type="button"
            onClick={() => setVisibleLimit((prev) => prev + 12)}
            className="cosmic-glass cursor-pointer rounded-full px-5 py-2 text-xs font-semibold text-[var(--text-main)] transition-transform hover:scale-105"
          >
            Xem thêm ({totalMatching - visibleLimit} ảnh nữa)
          </button>
        </div>
      )}
    </section>
  );
};
