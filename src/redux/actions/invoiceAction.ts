import { createAsyncThunk } from '@reduxjs/toolkit';
import { invoiceApi } from '../../apis/invoiceApi';
import type {
  HydratedInvoiceModel,
  NonZaloPayMethod,
  ShippingStopRef,
  TrackingStatus,
} from '../../models/InvoiceModel';

const getErrMsg = (err: any, fallback: string) =>
  err?.response?.data?.message || err?.message || fallback;

export const fetchInvoicesThunk = createAsyncThunk<
  HydratedInvoiceModel[],
  void,
  { rejectValue: string }
>('invoices/fetchAll', async (_, { rejectWithValue }) => {
  try {
    const res = await invoiceApi.getInvoices();
    return res.data;
  } catch (err: any) {
    return rejectWithValue(getErrMsg(err, 'Failed to fetch invoices'));
  }
});

export const fetchInvoiceByIdThunk = createAsyncThunk<
  HydratedInvoiceModel,
  string,
  { rejectValue: string }
>('invoices/fetchById', async (invoiceId, { rejectWithValue }) => {
  try {
    const res = await invoiceApi.getInvoiceById(invoiceId);
    return res.data;
  } catch (err: any) {
    return rejectWithValue(getErrMsg(err, 'Failed to fetch invoice details'));
  }
});

export const addInvoiceThunk = createAsyncThunk<
  { invoice: HydratedInvoiceModel },
  {
    cartIds: string[];
    paymentMethod: NonZaloPayMethod;
    voucherId?: string;
    paymentRef?: string | null;
    shippingFee: number;
    note?: string;
    shippingQuotationId: string;
    shippingStops: ShippingStopRef[];
  },
  { rejectValue: string }
>('invoices/create', async (payload, { rejectWithValue }) => {
  try {
    if ((payload as any).paymentMethod === 'ZaloPay') {
      throw new Error('Use ZaloPay Payment Intent flow instead of /invoices.');
    }
    const res = await invoiceApi.addInvoice(payload);
    return res.data;
  } catch (err: any) {
    return rejectWithValue(getErrMsg(err, 'Failed to create invoice'));
  }
});

export const updateInvoicePaymentStatusThunk = createAsyncThunk<
  HydratedInvoiceModel,
  string,
  { rejectValue: string }
>('invoices/updatePaymentStatus', async (invoiceId, { rejectWithValue }) => {
  try {
    const res = await invoiceApi.updatePaymentStatus(invoiceId);
    return res.data;
  } catch (err: any) {
    return rejectWithValue(getErrMsg(err, 'Failed to update payment status'));
  }
});

export type UpdatableDeliveryStatus = 'processing' | 'shipping' | 'delivered';

export const updateDeliveryStatusThunk = createAsyncThunk<
  HydratedInvoiceModel,
  { id: string; status: UpdatableDeliveryStatus },
  { rejectValue: string }
>(
  'invoices/updateDeliveryStatus',
  async ({ id, status }, { rejectWithValue }) => {
    try {
      const res = await invoiceApi.updateDeliveryStatus(id, status);
      return res.data;
    } catch (err: any) {
      return rejectWithValue(
        getErrMsg(err, 'Failed to update delivery status'),
      );
    }
  },
);

export const cancelInvoiceThunk = createAsyncThunk<
  HydratedInvoiceModel,
  string,
  { rejectValue: string }
>('invoices/cancel', async (invoiceId, { rejectWithValue }) => {
  try {
    const res = await invoiceApi.cancelInvoice(invoiceId);
    return res.data;
  } catch (err: any) {
    return rejectWithValue(getErrMsg(err, 'Failed to cancel invoice'));
  }
});

export const fetchDashboardInvoiceThunk = createAsyncThunk<
  any,
  any | undefined,
  { rejectValue: string }
>('invoices/fetchDashboardInvoice', async (params, { rejectWithValue }) => {
  try {
    const res = await invoiceApi.getDashboardInvoice(params);
    return res;
  } catch (err: any) {
    return rejectWithValue(getErrMsg(err, 'Failed to fetch dashboard invoice'));
  }
});

export const fetchTopSellingFoodsThunk = createAsyncThunk<
  any[],
  any | undefined,
  { rejectValue: string }
>('invoices/fetchTopSellingFoods', async (params, { rejectWithValue }) => {
  try {
    const res = await invoiceApi.getTopSellingFoods(params);
    return res.data;
  } catch (err: any) {
    return rejectWithValue(getErrMsg(err, 'Failed to fetch top selling foods'));
  }
});

export const fetchOrdersAndRefundsSummaryThunk = createAsyncThunk<
  any,
  any | undefined,
  { rejectValue: string }
>(
  'invoices/fetchOrdersAndRefundsSummary',
  async (params, { rejectWithValue }) => {
    try {
      const res = await invoiceApi.getOrdersAndRefundsSummary(params);
      return res.data;
    } catch (err: any) {
      return rejectWithValue(
        getErrMsg(err, 'Failed to fetch orders & refunds summary'),
      );
    }
  },
);
