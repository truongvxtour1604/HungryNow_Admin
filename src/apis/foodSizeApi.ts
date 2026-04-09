import type { FoodSizeModel } from '../models/FoodSizeModel';
import type { BaseResponse } from '../types/base-response';
import axiosClient from './axiosClient';

export const foodSizeApi = {
  createFoodSize: async (data: {
    foodId: string;
    sizeId: string;
    price: number;
  }): Promise<BaseResponse<FoodSizeModel>> => {
    return await axiosClient.post('/food-sizes', data);
  },

  updateFoodSize: async (
    id: string,
    data: {
      foodId: string;
      sizeId: string;
      price: number;
    },
  ): Promise<BaseResponse<FoodSizeModel>> => {
    return await axiosClient.put(`/food-sizes/${id}`, data);
  },

  getFoodSizes: async (): Promise<BaseResponse<FoodSizeModel[]>> => {
    return await axiosClient.get('/food-sizes');
  },

  getFoodSizesByFoodId: async (
    foodId: string,
  ): Promise<BaseResponse<FoodSizeModel[]>> => {
    return await axiosClient.get('/food-sizes', {
      params: { foodId },
    });
  },
};
