import React from 'react';
import {
  FacebookOutlined,
  GithubOutlined,
  MailOutlined,
} from '@ant-design/icons';
import { SOCIAL_LINKS } from '../../constants/socialLinks';

export const Footer: React.FC = () => {
  return (
    <footer
      id="contact"
      className="border-t border-[var(--glass-border)] bg-transparent"
    >
      {/* End Call-To-Action (.end) with Grid Mask & Rotating .bm Glow */}
      <div className="end mx-auto flex max-w-6xl flex-col items-center justify-center px-4 py-20 text-center sm:px-6">
        <div className="bm" aria-hidden="true" />

        <p className="relative z-10 m-0 text-xs font-semibold uppercase tracking-widest text-[var(--accent-2)]">
          Let&apos;s Build Something Memorable
        </p>
        <h2 className="relative z-10 m-0 mt-3 text-3xl font-extrabold tracking-tight text-[var(--text-main)] sm:text-4xl">
          Kết nối cùng <span className="animate-cosmic-text">Long Vũ</span>
        </h2>
        <p className="relative z-10 m-0 mt-3 max-w-md text-sm leading-relaxed text-[var(--text-muted)]">
          Sẵn sàng trao đổi về phát triển Web, UI/UX hiện đại hoặc các dự án sáng tạo mới.
        </p>

        {/* 3 Official Contact Cards/Buttons */}
        <div className="relative z-10 mt-8 grid w-full max-w-3xl grid-cols-1 gap-3.5 sm:grid-cols-3">
          <a
            href={SOCIAL_LINKS.email}
            className="cosmic-glass group flex items-center gap-3 rounded-2xl px-4 py-3.5 text-left transition-all hover:-translate-y-0.5 hover:border-[var(--accent)] hover:shadow-[0_0_24px_var(--spotlight)]"
          >
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/10 text-lg text-[var(--accent-2)] transition-transform group-hover:scale-105">
              <MailOutlined />
            </span>
            <div className="min-w-0">
              <p className="m-0 text-xs font-semibold text-[var(--text-main)]">Email</p>
              <p className="m-0 mt-0.5 truncate text-[11px] text-[var(--text-muted)]">
                {SOCIAL_LINKS.emailLabel}
              </p>
            </div>
          </a>

          <a
            href={SOCIAL_LINKS.github}
            target="_blank"
            rel="noopener noreferrer"
            className="cosmic-glass group flex items-center gap-3 rounded-2xl px-4 py-3.5 text-left transition-all hover:-translate-y-0.5 hover:border-[var(--accent)] hover:shadow-[0_0_24px_var(--spotlight)]"
          >
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/10 text-lg text-[var(--accent)] transition-transform group-hover:scale-105">
              <GithubOutlined />
            </span>
            <div className="min-w-0">
              <p className="m-0 text-xs font-semibold text-[var(--text-main)]">GitHub</p>
              <p className="m-0 mt-0.5 truncate text-[11px] text-[var(--text-muted)]">
                {SOCIAL_LINKS.githubLabel}
              </p>
            </div>
          </a>

          <a
            href={SOCIAL_LINKS.facebook}
            target="_blank"
            rel="noopener noreferrer"
            className="cosmic-glass group flex items-center gap-3 rounded-2xl px-4 py-3.5 text-left transition-all hover:-translate-y-0.5 hover:border-[var(--accent)] hover:shadow-[0_0_24px_var(--spotlight)]"
          >
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/10 text-lg text-[var(--accent-2)] transition-transform group-hover:scale-105">
              <FacebookOutlined />
            </span>
            <div className="min-w-0">
              <p className="m-0 text-xs font-semibold text-[var(--text-main)]">
                Facebook
              </p>
              <p className="m-0 mt-0.5 truncate text-[11px] text-[var(--text-muted)]">
                {SOCIAL_LINKS.facebookLabel}
              </p>
            </div>
          </a>
        </div>
      </div>

      {/* Bottom Copyright Bar */}
      <div className="border-t border-white/10 bg-black/35 py-7 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-4 text-sm text-[var(--text-muted)] sm:flex-row sm:px-6">
          <p className="m-0 font-medium">© 2026 Long Vu - FPT University</p>

          <div className="flex flex-wrap items-center justify-center gap-4 sm:gap-5">
            <a
              href={SOCIAL_LINKS.email}
              className="inline-flex items-center gap-1.5 text-[var(--text-muted)] transition-colors hover:text-[var(--accent-2)]"
            >
              <MailOutlined />
              <span>Email</span>
            </a>
            <span className="opacity-30">•</span>
            <a
              href={SOCIAL_LINKS.github}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-[var(--text-muted)] transition-colors hover:text-[var(--accent)]"
            >
              <GithubOutlined />
              <span>GitHub</span>
            </a>
            <span className="opacity-30">•</span>
            <a
              href={SOCIAL_LINKS.facebook}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-[var(--text-muted)] transition-colors hover:text-[var(--accent-2)]"
            >
              <FacebookOutlined />
              <span>Facebook</span>
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
};
