import axiosClient from './axiosClient';

export interface MusicTrack {
  id: number;
  title: string;
  fileUrl: string;
  storagePath: string | null;
  createdAt: string;
}

export const musicApi = {
  async getAll(): Promise<MusicTrack[]> {
    const { data } = await axiosClient.get<MusicTrack[]>('/music');
    return data;
  },

  async upload(formData: FormData): Promise<MusicTrack> {
    const { data } = await axiosClient.post<MusicTrack>('/music/upload', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return data;
  },

  async remove(id: number): Promise<void> {
    await axiosClient.delete(`/music/${id}`);
  },
};
