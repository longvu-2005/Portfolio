import axiosClient from './axiosClient';
import { LoginResponse, User } from '../types';

export interface AdminAccount {
  Id: number;
  Username: string;
  FullName: string;
  CreatedAt: string;
}

export const authApi = {
  async login(username: string, password: string): Promise<LoginResponse> {
    const { data } = await axiosClient.post<LoginResponse>('/auth/login', {
      username,
      password,
    });
    return data;
  },

  async getMe(): Promise<{ user: User }> {
    const { data } = await axiosClient.get<{ user: User }>('/auth/me');
    return data;
  },

  async getUsers(): Promise<AdminAccount[]> {
    const { data } = await axiosClient.get<AdminAccount[]>('/auth/users');
    return data;
  },

  async createUser(payload: {
    username: string;
    password: string;
    fullName: string;
  }): Promise<AdminAccount> {
    const { data } = await axiosClient.post<AdminAccount>('/auth/users', payload);
    return data;
  },

  async changePassword(payload: {
    currentPassword: string;
    newPassword: string;
  }): Promise<{ message: string }> {
    const { data } = await axiosClient.put<{ message: string }>(
      '/auth/change-password',
      payload
    );
    return data;
  },
};
