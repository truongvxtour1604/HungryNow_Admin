import type { FoodModel } from '../models/FoodModel';
import type { SearchItem } from '../models/SearchModel';
import type { BaseResponse, PaginatedResponse } from '../types/base-response';
import axiosClient from './axiosClient';

export const foodApi = {
  createFood: async (data: {
    name: string;
    quantity: number;
    categoryId: string;
    image: string;
    description: string;
  }): Promise<BaseResponse<FoodModel>> => {
    return await axiosClient.post('/foods', data);
  },

  updateFood: async (
    id: string,
    data: {
      name: string;
      quantity: number;
      categoryId: string;
      image: string;
      description: string;
      status: 'available' | 'unavailable';
    },
  ): Promise<BaseResponse<FoodModel>> => {
    return await axiosClient.put(`/foods/${id}`, data);
  },

  getFoods: async (): Promise<BaseResponse<FoodModel[]>> => {
    return await axiosClient.get('/foods');
  },

  getFoodsByCategory: async (
    categoryId: string | null,
  ): Promise<BaseResponse<FoodModel[]>> => {
    const url = categoryId ? `/foods?categoryId=${categoryId}` : '/foods';
    return await axiosClient.get(url);
  },

  getPaginatedFoods: async (
    page: number,
    limit: number,
  ): Promise<PaginatedResponse<FoodModel[]>> => {
    return await axiosClient.get(`/foods?page=${page}&limit=${limit}`);
  },

  searchFoodsAndCombos: async (params: {
    name?: string;
    categoryId?: string;
    sizeId?: string;
    minStars?: number;
    status?: 'available' | 'unavailable';
    type?: 'Food' | 'Combo' | 'All';
    sort?:
      | '-createdAt'
      | 'createdAt'
      | '-rating'
      | 'rating'
      | '-price'
      | 'price';
    page?: number;
    limit?: number;
  }): Promise<PaginatedResponse<SearchItem[]>> => {
    return await axiosClient.get('/foods/search', { params });
  },
};
