import React, { useEffect, useMemo, useState } from 'react';
import {
  CalendarOutlined,
  EnvironmentOutlined,
  ExportOutlined,
  HeartFilled,
  HeartOutlined,
} from '@ant-design/icons';
import { Button, Modal, Tag } from 'antd';
import { resolveImageUrl } from '../../api/axiosClient';
import { Project } from '../../types';

interface ProjectDetailModalProps {
  project: Project | null;
  relatedProjects?: Project[];
  likedIds?: Set<number>;
  onLikeProject?: (projectId: number) => void;
  onClose: () => void;
}

export const ProjectDetailModal: React.FC<ProjectDetailModalProps> = ({
  project,
  relatedProjects = [],
  likedIds,
  onLikeProject,
  onClose,
}) => {
  const [activeProject, setActiveProject] = useState<Project | null>(project);

  useEffect(() => {
    setActiveProject(project);
  }, [project]);

  const tripPhotos = useMemo(() => {
    if (!project) return [];
    const baseTitle = project.Title.trim().toLowerCase();
    const baseLocation = project.Location?.trim().toLowerCase() || '';
    const baseDate = project.EventDate ? project.EventDate.slice(0, 10) : '';

    const matched = relatedProjects.filter((item) => {
      if (item.Id === project.Id) return true;
      if (item.MediaType !== 'image') return false;

      const sameTitle =
        Boolean(baseTitle) && item.Title.trim().toLowerCase() === baseTitle;
      const itemLocation = item.Location?.trim().toLowerCase() || '';
      const itemDate = item.EventDate ? item.EventDate.slice(0, 10) : '';
      const sameLocationAndDate =
        Boolean(baseLocation) &&
        itemLocation === baseLocation &&
        (Boolean(baseDate)
          ? itemDate === baseDate
          : item.EventYear === project.EventYear);

      return sameTitle || sameLocationAndDate;
    });

    if (!matched.some((m) => m.Id === project.Id)) {
      return [project, ...matched];
    }
    return matched;
  }, [project, relatedProjects]);

  const current = activeProject ?? project;
  if (!current) return null;

  const resolvedDescription =
    current.Description?.trim() ||
    tripPhotos.find((p) => p.Description?.trim())?.Description?.trim() ||
    '';

  const formattedDate = current.EventDate
    ? new Date(current.EventDate).toLocaleDateString('vi-VN', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
      })
    : current.EventYear
      ? `Năm ${current.EventYear}`
      : new Date(current.CreatedAt).toLocaleDateString('vi-VN', {
          day: '2-digit',
          month: '2-digit',
          year: 'numeric',
        });

  const mediaSrc = resolveImageUrl(current.ImageUrl);

  return (
    <Modal
      open={Boolean(project)}
      onCancel={onClose}
      footer={null}
      width={860}
      centered
      destroyOnClose
      title={null}
      styles={{
        mask: {
          backdropFilter: 'blur(8px)',
          backgroundColor: 'rgba(10, 6, 28, 0.78)',
        },
        content: {
          padding: 0,
          overflow: 'hidden',
          border: '1px solid var(--glass-border)',
          backgroundColor: 'var(--bg-solid)',
          backdropFilter: 'blur(20px)',
          boxShadow: '0 25px 70px -15px var(--spotlight)',
        },
      }}
    >
      <div className="bg-black/60">
        {current.MediaType === 'video' ? (
          <video
            key={current.Id}
            src={mediaSrc}
            controls
            autoPlay
            playsInline
            className="max-h-[58vh] w-full object-contain"
          />
        ) : (
          <img
            key={current.Id}
            src={mediaSrc}
            alt={current.Title}
            className="max-h-[58vh] w-full object-contain"
          />
        )}
      </div>

      {/* Trip Thumbnail Strip (when multiple photos belong to the same trip) */}
      {tripPhotos.length > 1 && (
        <div className="border-b border-white/10 bg-black/35 px-5 py-3">
          <p className="m-0 mb-2 text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
            Ảnh cùng chuyến đi ({tripPhotos.length})
          </p>
          <div className="flex gap-2.5 overflow-x-auto pb-1">
            {tripPhotos.map((item) => {
              const isSelected = item.Id === current.Id;
              return (
                <button
                  key={item.Id}
                  type="button"
                  onClick={() => setActiveProject(item)}
                  className={`relative h-14 w-20 shrink-0 cursor-pointer overflow-hidden rounded-lg border-2 p-0 transition-all ${
                    isSelected
                      ? 'scale-105 border-[var(--accent-2)] shadow-md'
                      : 'border-transparent opacity-65 hover:opacity-100'
                  }`}
                >
                  <img
                    src={resolveImageUrl(item.ImageUrl)}
                    alt={item.Title}
                    loading="lazy"
                    className="h-full w-full object-cover"
                  />
                </button>
              );
            })}
          </div>
        </div>
      )}

      <div className="p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-3">
            <Tag className="m-0 rounded-full px-3 py-0.5 text-xs font-medium">
              {current.CategoryName}
            </Tag>
            <span className="inline-flex items-center gap-1.5 text-xs text-[var(--text-muted)]">
              <CalendarOutlined />
              {formattedDate}
            </span>
            {current.Location && (
              <span className="inline-flex items-center gap-1.5 text-xs text-[var(--accent-2)]">
                <EnvironmentOutlined />
                {current.Location}
              </span>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {onLikeProject && (
              <button
                type="button"
                disabled={likedIds?.has(current.Id)}
                onClick={() => onLikeProject(current.Id)}
                className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-transform hover:scale-105 disabled:cursor-default ${
                  likedIds?.has(current.Id)
                    ? 'border-rose-400/60 bg-rose-500/20 text-rose-300'
                    : 'border-[var(--glass-border)] bg-white/10 text-[var(--text-main)]'
                }`}
              >
                {likedIds?.has(current.Id) ? (
                  <HeartFilled className="text-rose-400" />
                ) : (
                  <HeartOutlined />
                )}
                <span>{current.LikeCount ?? 0}</span>
              </button>
            )}

            {current.ProjectLink && (
              <Button
                type="primary"
                shape="round"
                icon={<ExportOutlined />}
                href={current.ProjectLink}
                target="_blank"
                rel="noopener noreferrer"
              >
                Mở link dự án gốc
              </Button>
            )}
          </div>
        </div>

        <h2 className="m-0 mt-4 text-xl font-bold text-[var(--text-main)]">
          {current.Title}
        </h2>

        {resolvedDescription && (
          <blockquote className="m-0 mt-3 border-l-2 border-[var(--accent)] pl-4 whitespace-pre-line text-sm italic leading-relaxed text-[var(--text-muted)]">
            {resolvedDescription}
          </blockquote>
        )}
      </div>
    </Modal>
  );
};
