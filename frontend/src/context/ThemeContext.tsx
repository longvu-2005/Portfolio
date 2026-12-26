import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  DEFAULT_THEME_MESSAGES,
  DEFAULT_THEME_MUSIC,
  settingsApi,
  ThemeMessagesMap,
  ThemeMode,
  ThemeMusicMap,
} from '../api/settingsApi';

const VALID_THEMES = new Set<ThemeMode>([
  'violet',
  'crimson',
  'emerald',
  'amber',
  'ocean',
  'newyear',
  'tet',
]);

interface ThemeContextValue {
  theme: ThemeMode;
  setTheme: (nextTheme: ThemeMode) => void;
  saveGlobalTheme: (nextTheme: ThemeMode) => Promise<void>;
  savingTheme: boolean;
  themeMessages: ThemeMessagesMap;
  saveThemeMessages: (nextMessages: ThemeMessagesMap) => Promise<void>;
  savingMessages: boolean;
  themeMusic: ThemeMusicMap;
  saveThemeMusic: (nextMusic: ThemeMusicMap) => Promise<void>;
  refreshThemeMusic: () => Promise<void>;
  savingMusic: boolean;
}

const ThemeContext = createContext<ThemeContextValue | undefined>(undefined);

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [theme, setThemeState] = useState<ThemeMode>('violet');
  const [savingTheme, setSavingTheme] = useState(false);
  const [themeMessages, setThemeMessages] = useState<ThemeMessagesMap>(
    DEFAULT_THEME_MESSAGES
  );
  const [savingMessages, setSavingMessages] = useState(false);
  const [themeMusic, setThemeMusic] = useState<ThemeMusicMap>(DEFAULT_THEME_MUSIC);
  const [savingMusic, setSavingMusic] = useState(false);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  useEffect(() => {
    Promise.all([
      settingsApi.getTheme().catch(() => null),
      settingsApi.getThemeMessages().catch(() => null),
      settingsApi.getThemeMusic().catch(() => null),
    ]).then(([themeRes, msgRes, musicRes]) => {
      if (themeRes && VALID_THEMES.has(themeRes.theme)) {
        setThemeState(themeRes.theme);
        document.documentElement.setAttribute('data-theme', themeRes.theme);
      }
      if (musicRes?.themeMusic) {
        setThemeMusic({ ...DEFAULT_THEME_MUSIC, ...musicRes.themeMusic });
      } else if (themeRes?.themeMusic) {
        setThemeMusic({ ...DEFAULT_THEME_MUSIC, ...themeRes.themeMusic });
      }
      if (msgRes?.messages) {
        setThemeMessages({ ...DEFAULT_THEME_MESSAGES, ...msgRes.messages });
      }
    });
  }, []);

  const setTheme = (nextTheme: ThemeMode) => {
    setThemeState(nextTheme);
    document.documentElement.setAttribute('data-theme', nextTheme);
  };

  const saveGlobalTheme = async (nextTheme: ThemeMode) => {
    const previous = theme;
    setTheme(nextTheme);
    setSavingTheme(true);
    try {
      const res = await settingsApi.updateTheme(nextTheme);
      setTheme(res.theme);
    } catch (error) {
      setTheme(previous);
      throw error;
    } finally {
      setSavingTheme(false);
    }
  };

  const saveThemeMessages = async (nextMessages: ThemeMessagesMap) => {
    setSavingMessages(true);
    try {
      const res = await settingsApi.updateThemeMessages(nextMessages);
      setThemeMessages({ ...DEFAULT_THEME_MESSAGES, ...res.messages });
    } finally {
      setSavingMessages(false);
    }
  };

  const saveThemeMusic = async (nextMusic: ThemeMusicMap) => {
    setSavingMusic(true);
    try {
      const res = await settingsApi.updateThemeMusic(nextMusic);
      setThemeMusic({ ...DEFAULT_THEME_MUSIC, ...res.themeMusic });
    } finally {
      setSavingMusic(false);
    }
  };

  const refreshThemeMusic = async () => {
    try {
      const res = await settingsApi.getThemeMusic();
      setThemeMusic({ ...DEFAULT_THEME_MUSIC, ...res.themeMusic });
    } catch {
      // Ignore refresh error
    }
  };

  return (
    <ThemeContext.Provider
      value={{
        theme,
        setTheme,
        saveGlobalTheme,
        savingTheme,
        themeMessages,
        saveThemeMessages,
        savingMessages,
        themeMusic,
        saveThemeMusic,
        refreshThemeMusic,
        savingMusic,
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
};

export function useTheme(): ThemeContextValue {
  const ctx = useContext(ThemeContext);
  if (!ctx) {
    throw new Error('useTheme must be used within ThemeProvider');
  }
  return ctx;
}
