import type { SizeModel } from '../models/SizeModel';
import type { BaseResponse } from '../types/base-response';
import axiosClient from './axiosClient';

export const sizeApi = {
  getSizes: async (): Promise<BaseResponse<SizeModel[]>> => {
    return await axiosClient.get('/sizes');
  },

  getSizeById: async (id: string): Promise<BaseResponse<SizeModel>> => {
    return await axiosClient.get(`/sizes/${id}`);
  },
};
