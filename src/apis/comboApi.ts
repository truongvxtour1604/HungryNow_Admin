import type { ComboModel } from '../models/ComboModel';
import type { BaseResponse, PaginatedResponse } from '../types/base-response';
import axiosClient from './axiosClient';

export const comboApi = {
  createCombo: async (data: {
    name: string;
    categoryId: string;
    price: number;
    description: string;
    image: string;
    foods: {
      foodId: string;
      quantity: number;
    }[];
  }): Promise<BaseResponse<ComboModel>> => {
    return await axiosClient.post('/combos', data);
  },

  updateCombo: async (
    id: string,
    data: {
      name?: string;
      categoryId?: string;
      price?: number;
      description?: string;
      image?: string;
      foods?: {
        foodId: string;
        quantity: number;
      }[];
      status?: 'available' | 'unavailable';
    },
  ): Promise<BaseResponse<ComboModel>> => {
    return await axiosClient.put(`/combos/${id}`, data);
  },

  getCombos: async (): Promise<BaseResponse<ComboModel[]>> => {
    return await axiosClient.get('/combos');
  },

  getPaginatedCombos: async (
    page: number,
    limit: number,
  ): Promise<PaginatedResponse<ComboModel[]>> => {
    return await axiosClient.get(`/combos?page=${page}&limit=${limit}`);
  },

  getComboByCategory: async (
    categoryId: string | null,
  ): Promise<BaseResponse<ComboModel[]>> => {
    const url = categoryId ? `/combos?categoryId=${categoryId}` : '/combos';
    return await axiosClient.get(url);
  },
};
