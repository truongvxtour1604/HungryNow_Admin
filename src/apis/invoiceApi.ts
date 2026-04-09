import type {
  CancelPolicyResult,
  HydratedInvoiceModel,
  NonZaloPayMethod,
} from '../models/InvoiceModel';
import type { ShippingStopRef } from '../models/PaymentIntentModel';
import type { BaseResponse } from '../types/base-response';
import axiosClient from './axiosClient';

export const invoiceApi = {
  addInvoice: async (payload: {
    cartIds: string[];
    paymentMethod: NonZaloPayMethod;
    voucherId?: string;
    note?: string;
    paymentRef?: string | null;
    shippingFee: number;
    shippingQuotationId: string;
    shippingStops: ShippingStopRef[];
  }): Promise<BaseResponse<{ invoice: HydratedInvoiceModel }>> => {
    return await axiosClient.post('/invoices', payload);
  },

  getInvoices: async (
    params?: any,
  ): Promise<BaseResponse<HydratedInvoiceModel[]>> => {
    return await axiosClient.get('/invoices', { params });
  },

  getInvoiceById: async (
    id: string,
  ): Promise<BaseResponse<HydratedInvoiceModel>> => {
    return await axiosClient.get(`/invoices/${id}`);
  },

  updatePaymentStatus: async (
    id: string,
  ): Promise<BaseResponse<HydratedInvoiceModel>> => {
    return await axiosClient.patch(`/invoices/payment/${id}`);
  },

  updateDeliveryStatus: async (
    id: string,
    status: 'processing' | 'shipping' | 'delivered',
  ): Promise<BaseResponse<HydratedInvoiceModel>> => {
    return await axiosClient.patch(`/invoices/delivery/${id}`, { status });
  },

  cancelInvoice: async (
    id: string,
  ): Promise<
    BaseResponse<HydratedInvoiceModel> & { cancelPolicy?: CancelPolicyResult }
  > => {
    return await axiosClient.patch(`/invoices/cancel/${id}`);
  },

  getDashboardInvoice: async (params?: any): Promise<BaseResponse<any>> => {
    return await axiosClient.get('/statistics/dashboard-invoice', { params });
  },

  getTopSellingFoods: async (params?: any): Promise<BaseResponse<any[]>> => {
    return await axiosClient.get('/statistics/top-selling', { params });
  },

  getOrdersAndRefundsSummary: async (
    params?: any,
  ): Promise<BaseResponse<any>> => {
    return await axiosClient.get('/statistics/orders-refunds-summary', {
      params,
    });
  },
};
