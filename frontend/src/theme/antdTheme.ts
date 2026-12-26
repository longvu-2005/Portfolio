import { ThemeConfig, theme } from 'antd';
import { ThemeMode } from '../api/settingsApi';

interface PaletteSpec {
  colorPrimary: string;
  colorPrimaryHover: string;
  colorPrimaryActive: string;
  colorInfo: string;
  colorBgBase: string;
  colorBgContainer: string;
  colorBgElevated: string;
  colorBorder: string;
  colorBorderSecondary: string;
  colorText: string;
  colorTextSecondary: string;
  colorTextTertiary: string;
  hoverBg: string;
  inputBg: string;
  selectedBg: string;
}

const PALETTES: Record<ThemeMode, PaletteSpec> = {
  violet: {
    colorPrimary: '#8b5cf6',
    colorPrimaryHover: '#7c3aed',
    colorPrimaryActive: '#6d28d9',
    colorInfo: '#22e4ff',
    colorBgBase: '#0d0924',
    colorBgContainer: 'rgba(22, 15, 56, 0.72)',
    colorBgElevated: '#17103b',
    colorBorder: 'rgba(139, 92, 246, 0.3)',
    colorBorderSecondary: 'rgba(139, 92, 246, 0.2)',
    colorText: '#fbfaff',
    colorTextSecondary: '#c3bfe6',
    colorTextTertiary: '#8c85b8',
    hoverBg: 'rgba(139, 92, 246, 0.16)',
    inputBg: 'rgba(13, 9, 36, 0.65)',
    selectedBg: 'rgba(139, 92, 246, 0.28)',
  },
  crimson: {
    colorPrimary: '#e11d48',
    colorPrimaryHover: '#be123c',
    colorPrimaryActive: '#9f1239',
    colorInfo: '#fb7185',
    colorBgBase: '#0a0607',
    colorBgContainer: 'rgba(28, 10, 15, 0.76)',
    colorBgElevated: '#1c0a0f',
    colorBorder: 'rgba(225, 29, 72, 0.32)',
    colorBorderSecondary: 'rgba(225, 29, 72, 0.2)',
    colorText: '#fff1f2',
    colorTextSecondary: '#e2b8c0',
    colorTextTertiary: '#9e707a',
    hoverBg: 'rgba(225, 29, 72, 0.16)',
    inputBg: 'rgba(10, 6, 7, 0.68)',
    selectedBg: 'rgba(225, 29, 72, 0.28)',
  },
  emerald: {
    colorPrimary: '#10b981',
    colorPrimaryHover: '#059669',
    colorPrimaryActive: '#047857',
    colorInfo: '#34d399',
    colorBgBase: '#040d0a',
    colorBgContainer: 'rgba(8, 28, 20, 0.76)',
    colorBgElevated: '#081e16',
    colorBorder: 'rgba(16, 185, 129, 0.32)',
    colorBorderSecondary: 'rgba(16, 185, 129, 0.2)',
    colorText: '#ecfdf5',
    colorTextSecondary: '#a7f3d0',
    colorTextTertiary: '#6ee7b7',
    hoverBg: 'rgba(16, 185, 129, 0.16)',
    inputBg: 'rgba(4, 13, 10, 0.68)',
    selectedBg: 'rgba(16, 185, 129, 0.28)',
  },
  amber: {
    colorPrimary: '#f59e0b',
    colorPrimaryHover: '#d97706',
    colorPrimaryActive: '#b45309',
    colorInfo: '#fde68a',
    colorBgBase: '#0c0905',
    colorBgContainer: 'rgba(28, 20, 8, 0.76)',
    colorBgElevated: '#1d1407',
    colorBorder: 'rgba(245, 158, 11, 0.32)',
    colorBorderSecondary: 'rgba(245, 158, 11, 0.2)',
    colorText: '#fffbeb',
    colorTextSecondary: '#fde68a',
    colorTextTertiary: '#d97706',
    hoverBg: 'rgba(245, 158, 11, 0.16)',
    inputBg: 'rgba(12, 9, 5, 0.68)',
    selectedBg: 'rgba(245, 158, 11, 0.28)',
  },
  ocean: {
    colorPrimary: '#3b82f6',
    colorPrimaryHover: '#2563eb',
    colorPrimaryActive: '#1d4ed8',
    colorInfo: '#22d3ee',
    colorBgBase: '#040a14',
    colorBgContainer: 'rgba(10, 24, 48, 0.76)',
    colorBgElevated: '#0a1932',
    colorBorder: 'rgba(59, 130, 246, 0.34)',
    colorBorderSecondary: 'rgba(59, 130, 246, 0.2)',
    colorText: '#eff6ff',
    colorTextSecondary: '#bfdbfe',
    colorTextTertiary: '#60a5fa',
    hoverBg: 'rgba(59, 130, 246, 0.16)',
    inputBg: 'rgba(4, 10, 20, 0.68)',
    selectedBg: 'rgba(59, 130, 246, 0.28)',
  },
  newyear: {
    colorPrimary: '#fbbf24',
    colorPrimaryHover: '#f59e0b',
    colorPrimaryActive: '#d97706',
    colorInfo: '#38bdf8',
    colorBgBase: '#070914',
    colorBgContainer: 'rgba(20, 18, 12, 0.78)',
    colorBgElevated: '#12131f',
    colorBorder: 'rgba(251, 191, 36, 0.34)',
    colorBorderSecondary: 'rgba(251, 191, 36, 0.2)',
    colorText: '#f8fafc',
    colorTextSecondary: '#fde68a',
    colorTextTertiary: '#94a3b8',
    hoverBg: 'rgba(251, 191, 36, 0.16)',
    inputBg: 'rgba(7, 9, 20, 0.72)',
    selectedBg: 'rgba(251, 191, 36, 0.25)',
  },
  tet: {
    colorPrimary: '#ef4444',
    colorPrimaryHover: '#dc2626',
    colorPrimaryActive: '#b91c1c',
    colorInfo: '#fde047',
    colorBgBase: '#1a0508',
    colorBgContainer: 'rgba(45, 9, 15, 0.78)',
    colorBgElevated: '#2a070d',
    colorBorder: 'rgba(245, 158, 11, 0.36)',
    colorBorderSecondary: 'rgba(239, 68, 68, 0.25)',
    colorText: '#fffbeb',
    colorTextSecondary: '#fde68a',
    colorTextTertiary: '#fca5a5',
    hoverBg: 'rgba(239, 68, 68, 0.18)',
    inputBg: 'rgba(26, 5, 8, 0.72)',
    selectedBg: 'rgba(239, 68, 68, 0.28)',
  },
};

export function getAntdTheme(mode: ThemeMode): ThemeConfig {
  const p = PALETTES[mode] ?? PALETTES.violet;

  return {
    algorithm: theme.darkAlgorithm,
    token: {
      colorPrimary: p.colorPrimary,
      colorInfo: p.colorInfo,
      colorSuccess: '#10b981',
      colorWarning: '#f59e0b',
      colorError: '#f43f5e',
      colorBgBase: p.colorBgBase,
      colorBgContainer: p.colorBgContainer,
      colorBgElevated: p.colorBgElevated,
      colorBorder: p.colorBorder,
      colorBorderSecondary: p.colorBorderSecondary,
      colorText: p.colorText,
      colorTextSecondary: p.colorTextSecondary,
      colorTextTertiary: p.colorTextTertiary,
      borderRadius: 14,
      borderRadiusLG: 18,
      borderRadiusSM: 10,
      fontFamily: "'Inter', system-ui, -apple-system, BlinkMacSystemFont, sans-serif",
      controlHeight: 42,
    },
    components: {
      Button: {
        colorPrimary: p.colorPrimary,
        colorPrimaryHover: p.colorPrimaryHover,
        colorPrimaryActive: p.colorPrimaryActive,
        primaryColor: '#fbfaff',
        defaultBg: 'rgba(255, 255, 255, 0.06)',
        defaultBorderColor: p.colorBorder,
        defaultColor: p.colorText,
        defaultHoverBg: p.hoverBg,
        defaultHoverBorderColor: p.colorPrimary,
        defaultHoverColor: '#fbfaff',
        fontWeight: 500,
      },
      Modal: {
        contentBg: p.colorBgElevated,
        headerBg: p.colorBgElevated,
        footerBg: p.colorBgElevated,
        titleColor: p.colorText,
      },
      Table: {
        colorBgContainer: 'transparent',
        headerBg: p.hoverBg,
        headerColor: p.colorTextSecondary,
        rowHoverBg: p.hoverBg,
        borderColor: p.colorBorderSecondary,
      },
      Input: {
        colorBgContainer: p.inputBg,
        activeBorderColor: p.colorInfo,
        hoverBorderColor: p.colorPrimary,
      },
      Select: {
        colorBgContainer: p.inputBg,
        optionSelectedBg: p.selectedBg,
      },
      Tag: {
        defaultBg: p.hoverBg,
        defaultColor: p.colorText,
      },
    },
  };
}
