import type { FavoriteModel } from '../models/FavoriteModel';
import type { BaseResponse } from '../types/base-response';
import axiosClient from './axiosClient';

export const favoriteApi = {
  addFavorite: async (data: {
    itemId: string;
    itemType: 'Food' | 'Combo';
  }): Promise<BaseResponse<FavoriteModel>> => {
    return await axiosClient.post('/favorites', data);
  },

  deleteFavorite: async (id: string): Promise<BaseResponse<null>> => {
    return await axiosClient.delete(`/favorites/${id}`);
  },

  getMyFavorites: async (): Promise<BaseResponse<FavoriteModel[]>> => {
    return await axiosClient.get('/favorites/my-favorites');
  },
};
