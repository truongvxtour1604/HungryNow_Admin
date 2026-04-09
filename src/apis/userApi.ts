import type { UserModel } from '../models/UserModel';
import type { BaseResponse } from '../types/base-response';
import axiosClient from './axiosClient';

export const userApi = {
  getProfile: async (): Promise<BaseResponse<UserModel>> => {
    return await axiosClient.get('/users/profile');
  },

  updateProfile: async (
    data: Partial<UserModel>,
  ): Promise<BaseResponse<UserModel>> => {
    return await axiosClient.put('/users/profile', data);
  },

  confirmPhoneVerification: async (
    idToken: string,
  ): Promise<BaseResponse<null>> => {
    return await axiosClient.post('/users/verify-phone', { idToken });
  },

  changePassword: async (data: {
    currentPassword: string;
    newPassword: string;
  }): Promise<BaseResponse<null>> => {
    return await axiosClient.put('/users/change-password', data);
  },

  getUsersByRole: async (
    role: string,
    params?: Record<string, any>,
  ): Promise<BaseResponse<UserModel[]>> => {
    return await axiosClient.get(`/users/role/${encodeURIComponent(role)}`, {
      params,
    });
  },

  toggleBlockUser: async (
    userId: string,
    isBlocked: boolean,
  ): Promise<BaseResponse<null>> => {
    return await axiosClient.patch(`/users/${userId}/block`, { isBlocked });
  },

  createEmployee: async (
    payload: Partial<UserModel>,
  ): Promise<BaseResponse<UserModel>> => {
    return await axiosClient.post('/users/add-employee', payload);
  },

  updateEmployee: async (
    id: string,
    payload: Partial<UserModel>,
  ): Promise<BaseResponse<UserModel>> => {
    return await axiosClient.put(`/users/${id}`, payload);
  },
};
