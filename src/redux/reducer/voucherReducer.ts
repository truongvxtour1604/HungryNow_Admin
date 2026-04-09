import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { VoucherModel } from '../../models/VoucherModel';
import {
  fetchVouchersThunk,
  applyVoucherThunk,
  createVoucherThunk,
  updateVoucherThunk,
  deleteVoucherThunk,
} from '../actions/voucherAction';

interface VoucherState {
  items: VoucherModel[];
  applied: {
    discount: number;
    type: VoucherModel['type'];
    remainingUsage: number | null;
  } | null;
  loading: boolean;
  error: string | null;
  successMessage: string | null;
}

const initialState: VoucherState = {
  items: [],
  applied: null,
  loading: false,
  error: null,
  successMessage: null,
};

const upsertVoucher = (list: VoucherModel[], v: VoucherModel) => {
  const idx = list.findIndex(x => x._id === v._id);
  if (idx >= 0) list[idx] = v;
  else list.unshift(v);
};

const voucherSlice = createSlice({
  name: 'voucher',
  initialState,
  reducers: {
    clearAppliedVoucher(state) {
      state.applied = null;
    },
    clearVoucherMessages(state) {
      state.error = null;
      state.successMessage = null;
    },
    addVoucher(state, action: PayloadAction<VoucherModel>) {
      upsertVoucher(state.items, action.payload);
    },
    removeVoucher(state, action: PayloadAction<string>) {
      state.items = state.items.filter(v => v._id !== action.payload);
    },
    setVouchers(state, action: PayloadAction<VoucherModel[]>) {
      state.items = action.payload;
    },
  },
  extraReducers: builder => {
    builder
      .addCase(fetchVouchersThunk.pending, state => {
        state.loading = true;
        state.error = null;
        state.successMessage = null;
      })
      .addCase(
        fetchVouchersThunk.fulfilled,
        (state, action: PayloadAction<VoucherModel[]>) => {
          state.loading = false;
          state.items = action.payload;
        },
      )
      .addCase(fetchVouchersThunk.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || '';
      });
    builder
      .addCase(applyVoucherThunk.pending, state => {
        state.loading = true;
        state.error = null;
        state.successMessage = null;
      })
      .addCase(
        applyVoucherThunk.fulfilled,
        (
          state,
          action: PayloadAction<{
            discount: number;
            type: VoucherModel['type'];
            remainingUsage: number | null;
          }>,
        ) => {
          state.loading = false;
          state.applied = action.payload;
          state.successMessage = 'Applied voucher successfully';
        },
      )
      .addCase(applyVoucherThunk.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || 'Failed to apply voucher';
      });
    builder
      .addCase(createVoucherThunk.pending, state => {
        state.loading = true;
        state.error = null;
        state.successMessage = null;
      })
      .addCase(
        createVoucherThunk.fulfilled,
        (state, action: PayloadAction<VoucherModel>) => {
          state.loading = false;
          upsertVoucher(state.items, action.payload);
          state.successMessage = 'Create voucher successfully';
        },
      )
      .addCase(createVoucherThunk.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || 'Failed to create voucher';
      });
    builder
      .addCase(updateVoucherThunk.pending, state => {
        state.loading = true;
        state.error = null;
        state.successMessage = null;
      })
      .addCase(
        updateVoucherThunk.fulfilled,
        (state, action: PayloadAction<VoucherModel>) => {
          state.loading = false;
          upsertVoucher(state.items, action.payload);
          state.successMessage = 'Update voucher successfully';
        },
      )
      .addCase(updateVoucherThunk.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || 'Failed to update voucher';
      });
    builder
      .addCase(deleteVoucherThunk.pending, state => {
        state.loading = true;
        state.error = null;
        state.successMessage = null;
      })
      .addCase(
        deleteVoucherThunk.fulfilled,
        (state, action: PayloadAction<string>) => {
          state.loading = false;
          state.items = state.items.filter(v => v._id !== action.payload);
          state.successMessage = 'Delete voucher successfully';
        },
      )
      .addCase(deleteVoucherThunk.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || 'Failed to delete voucher';
      });
  },
});

export const {
  clearAppliedVoucher,
  clearVoucherMessages,
  addVoucher,
  removeVoucher,
  setVouchers,
} = voucherSlice.actions;

export const voucherReducer = voucherSlice.reducer;
export const voucherSelector = (state: any) => state.voucher;
export const voucherLoadingSelector = (state: any) => state.voucher.loading;
export const voucherErrorSelector = (state: any) => state.voucher.error;
export const voucherSuccessSelector = (state: any) =>
  state.voucher.successMessage;
export const appliedVoucherSelector = (state: any) => state.voucher.applied;
