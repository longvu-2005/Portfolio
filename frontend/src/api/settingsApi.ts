import axiosClient from './axiosClient';

export type ThemeMode =
  | 'violet'
  | 'crimson'
  | 'emerald'
  | 'amber'
  | 'ocean'
  | 'newyear'
  | 'tet';

export interface ThemeMessageConfig {
  enabled: boolean;
  title: string;
  icons: string;
  message: string;
  signature: string;
}

export type ThemeMessagesMap = Record<ThemeMode, ThemeMessageConfig>;

export interface ThemeMusicConfig {
  enabled: boolean;
  url: string;
  title: string;
}

export type ThemeMusicMap = Record<ThemeMode, ThemeMusicConfig>;

export interface CvInfo {
  url: string | null;
  fileName: string | null;
}

export const DEFAULT_THEME_MUSIC: ThemeMusicMap = {
  violet: { enabled: false, url: '', title: '' },
  crimson: { enabled: false, url: '', title: '' },
  emerald: { enabled: false, url: '', title: '' },
  amber: { enabled: false, url: '', title: '' },
  ocean: { enabled: false, url: '', title: '' },
  newyear: { enabled: false, url: '', title: '' },
  tet: { enabled: false, url: '', title: '' },
};

export const DEFAULT_THEME_MESSAGES: ThemeMessagesMap = {
  tet: {
    enabled: true,
    title: 'Lộc Đầu Năm Mới',
    icons: '🧧🌸🌼',
    message:
      'Chúc bạn năm mới Sức Khỏe Dồi Dào, Thân Tâm An Lạc, Mọi Sự Hanh Thông!',
    signature: '— Long Vũ • FPT University —',
  },
  newyear: {
    enabled: true,
    title: 'Happy New Year',
    icons: '✨🥂🎉',
    message:
      'Chúc bạn một năm mới rực rỡ, nhiều sức khỏe và thành công vượt bậc!',
    signature: '— Long Vũ • FPT University —',
  },
  violet: {
    enabled: false,
    title: 'Chào bạn ghé thăm',
    icons: '🌌✨',
    message: 'Chúc bạn một ngày làm việc đầy cảm hứng và sáng tạo!',
    signature: '— Long Vũ • FPT University —',
  },
  crimson: {
    enabled: false,
    title: 'Obsidian Crimson',
    icons: '🌹✨',
    message: 'Cảm ơn bạn đã ghé thăm không gian lưu giữ khoảnh khắc của mình!',
    signature: '— Long Vũ • FPT University —',
  },
  emerald: {
    enabled: false,
    title: 'Obsidian Emerald',
    icons: '🌿✨',
    message: 'Chúc bạn luôn giữ được sự bình yên và năng lượng tích cực!',
    signature: '— Long Vũ • FPT University —',
  },
  amber: {
    enabled: false,
    title: 'Warm Obsidian',
    icons: '🔥✨',
    message: 'Chúc bạn một ngày ấm áp và tràn đầy động lực!',
    signature: '— Long Vũ • FPT University —',
  },
  ocean: {
    enabled: false,
    title: 'Midnight Sapphire',
    icons: '🌊✨',
    message: 'Chúc bạn luôn vững tay lái trên mọi hành trình phía trước!',
    signature: '— Long Vũ • FPT University —',
  },
};

export const settingsApi = {
  async getTheme(): Promise<{ theme: ThemeMode; themeMusic?: ThemeMusicMap }> {
    const { data } = await axiosClient.get<{
      theme: ThemeMode;
      themeMusic?: ThemeMusicMap;
    }>('/settings/theme');
    return data;
  },

  async updateTheme(theme: ThemeMode): Promise<{ theme: ThemeMode }> {
    const { data } = await axiosClient.put<{ theme: ThemeMode }>('/settings/theme', {
      theme,
    });
    return data;
  },

  async getThemeMusic(): Promise<{ themeMusic: Partial<ThemeMusicMap> }> {
    const { data } = await axiosClient.get<{
      themeMusic: Partial<ThemeMusicMap>;
    }>('/settings/theme-music');
    return data;
  },

  async updateThemeMusic(
    themeMusic: ThemeMusicMap
  ): Promise<{ themeMusic: ThemeMusicMap }> {
    const { data } = await axiosClient.put<{ themeMusic: ThemeMusicMap }>(
      '/settings/theme-music',
      { themeMusic }
    );
    return data;
  },

  async uploadThemeMusic(
    formData: FormData
  ): Promise<{ url: string; fileName: string }> {
    const { data } = await axiosClient.post<{ url: string; fileName: string }>(
      '/settings/theme-music/upload',
      formData,
      { headers: { 'Content-Type': 'multipart/form-data' } }
    );
    return data;
  },

  async getCvInfo(): Promise<CvInfo> {
    const { data } = await axiosClient.get<CvInfo>('/settings/cv');
    return data;
  },

  async uploadCv(formData: FormData): Promise<CvInfo> {
    const { data } = await axiosClient.post<CvInfo>('/settings/cv', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return data;
  },

  async getThemeMessages(): Promise<{ messages: ThemeMessagesMap }> {
    const { data } = await axiosClient.get<{ messages: ThemeMessagesMap }>(
      '/settings/theme-messages'
    );
    return data;
  },

  async updateThemeMessages(
    messages: ThemeMessagesMap
  ): Promise<{ messages: ThemeMessagesMap }> {
    const { data } = await axiosClient.put<{ messages: ThemeMessagesMap }>(
      '/settings/theme-messages',
      { messages }
    );
    return data;
  },
};
