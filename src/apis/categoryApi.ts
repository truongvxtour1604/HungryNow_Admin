import type { CategoryModel } from '../models/CategoryModel';
import type { ComboModel } from '../models/ComboModel';
import type { FoodModel } from '../models/FoodModel';
import type { BaseResponse } from '../types/base-response';
import axiosClient from './axiosClient';

export const categoryApi = {
  getCategories: async (): Promise<BaseResponse<CategoryModel[]>> => {
    return await axiosClient.get('/categories');
  },

  getFoodsAndCombosByCategory: async (
    categoryId: string,
    page: number = 1,
    limit: number = 20,
  ): Promise<BaseResponse<{ foods: FoodModel[]; combos: ComboModel[] }>> => {
    return await axiosClient.get(`/categories/${categoryId}/foods-combos`, {
      params: { page, limit },
    });
  },
};
