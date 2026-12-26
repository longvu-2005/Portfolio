import React, { useState } from 'react';
import { CloseOutlined, MenuOutlined } from '@ant-design/icons';
import { Drawer } from 'antd';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const NAV_LINKS = [
  { href: '#reels', label: 'Thước phim' },
  { href: '#about', label: 'Giới thiệu' },
  { href: '#orbit', label: 'Khoảnh khắc' },
  { href: '#stats', label: 'Dự án' },
  { href: '#contact', label: 'Liên hệ' },
];

export const Navbar: React.FC = () => {
  const { isAuthenticated } = useAuth();
  const [drawerOpen, setDrawerOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 border-b border-violet-500/25 bg-[#0a061c]/65 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
        <div className="flex items-center gap-3">
          {/* Hidden Admin Entry on LV Logo */}
          <Link
            to={isAuthenticated ? '/admin' : '/login'}
            title="Long Vũ"
            className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-violet-500 via-fuchsia-500 to-cyan-400 text-xs font-extrabold text-[#fbfaff] shadow-lg shadow-violet-500/30 transition-transform hover:scale-105"
          >
            LV
          </Link>

          <a
            href="#reels"
            className="bg-gradient-to-r from-[#fbfaff] to-[#c3bfe6] bg-clip-text text-base font-bold tracking-tight text-transparent transition-opacity hover:opacity-90"
          >
            Long Vũ
          </a>
        </div>

        {/* Desktop Navigation */}
        <nav className="hidden items-center gap-7 text-sm font-medium text-[#c3bfe6] md:flex">
          {NAV_LINKS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="transition-colors hover:text-[#fbfaff]"
            >
              {item.label}
            </a>
          ))}
        </nav>

        {/* Mobile Menu Button */}
        <button
          type="button"
          aria-label="Mở menu điều hướng"
          onClick={() => setDrawerOpen(true)}
          className="cosmic-glass flex h-10 w-10 items-center justify-center rounded-xl text-[#fbfaff] md:hidden"
        >
          <MenuOutlined />
        </button>
      </div>

      {/* Mobile Cosmic Violet Drawer */}
      <Drawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        placement="right"
        width={260}
        closeIcon={<CloseOutlined className="text-[#c3bfe6]" />}
        title={
          <span className="bg-gradient-to-r from-[#fbfaff] to-cyan-300 bg-clip-text text-sm font-bold text-transparent">
            Long Vũ
          </span>
        }
        styles={{
          mask: {
            backdropFilter: 'blur(6px)',
            backgroundColor: 'rgba(10, 6, 28, 0.65)',
          },
          header: {
            backgroundColor: '#120b2e',
            borderBottom: '1px solid rgba(139, 92, 246, 0.25)',
          },
          body: {
            backgroundColor: '#0d0824',
            padding: '20px',
          },
        }}
      >
        <nav className="flex flex-col gap-3">
          {NAV_LINKS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              onClick={() => setDrawerOpen(false)}
              className="cosmic-glass rounded-xl px-4 py-3 text-sm font-medium text-[#fbfaff] transition-colors hover:border-violet-400/60"
            >
              {item.label}
            </a>
          ))}
        </nav>
      </Drawer>
    </header>
  );
};
