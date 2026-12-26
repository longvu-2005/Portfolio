import axiosClient from './axiosClient';
import { Category } from '../types';

export const categoryApi = {
  async getAll(): Promise<Category[]> {
    const { data } = await axiosClient.get<Category[]>('/categories');
    return data;
  },
};
