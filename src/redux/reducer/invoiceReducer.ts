import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { HydratedInvoiceModel } from '../../models/InvoiceModel';
import {
  fetchInvoicesThunk,
  fetchInvoiceByIdThunk,
  addInvoiceThunk,
  updateInvoicePaymentStatusThunk,
  updateDeliveryStatusThunk,
  cancelInvoiceThunk,
  fetchDashboardInvoiceThunk,
  fetchTopSellingFoodsThunk,
  fetchOrdersAndRefundsSummaryThunk,
} from '../actions/invoiceAction';

interface InvoiceState {
  items: HydratedInvoiceModel[];
  selectedInvoice: HydratedInvoiceModel | null;
  loading: boolean;
  error: string | null;
  successMessage: string | null;

  dashboardInvoice: any | null;
  topSellingFoods: any[];
  ordersAndRefundsSummary: any | null;
  dashboardLoading: boolean;
  dashboardError: string | null;
}

const initialState: InvoiceState = {
  items: [],
  selectedInvoice: null,
  loading: false,
  error: null,
  successMessage: null,

  dashboardInvoice: null,
  topSellingFoods: [],
  ordersAndRefundsSummary: null,
  dashboardLoading: false,
  dashboardError: null,
};

const upsertInvoice = (
  list: HydratedInvoiceModel[],
  inv: HydratedInvoiceModel,
) => {
  const idx = list.findIndex(i => i._id === inv._id);
  if (idx >= 0) list[idx] = inv;
  else list.unshift(inv);
};

const invoiceSlice = createSlice({
  name: 'invoice',
  initialState,
  reducers: {
    clearInvoiceMessages: state => {
      state.error = null;
      state.successMessage = null;
      state.dashboardError = null;
    },
    clearSelectedInvoice: state => {
      state.selectedInvoice = null;
    },
  },
  extraReducers: builder => {
    // ===== FETCH ALL =====
    builder
      .addCase(fetchInvoicesThunk.pending, state => {
        state.loading = true;
        state.error = null;
        state.successMessage = null;
      })
      .addCase(
        fetchInvoicesThunk.fulfilled,
        (state, action: PayloadAction<HydratedInvoiceModel[]>) => {
          state.loading = false;
          state.items = action.payload;
        },
      )
      .addCase(fetchInvoicesThunk.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || '';
      });

    // ===== FETCH BY ID =====
    builder
      .addCase(fetchInvoiceByIdThunk.pending, state => {
        state.loading = true;
        state.error = null;
        state.successMessage = null;
      })
      .addCase(
        fetchInvoiceByIdThunk.fulfilled,
        (state, action: PayloadAction<HydratedInvoiceModel>) => {
          state.loading = false;
          state.selectedInvoice = action.payload;
          upsertInvoice(state.items, action.payload);
        },
      )
      .addCase(fetchInvoiceByIdThunk.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || '';
      });

    // ===== ADD =====
    builder
      .addCase(addInvoiceThunk.pending, state => {
        state.loading = true;
        state.successMessage = null;
      })
      .addCase(
        addInvoiceThunk.fulfilled,
        (state, action: PayloadAction<{ invoice: HydratedInvoiceModel }>) => {
          state.loading = false;
          upsertInvoice(state.items, action.payload.invoice);
          state.successMessage = 'Invoice added successfully';
        },
      )
      .addCase(addInvoiceThunk.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || 'Failed to add invoice';
      });

    // ===== UPDATE PAYMENT =====
    builder
      .addCase(updateInvoicePaymentStatusThunk.pending, state => {
        state.loading = true;
        state.successMessage = null;
      })
      .addCase(
        updateInvoicePaymentStatusThunk.fulfilled,
        (state, action: PayloadAction<HydratedInvoiceModel>) => {
          state.loading = false;
          upsertInvoice(state.items, action.payload);

          if (state.selectedInvoice?._id === action.payload._id) {
            state.selectedInvoice = action.payload;
          }

          state.successMessage = 'Updated payment status';
        },
      )
      .addCase(updateInvoicePaymentStatusThunk.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || 'Failed to update payment status';
      });

    // ===== UPDATE DELIVERY =====
    builder
      .addCase(updateDeliveryStatusThunk.pending, state => {
        state.loading = true;
        state.successMessage = null;
      })
      .addCase(
        updateDeliveryStatusThunk.fulfilled,
        (state, action: PayloadAction<HydratedInvoiceModel>) => {
          state.loading = false;
          upsertInvoice(state.items, action.payload);

          if (state.selectedInvoice?._id === action.payload._id) {
            state.selectedInvoice = action.payload;
          }

          state.successMessage = 'Updated delivery status';
        },
      )
      .addCase(updateDeliveryStatusThunk.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || 'Failed to update delivery status';
      });

    // ===== CANCEL =====
    builder
      .addCase(cancelInvoiceThunk.pending, state => {
        state.loading = true;
        state.successMessage = null;
      })
      .addCase(
        cancelInvoiceThunk.fulfilled,
        (state, action: PayloadAction<HydratedInvoiceModel>) => {
          state.loading = false;
          upsertInvoice(state.items, action.payload);

          if (state.selectedInvoice?._id === action.payload._id) {
            state.selectedInvoice = action.payload;
          }

          state.successMessage = 'Cancelled invoice successfully';
        },
      )
      .addCase(cancelInvoiceThunk.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || 'Failed to cancel invoice';
      });

    // ===== DASHBOARD =====
    builder
      .addCase(fetchDashboardInvoiceThunk.pending, state => {
        state.dashboardLoading = true;
        state.dashboardError = null;
      })
      .addCase(
        fetchDashboardInvoiceThunk.fulfilled,
        (state, action: PayloadAction<any>) => {
          state.dashboardLoading = false;
          state.dashboardInvoice = action.payload;
        },
      )
      .addCase(fetchDashboardInvoiceThunk.rejected, (state, action) => {
        state.dashboardLoading = false;
        state.dashboardError =
          action.payload || 'Failed to fetch dashboard invoice';
      });

    builder
      .addCase(fetchTopSellingFoodsThunk.pending, state => {
        state.dashboardLoading = true;
        state.dashboardError = null;
      })
      .addCase(
        fetchTopSellingFoodsThunk.fulfilled,
        (state, action: PayloadAction<any[]>) => {
          state.dashboardLoading = false;
          state.topSellingFoods = action.payload;
        },
      )
      .addCase(fetchTopSellingFoodsThunk.rejected, (state, action) => {
        state.dashboardLoading = false;
        state.dashboardError =
          action.payload || 'Failed to fetch top selling foods';
      });

    builder
      .addCase(fetchOrdersAndRefundsSummaryThunk.pending, state => {
        state.dashboardLoading = true;
        state.dashboardError = null;
      })
      .addCase(
        fetchOrdersAndRefundsSummaryThunk.fulfilled,
        (state, action: PayloadAction<any>) => {
          state.dashboardLoading = false;
          state.ordersAndRefundsSummary = action.payload;
        },
      )
      .addCase(fetchOrdersAndRefundsSummaryThunk.rejected, (state, action) => {
        state.dashboardLoading = false;
        state.dashboardError =
          action.payload || 'Failed to fetch orders & refunds summary';
      });
  },
});

export const { clearInvoiceMessages, clearSelectedInvoice } =
  invoiceSlice.actions;

export const invoiceReducer = invoiceSlice.reducer;

export const invoiceItemsSelector = (state: { invoice: InvoiceState }) =>
  state.invoice.items;

export const invoiceLoadingSelector = (state: { invoice: InvoiceState }) =>
  state.invoice.loading;

export const invoiceErrorSelector = (state: { invoice: InvoiceState }) =>
  state.invoice.error;

export const invoiceSuccessSelector = (state: { invoice: InvoiceState }) =>
  state.invoice.successMessage;

export const selectedInvoiceSelector = (state: { invoice: InvoiceState }) =>
  state.invoice.selectedInvoice;

export const dashboardInvoiceSelector = (state: { invoice: InvoiceState }) =>
  state.invoice.dashboardInvoice;

export const topSellingFoodsSelector = (state: { invoice: InvoiceState }) =>
  state.invoice.topSellingFoods;

export const ordersAndRefundsSummarySelector = (state: {
  invoice: InvoiceState;
}) => state.invoice.ordersAndRefundsSummary;

export const dashboardLoadingSelector = (state: { invoice: InvoiceState }) =>
  state.invoice.dashboardLoading;

export const dashboardErrorSelector = (state: { invoice: InvoiceState }) =>
  state.invoice.dashboardError;
