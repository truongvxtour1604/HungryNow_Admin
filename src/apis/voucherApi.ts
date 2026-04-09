import type { ApplyVoucherPayload, VoucherModel } from '../models/VoucherModel';
import type { BaseResponse } from '../types/base-response';
import axiosClient from './axiosClient';

export const voucherApi = {
  getVouchers: async (): Promise<BaseResponse<VoucherModel[]>> => {
    return await axiosClient.get('/vouchers');
  },

  getVoucherById: async (id: string): Promise<BaseResponse<VoucherModel>> => {
    return await axiosClient.get(`/vouchers/${id}`);
  },

  applyVoucher: async (
    payload: ApplyVoucherPayload,
  ): Promise<
    BaseResponse<{
      discount: number;
      type: VoucherModel['type'];
      remainingUsage: number | null;
    }>
  > => {
    return await axiosClient.post('/vouchers/apply', payload);
  },

  getUserVouchers: async (
    params?: any,
  ): Promise<BaseResponse<VoucherModel[]>> => {
    return await axiosClient.get('/vouchers/voucher-user', { params });
  },

  createVoucher: async (
    data: Partial<VoucherModel>,
  ): Promise<BaseResponse<VoucherModel>> => {
    return await axiosClient.post('/vouchers', data);
  },

  updateVoucher: async (
    id: string,
    data: Partial<VoucherModel>,
  ): Promise<BaseResponse<VoucherModel>> => {
    return await axiosClient.put(`/vouchers/${id}`, data);
  },

  deleteVoucher: async (id: string): Promise<BaseResponse<null>> => {
    return await axiosClient.delete(`/vouchers/${id}`);
  },
};
