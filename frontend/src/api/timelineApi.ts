import axiosClient from './axiosClient';
import { TimelineItem } from '../types';

export interface TimelinePayload {
  period: string;
  title: string;
  organization: string;
  description?: string;
  skills?: string;
  itemType?: string;
  displayOrder?: number;
}

export const timelineApi = {
  async getAll(): Promise<TimelineItem[]> {
    const { data } = await axiosClient.get<TimelineItem[]>('/timeline');
    return data;
  },

  async create(payload: TimelinePayload): Promise<TimelineItem> {
    const { data } = await axiosClient.post<TimelineItem>('/timeline', payload);
    return data;
  },

  async update(id: number, payload: TimelinePayload): Promise<TimelineItem> {
    const { data } = await axiosClient.put<TimelineItem>(`/timeline/${id}`, payload);
    return data;
  },

  async remove(id: number): Promise<void> {
    await axiosClient.delete(`/timeline/${id}`);
  },
};
