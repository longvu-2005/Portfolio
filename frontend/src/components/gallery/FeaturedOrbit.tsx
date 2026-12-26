import React, { useMemo } from 'react';
import { ArrowUpOutlined } from '@ant-design/icons';
import { resolveImageUrl } from '../../api/axiosClient';
import { Project } from '../../types';

interface FeaturedOrbitProps {
  projects: Project[];
  onSelectProject: (project: Project) => void;
}

interface OrbitItem {
  key: string;
  title: string;
  category: string;
  imageUrl: string;
  project?: Project;
  tiltClass: string;
}

const PLACEHOLDER_ITEMS = [
  {
    title: 'Violet Nebula Study',
    category: 'Nghệ thuật số',
    imageUrl:
      'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=700&q=80',
  },
  {
    title: 'Full-stack Dashboard UI',
    category: 'Dự án Code',
    imageUrl:
      'https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&w=700&q=80',
  },
  {
    title: 'Midnight Campus Walk',
    category: 'Khoảnh khắc',
    imageUrl:
      'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=700&q=80',
  },
  {
    title: 'Glassmorphism System',
    category: 'Thiết kế',
    imageUrl:
      'https://images.unsplash.com/photo-1634017839464-5c339ebe3cb4?auto=format&fit=crop&w=700&q=80',
  },
];

const TILT_CLASSES = ['-rotate-2', 'rotate-1', '-rotate-1', 'rotate-2'];

export const FeaturedOrbit: React.FC<FeaturedOrbitProps> = ({
  projects,
  onSelectProject,
}) => {
  const loopItems: OrbitItem[] = useMemo(() => {
    const source: Omit<OrbitItem, 'key' | 'tiltClass'>[] =
      projects.length > 0
        ? projects.map((p) => ({
            title: p.Title,
            category: p.CategoryName,
            imageUrl: resolveImageUrl(p.ImageUrl),
            project: p,
          }))
        : PLACEHOLDER_ITEMS;

    // Ensure strip is always rich & full (>= 6 items before duplicating for seamless marquee)
    const filled: Omit<OrbitItem, 'key' | 'tiltClass'>[] = [];
    while (filled.length < 6) {
      filled.push(...source);
    }

    const base = filled.map((item, idx) => ({
      ...item,
      key: `orbit-a-${idx}`,
      tiltClass: TILT_CLASSES[idx % TILT_CLASSES.length],
    }));

    const duplicate = filled.map((item, idx) => ({
      ...item,
      key: `orbit-b-${idx}`,
      tiltClass: TILT_CLASSES[idx % TILT_CLASSES.length],
    }));

    return [...base, ...duplicate];
  }, [projects]);

  return (
    <section id="orbit" className="relative py-10">
      <div className="mx-auto mb-6 flex max-w-6xl items-end justify-between px-4 sm:px-6">
        <div>
          <p className="m-0 text-xs font-semibold uppercase tracking-widest text-cyan-300">
            Infinite Visual Stream
          </p>
          <h2 className="m-0 mt-1 text-2xl font-bold tracking-tight text-[#fbfaff]">
            Dải khoảnh khắc nổi bật
          </h2>
        </div>
        <span className="hidden text-xs text-[#c3bfe6] sm:inline">
          Di chuột để tạm dừng • Nhấn để xem chi tiết
        </span>
      </div>

      <div className="orbit-wrapper relative w-full overflow-hidden py-4">
        {/* Soft edge fade masks */}
        <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-16 bg-gradient-to-r from-[#0d0924] to-transparent sm:w-28" />
        <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-16 bg-gradient-to-l from-[#0d0924] to-transparent sm:w-28" />

        <div className="animate-orbit-marquee gap-5 px-3">
          {loopItems.map((item) => (
            <div
              key={item.key}
              onClick={() => {
                if (item.project) onSelectProject(item.project);
              }}
              className={`cosmic-glass group relative h-[220px] w-[300px] shrink-0 overflow-hidden rounded-2xl p-2 transition-all duration-300 hover:z-20 hover:rotate-0 hover:scale-105 hover:border-violet-400 hover:shadow-[0_0_32px_rgba(139,92,246,0.45)] sm:h-[240px] sm:w-[330px] ${
                item.tiltClass
              } ${item.project ? 'cursor-pointer' : ''}`}
            >
              <div className="relative h-full w-full overflow-hidden rounded-xl bg-[#0d0924]">
                <img
                  src={item.imageUrl}
                  alt={item.title}
                  loading="lazy"
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                />

                <div className="absolute inset-0 flex flex-col justify-end bg-gradient-to-t from-[#0d0924]/95 via-[#0d0924]/25 to-transparent p-4 opacity-90 transition-opacity duration-300 sm:opacity-0 sm:group-hover:opacity-100">
                  <div className="flex items-end justify-between gap-2">
                    <div className="min-w-0">
                      <span className="inline-block rounded-full border border-violet-400/40 bg-violet-500/20 px-2.5 py-0.5 text-[10px] font-medium text-cyan-300">
                        {item.category}
                      </span>
                      <p className="m-0 mt-1.5 truncate text-sm font-semibold text-[#fbfaff]">
                        {item.title}
                      </p>
                    </div>
                    {item.project && (
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-violet-500 to-cyan-400 text-[#fbfaff]">
                        <ArrowUpOutlined className="rotate-45 text-xs" />
                      </span>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
