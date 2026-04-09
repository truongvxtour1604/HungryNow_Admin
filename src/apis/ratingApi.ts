import type { ComboModel } from '../models/ComboModel';
import type { FoodModel } from '../models/FoodModel';
import type {
  CreateRatingPayload,
  PendingRatingModel,
  RatingModel,
} from '../models/RatingModel';
import type { BaseResponse } from '../types/base-response';
import axiosClient from './axiosClient';

interface AvgRatingResponse {
  item: FoodModel | ComboModel;
  avgStars: number;
  totalRatings: number;
}

export const ratingApi = {
  addRating: async (
    body: CreateRatingPayload,
  ): Promise<
    BaseResponse<{
      rating: RatingModel;
      average: {
        averageStars: number;
        totalRatings: number;
      };
    }>
  > => {
    return await axiosClient.post('/ratings', body);
  },

  getRatings: async (params: {
    itemId?: string;
    itemType?: 'Food' | 'Combo';
    stars?: number;
    all?: boolean;
  }): Promise<any> => {
    const query = new URLSearchParams();

    if (params.itemId) query.append('itemId', params.itemId);
    if (params.itemType) query.append('itemType', params.itemType);

    if (params.stars !== undefined)
      query.append('stars', params.stars.toString());
    if (!params.all) {
      query.append('page', '1');
      query.append('limit', '100');
    }

    return await axiosClient.get(`/ratings?${query.toString()}`);
  },

  getAverageStars: async (params: {
    itemId: string;
    itemType: 'Food' | 'Combo';
  }): Promise<{
    success: boolean;
    data: {
      average: number;
      total: number;
    };
  }> => {
    const query = new URLSearchParams({
      itemId: params.itemId,
      itemType: params.itemType,
    });

    return await axiosClient.get(`/ratings/average?${query.toString()}`);
  },

  getAllFoodAvgStars: async (): Promise<BaseResponse<AvgRatingResponse[]>> => {
    return await axiosClient.get('/statistics/average-stars?type=Food');
  },

  getAllComboAvgStars: async (): Promise<BaseResponse<AvgRatingResponse[]>> => {
    return await axiosClient.get('/statistics/average-stars?type=Combo');
  },

  getPendingRatings: async (): Promise<BaseResponse<PendingRatingModel[]>> => {
    return await axiosClient.get('/ratings/pending-ratings');
  },

  replyRating: async (
    id: string,
    data: any,
  ): Promise<BaseResponse<RatingModel>> => {
    return await axiosClient.put(`/ratings/${id}`, data);
  },

  getRatingsByFoodId: async (
    foodId: string,
    params?: any,
  ): Promise<BaseResponse<RatingModel[]>> => {
    return await axiosClient.get(`/ratings/rating-food/${foodId}`, { params });
  },

  getRatingsByUserId: async (
    params?: any,
  ): Promise<BaseResponse<RatingModel[]>> => {
    return await axiosClient.get('/ratings/rating-user', { params });
  },
};
