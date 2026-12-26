import React from 'react';
import {
  CodeOutlined,
  CompassOutlined,
  FacebookOutlined,
  GithubOutlined,
  MailOutlined,
  RocketOutlined,
} from '@ant-design/icons';
import { SOCIAL_LINKS } from '../../constants/socialLinks';
import { Reveal } from '../ui/Reveal';
import { SpotlightCard } from '../ui/SpotlightCard';

const CORE_SKILLS = [
  { name: 'TypeScript', role: 'Type-safe Logic', color: 'text-cyan-300' },
  { name: 'React', role: 'Interactive UI', color: 'text-violet-300' },
  { name: 'Ant Design', role: 'Design System', color: 'text-pink-300' },
  { name: 'Node.js', role: 'RESTful APIs', color: 'text-emerald-300' },
  { name: 'SQL Server', role: 'Relational Store', color: 'text-amber-300' },
];

export const AboutSection: React.FC = () => {
  return (
    <section id="about" className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
      <Reveal className="mb-8">
        <p className="m-0 text-xs font-semibold uppercase tracking-widest text-cyan-300">
          Profile &amp; Capabilities
        </p>
        <h2 className="m-0 mt-1.5 text-2xl font-bold tracking-tight text-[#fbfaff] sm:text-3xl">
          Giới thiệu bản thân
        </h2>
      </Reveal>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Main Bio Card */}
        <Reveal delayMs={90} className="lg:col-span-7">
          <SpotlightCard className="h-full rounded-3xl p-7">
            <div className="flex h-full flex-col justify-between">
              <div>
                <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-violet-400/35 bg-violet-500/15 px-3 py-1 text-xs font-medium text-cyan-300">
                  <CompassOutlined />
                  <span>FPT University • Software Engineering</span>
                </div>

                <h3 className="m-0 text-xl font-bold text-[#fbfaff] sm:text-2xl">
                  Xin chào, mình là Long Vũ
                </h3>
                <p className="m-0 mt-3 text-sm leading-relaxed text-[#c3bfe6] sm:text-base">
                  Là một Web Developer theo đuổi sự cân bằng giữa{' '}
                  <strong className="text-[#fbfaff]">kỹ thuật hệ thống vững chắc</strong> và{' '}
                  <strong className="text-[#fbfaff]">trải nghiệm thị giác tinh tế</strong>. Mình tập trung xây dựng các ứng dụng web hiện đại với kiến trúc rõ ràng từ cơ sở dữ liệu SQL Server, Backend Node.js/Express cho đến giao diện React + TypeScript mượt mà.
                </p>

                <div className="mt-5 flex items-center gap-3">
                  <a
                    href={SOCIAL_LINKS.email}
                    title={SOCIAL_LINKS.emailLabel}
                    aria-label="Email"
                    className="cosmic-glass flex h-10 w-10 items-center justify-center rounded-xl text-base text-[var(--text-main)] transition-all hover:-translate-y-0.5 hover:border-[var(--accent)] hover:text-[var(--accent-2)] hover:shadow-[0_0_18px_var(--spotlight)]"
                  >
                    <MailOutlined />
                  </a>
                  <a
                    href={SOCIAL_LINKS.github}
                    target="_blank"
                    rel="noopener noreferrer"
                    title="GitHub"
                    aria-label="GitHub"
                    className="cosmic-glass flex h-10 w-10 items-center justify-center rounded-xl text-base text-[var(--text-main)] transition-all hover:-translate-y-0.5 hover:border-[var(--accent)] hover:text-[var(--accent-2)] hover:shadow-[0_0_18px_var(--spotlight)]"
                  >
                    <GithubOutlined />
                  </a>
                  <a
                    href={SOCIAL_LINKS.facebook}
                    target="_blank"
                    rel="noopener noreferrer"
                    title="Facebook"
                    aria-label="Facebook"
                    className="cosmic-glass flex h-10 w-10 items-center justify-center rounded-xl text-base text-[var(--text-main)] transition-all hover:-translate-y-0.5 hover:border-[var(--accent)] hover:text-[var(--accent-2)] hover:shadow-[0_0_18px_var(--spotlight)]"
                  >
                    <FacebookOutlined />
                  </a>
                </div>
              </div>

              <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="rounded-2xl border border-violet-500/25 bg-[#0a061c]/45 p-4">
                  <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-violet-300">
                    <RocketOutlined />
                    <span>Định hướng</span>
                  </div>
                  <p className="m-0 mt-1.5 text-xs leading-relaxed text-[#c3bfe6]">
                    Full-stack Product Engineering — tối ưu hiệu năng, bảo mật và cảm xúc người dùng.
                  </p>
                </div>

                <div className="rounded-2xl border border-violet-500/25 bg-[#0a061c]/45 p-4">
                  <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-pink-300">
                    <CodeOutlined />
                    <span>Sở thích sáng tạo</span>
                  </div>
                  <p className="m-0 mt-1.5 text-xs leading-relaxed text-[#c3bfe6]">
                    Nhiếp ảnh đường phố, dựng thước phim ngắn và lưu trữ ký ức theo từng hành trình.
                  </p>
                </div>
              </div>
            </div>
          </SpotlightCard>
        </Reveal>

        {/* Core Tech Stack Bento */}
        <Reveal delayMs={180} className="lg:col-span-5">
          <SpotlightCard className="h-full rounded-3xl p-7">
            <div className="flex h-full flex-col justify-between">
              <div>
                <p className="m-0 text-xs font-semibold uppercase tracking-widest text-pink-300">
                  Tech Stack
                </p>
                <h3 className="m-0 mt-1.5 text-lg font-bold text-[#fbfaff]">
                  Công nghệ cốt lõi
                </h3>
              </div>

              <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
                {CORE_SKILLS.map((skill) => (
                  <div
                    key={skill.name}
                    className="rounded-2xl border border-violet-500/25 bg-[#0a061c]/50 p-3.5 transition-all hover:border-violet-400/60 hover:bg-violet-500/10"
                  >
                    <p className={`m-0 text-sm font-bold ${skill.color}`}>{skill.name}</p>
                    <p className="m-0 mt-1 text-[11px] text-[#c3bfe6]">{skill.role}</p>
                  </div>
                ))}
              </div>
            </div>
          </SpotlightCard>
        </Reveal>
      </div>
    </section>
  );
};
