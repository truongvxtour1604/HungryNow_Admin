import type { AddressData, AddressModel } from '../models/AddressModel';
import type { BaseResponse } from '../types/base-response';
import axiosClient from './axiosClient';

export const addressApi = {
  getAddresses: async (): Promise<BaseResponse<AddressModel[]>> => {
    return await axiosClient.get('/addresses');
  },

  addAddress: async (
    data: AddressData,
  ): Promise<BaseResponse<AddressModel>> => {
    return await axiosClient.post('/addresses', data);
  },

  updateAddress: async (
    id: string,
    data: Partial<AddressData>,
  ): Promise<BaseResponse<AddressModel>> => {
    return await axiosClient.put(`/addresses/${id}`, data);
  },

  deleteAddress: async (id: string): Promise<BaseResponse<null>> => {
    return await axiosClient.delete(`/addresses/${id}`);
  },
};
