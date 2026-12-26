import axiosClient from './axiosClient';
import { GuestbookEntry } from '../types';

export const guestbookApi = {
  async getApproved(): Promise<GuestbookEntry[]> {
    const { data } = await axiosClient.get<GuestbookEntry[]>('/guestbook');
    return data;
  },

  async submit(payload: {
    authorName: string;
    message: string;
  }): Promise<GuestbookEntry> {
    const { data } = await axiosClient.post<GuestbookEntry>('/guestbook', payload);
    return data;
  },

  async getAllAdmin(): Promise<GuestbookEntry[]> {
    const { data } = await axiosClient.get<GuestbookEntry[]>('/guestbook/admin');
    return data;
  },

  async toggleApprove(id: number): Promise<GuestbookEntry> {
    const { data } = await axiosClient.put<GuestbookEntry>(
      `/guestbook/${id}/approve`
    );
    return data;
  },

  async remove(id: number): Promise<void> {
    await axiosClient.delete(`/guestbook/${id}`);
  },
};
