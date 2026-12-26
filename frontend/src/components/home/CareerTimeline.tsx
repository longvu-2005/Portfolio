import React, { useEffect, useRef, useState } from 'react';
import {
  BookOutlined,
  CodeOutlined,
  LaptopOutlined,
  TrophyOutlined,
} from '@ant-design/icons';
import { Tag } from 'antd';
import { TimelineItem } from '../../types';
import { Reveal } from '../ui/Reveal';
import { SpotlightCard } from '../ui/SpotlightCard';

interface CareerTimelineProps {
  items: TimelineItem[];
}

const DEMO_TIMELINE: TimelineItem[] = [
  {
    Id: -1,
    Period: '2023 — Hiện tại',
    Title: 'Kỹ thuật Phần mềm (Software Engineering)',
    Organization: 'Đại học FPT (FPT University)',
    Description:
      'Tập trung vào phát triển ứng dụng Web Full-stack, kiến trúc hệ thống và trải nghiệm người dùng hiện đại.',
    Skills: 'TypeScript, React, Node.js, Express, SQL Server, Ant Design',
    ItemType: 'education',
    DisplayOrder: 1,
    CreatedAt: '',
  },
  {
    Id: -2,
    Period: '2025 — 2026',
    Title: 'Full-stack Personal Portfolio & Gallery',
    Organization: 'Dự án cá nhân',
    Description:
      'Thiết kế và triển khai hệ thống Portfolio đa giao diện (Global Theme), tối ưu ảnh WebP với Sharp và SQL Server.',
    Skills: 'React, TypeScript, Tailwind CSS, Ant Design, Express, mssql',
    ItemType: 'project',
    DisplayOrder: 2,
    CreatedAt: '',
  },
];

function getItemIcon(type: string) {
  if (type === 'work') return <LaptopOutlined />;
  if (type === 'project') return <CodeOutlined />;
  if (type === 'achievement') return <TrophyOutlined />;
  return <BookOutlined />;
}

const TimelineNode: React.FC<{ item: TimelineItem; index: number }> = ({
  item,
  index,
}) => {
  const ref = useRef<HTMLDivElement | null>(null);
  const [inFocus, setInFocus] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      (entries) => {
        setInFocus(Boolean(entries[0]?.isIntersecting));
      },
      { threshold: 0.45 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const skillList = (item.Skills || '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);

  return (
    <Reveal delayMs={index * 80}>
      <div ref={ref} className="relative pl-9 sm:pl-12">
        {/* Glowing Dot on Vertical Axis */}
        <span
          className="absolute left-0 top-6 flex h-7 w-7 items-center justify-center rounded-full border text-xs transition-all duration-300 sm:h-8 sm:w-8"
          style={{
            borderColor: inFocus ? 'var(--accent-2)' : 'var(--glass-border)',
            backgroundColor: inFocus ? 'var(--accent)' : 'var(--bg-solid)',
            color: '#fbfaff',
            boxShadow: inFocus ? '0 0 18px var(--accent-2)' : 'none',
          }}
        >
          {getItemIcon(item.ItemType)}
        </span>

        <SpotlightCard
          className={`rounded-2xl p-5 transition-all duration-300 sm:p-6 ${
            inFocus ? 'border-[var(--accent)] shadow-[0_12px_36px_-14px_var(--spotlight)]' : ''
          }`}
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="rounded-full border border-[var(--glass-border)] bg-white/5 px-3 py-0.5 text-xs font-semibold text-[var(--accent-2)]">
              {item.Period}
            </span>
            <span className="text-xs font-medium text-[var(--text-muted)]">
              {item.Organization}
            </span>
          </div>

          <h3 className="m-0 mt-3 text-lg font-bold text-[var(--text-main)]">
            {item.Title}
          </h3>

          {item.Description && (
            <p className="m-0 mt-2 text-sm leading-relaxed text-[var(--text-muted)]">
              {item.Description}
            </p>
          )}

          {skillList.length > 0 && (
            <div className="mt-3.5 flex flex-wrap gap-1.5">
              {skillList.map((skill) => (
                <Tag key={skill} className="m-0 rounded-full text-[11px]">
                  {skill}
                </Tag>
              ))}
            </div>
          )}
        </SpotlightCard>
      </div>
    </Reveal>
  );
};

export const CareerTimeline: React.FC<CareerTimelineProps> = ({ items }) => {
  const displayItems = items.length > 0 ? items : DEMO_TIMELINE;

  return (
    <section id="timeline" className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
      <Reveal className="mb-8">
        <p className="m-0 text-xs font-semibold uppercase tracking-widest text-[var(--accent-2)]">
          Education &amp; Milestones
        </p>
        <h2 className="m-0 mt-1.5 text-2xl font-bold tracking-tight text-[var(--text-main)] sm:text-3xl">
          Hành trình học tập &amp; Nghề nghiệp
        </h2>
      </Reveal>

      <div className="relative space-y-6 before:absolute before:bottom-4 before:left-3.5 before:top-4 before:w-px before:bg-[var(--glass-border)] sm:before:left-4">
        {displayItems.map((item, idx) => (
          <TimelineNode key={item.Id} item={item} index={idx} />
        ))}
      </div>
    </section>
  );
};
