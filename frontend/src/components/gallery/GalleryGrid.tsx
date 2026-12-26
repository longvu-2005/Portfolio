import React from 'react';
import { ArrowUpOutlined } from '@ant-design/icons';
import { Empty, Spin } from 'antd';
import { resolveImageUrl } from '../../api/axiosClient';
import { Project } from '../../types';

interface GalleryGridProps {
  projects: Project[];
  loading: boolean;
  onSelectProject: (project: Project) => void;
}

export const GalleryGrid: React.FC<GalleryGridProps> = ({
  projects,
  loading,
  onSelectProject,
}) => {
  if (loading) {
    return (
      <div className="cosmic-glass flex min-h-[280px] items-center justify-center rounded-2xl">
        <Spin size="large" />
      </div>
    );
  }

  if (projects.length === 0) {
    return (
      <div className="cosmic-glass flex min-h-[280px] items-center justify-center rounded-2xl p-8">
        <Empty
          description={
            <span className="text-[#c3bfe6]">
              Chưa có ảnh hoặc dự án nào trong danh mục này.
            </span>
          }
        />
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {projects.map((project) => (
        <article
          key={project.Id}
          onClick={() => onSelectProject(project)}
          className="cosmic-glass group relative cursor-pointer overflow-hidden rounded-2xl p-2 transition-all duration-300 hover:-translate-y-1 hover:border-violet-400/70 hover:shadow-[0_18px_40px_-15px_rgba(139,92,246,0.45)]"
        >
          <div className="relative aspect-[4/3] w-full overflow-hidden rounded-xl bg-[#0d0924]">
            <img
              src={resolveImageUrl(project.ImageUrl)}
              alt={project.Title}
              loading="lazy"
              className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
            />

            <div className="absolute inset-0 flex flex-col justify-end bg-gradient-to-t from-[#0d0924]/95 via-[#0d0924]/30 to-transparent p-4 opacity-90 transition-opacity duration-300 sm:opacity-0 sm:group-hover:opacity-100">
              <div className="flex items-end justify-between gap-3">
                <div className="min-w-0">
                  <span className="inline-block rounded-full border border-violet-400/40 bg-violet-500/20 px-2.5 py-0.5 text-[11px] font-medium text-cyan-300 backdrop-blur-sm">
                    {project.CategoryName}
                  </span>
                  <h3 className="m-0 mt-2 truncate text-base font-semibold text-[#fbfaff]">
                    {project.Title}
                  </h3>
                </div>

                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-violet-500 to-cyan-400 text-[#fbfaff] shadow-lg shadow-violet-500/40 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5">
                  <ArrowUpOutlined className="rotate-45 text-xs" />
                </span>
              </div>
            </div>
          </div>
        </article>
      ))}
    </div>
  );
};
