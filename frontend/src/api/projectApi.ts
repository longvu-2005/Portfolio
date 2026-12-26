import axiosClient from './axiosClient';
import { Project } from '../types';

export interface ProjectQueryParams {
  categorySlug?: string;
  year?: number;
  search?: string;
}

export const projectApi = {
  async getAll(params?: ProjectQueryParams): Promise<Project[]> {
    const { data } = await axiosClient.get<Project[]>('/projects', { params });
    return data;
  },

  async getById(id: number): Promise<Project> {
    const { data } = await axiosClient.get<Project>(`/projects/${id}`);
    return data;
  },

  async create(formData: FormData): Promise<Project> {
    const { data } = await axiosClient.post<Project>('/projects', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return data;
  },

  async bulkCreateImages(
    formData: FormData
  ): Promise<{ count: number; projects: Project[] }> {
    const { data } = await axiosClient.post<{ count: number; projects: Project[] }>(
      '/projects/bulk-images',
      formData,
      {
        headers: { 'Content-Type': 'multipart/form-data' },
      }
    );
    return data;
  },

  async update(id: number, formData: FormData): Promise<Project> {
    const { data } = await axiosClient.put<Project>(`/projects/${id}`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return data;
  },

  async remove(id: number): Promise<void> {
    await axiosClient.delete(`/projects/${id}`);
  },

  async like(id: number): Promise<{ id: number; likeCount: number }> {
    const { data } = await axiosClient.post<{ id: number; likeCount: number }>(
      `/projects/${id}/like`
    );
    return data;
  },
};
