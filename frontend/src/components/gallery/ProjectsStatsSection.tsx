import React, { useMemo } from 'react';
import {
  CalendarOutlined,
  CameraOutlined,
  EnvironmentOutlined,
  ExportOutlined,
  FolderOpenOutlined,
} from '@ant-design/icons';
import { Table, Tag } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import { Project } from '../../types';
import { AnimatedCounter } from '../ui/AnimatedCounter';
import { Reveal } from '../ui/Reveal';
import { SpotlightCard } from '../ui/SpotlightCard';

interface ProjectsStatsSectionProps {
  projects: Project[];
  loading: boolean;
  onSelectProject: (project: Project) => void;
}

export const ProjectsStatsSection: React.FC<ProjectsStatsSectionProps> = ({
  projects,
  loading,
  onSelectProject,
}) => {
  const stats = useMemo(() => {
    const codeProjects = projects.filter(
      (p) =>
        p.CategorySlug === 'du-an-code' ||
        p.CategorySlug === 'thiet-ke' ||
        Boolean(p.ProjectLink)
    ).length;

    const years = new Set(
      projects.map((p) => p.EventYear ?? new Date(p.CreatedAt).getFullYear())
    );
    const locations = new Set(
      projects
        .map((p) => p.Location?.trim())
        .filter((loc): loc is string => Boolean(loc))
    );

    return [
      {
        label: 'Tổng số dự án',
        value: codeProjects,
        icon: <FolderOpenOutlined className="text-cyan-300" />,
      },
      {
        label: 'Khoảnh khắc đã lưu',
        value: projects.length,
        icon: <CameraOutlined className="text-violet-300" />,
      },
      {
        label: 'Số năm hoạt động',
        value: years.size,
        icon: <CalendarOutlined className="text-pink-300" />,
      },
      {
        label: 'Địa điểm đã qua',
        value: locations.size,
        icon: <EnvironmentOutlined className="text-amber-300" />,
      },
    ];
  }, [projects]);

  const columns: ColumnsType<Project> = [
    {
      title: 'Tên dự án',
      dataIndex: 'Title',
      key: 'Title',
      render: (title: string, record) => (
        <button
          type="button"
          onClick={() => onSelectProject(record)}
          className="cursor-pointer border-0 bg-transparent p-0 text-left font-semibold text-[#fbfaff] transition-colors hover:text-cyan-300"
        >
          {title}
        </button>
      ),
    },
    {
      title: 'Năm',
      dataIndex: 'EventYear',
      key: 'EventYear',
      width: 100,
      render: (year: number | null, record) => (
        <span className="text-[#c3bfe6]">
          {year ?? new Date(record.CreatedAt).getFullYear()}
        </span>
      ),
    },
    {
      title: 'Địa điểm',
      dataIndex: 'Location',
      key: 'Location',
      width: 180,
      render: (loc: string | null) =>
        loc ? (
          <span className="inline-flex items-center gap-1 text-xs text-[#c3bfe6]">
            <EnvironmentOutlined className="text-pink-300" />
            <span>{loc}</span>
          </span>
        ) : (
          <span className="text-xs text-[#8c85b8]">—</span>
        ),
    },
    {
      title: 'Danh mục',
      dataIndex: 'CategoryName',
      key: 'CategoryName',
      width: 150,
      render: (name: string) => (
        <Tag className="rounded-full border border-violet-400/40 bg-violet-500/20 px-2.5 py-0.5 text-cyan-300">
          {name}
        </Tag>
      ),
    },
    {
      title: 'Link dự án',
      dataIndex: 'ProjectLink',
      key: 'ProjectLink',
      width: 130,
      align: 'right',
      render: (link: string | null) =>
        link ? (
          <a
            href={link}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 rounded-full border border-violet-400/40 bg-violet-500/15 px-3 py-1 text-xs font-medium text-cyan-300 transition-colors hover:bg-violet-500/30"
          >
            <span>Mở link</span>
            <ExportOutlined />
          </a>
        ) : (
          <span className="text-xs text-[#8c85b8]">—</span>
        ),
    },
  ];

  return (
    <section id="stats" className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
      <Reveal className="mb-8">
        <p className="m-0 text-xs font-semibold uppercase tracking-widest text-cyan-300">
          Archive Metrics
        </p>
        <h2 className="m-0 mt-1.5 text-2xl font-bold tracking-tight text-[#fbfaff] sm:text-3xl">
          Thống kê &amp; Danh sách dự án
        </h2>
      </Reveal>

      {/* Quick Stats Cards with Spotlight & Animated Counter */}
      <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat, idx) => (
          <Reveal key={stat.label} delayMs={idx * 90}>
            <SpotlightCard className="rounded-2xl p-5 transition-all hover:border-violet-400/60">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-[#c3bfe6]">{stat.label}</span>
                <span className="text-lg">{stat.icon}</span>
              </div>
              <p className="m-0 mt-2 text-3xl font-extrabold tracking-tight text-[#fbfaff]">
                <AnimatedCounter value={stat.value} />
              </p>
            </SpotlightCard>
          </Reveal>
        ))}
      </div>

      {/* Read-only Cosmic Glass Table */}
      <Reveal delayMs={200}>
        <div className="cosmic-glass overflow-hidden rounded-2xl">
          <Table
            rowKey="Id"
            columns={columns}
            dataSource={projects}
            loading={loading}
            locale={{
              emptyText: (
                <span className="text-sm text-[#c3bfe6]">
                  Chưa có dữ liệu dự án trong cơ sở dữ liệu.
                </span>
              ),
            }}
            pagination={{ pageSize: 8, hideOnSinglePage: true }}
            scroll={{ x: 'max-content' }}
          />
        </div>
      </Reveal>
    </section>
  );
};
