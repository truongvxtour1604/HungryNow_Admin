import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import {
  fetchCombosThunk,
  fetchCombosByCategoryThunk,
  fetchPaginatedCombosThunk,
  createComboThunk,
  updateComboThunk,
} from '../actions/comboAction';
import type { ComboModel } from '../../models/ComboModel';

interface ComboState {
  combos: ComboModel[];
  loading: boolean;
  error: string | null;
  successMessage: string | null;
  pagination?: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

const initialState: ComboState = {
  combos: [],
  loading: false,
  error: null,
  successMessage: null,
  pagination: undefined,
};

const comboSlice = createSlice({
  name: 'combo',
  initialState,
  reducers: {
    clearComboMessages(state) {
      state.error = null;
      state.successMessage = null;
    },
  },
  extraReducers: builder => {
    builder
      .addCase(fetchCombosThunk.pending, state => {
        state.loading = true;
        state.error = null;
        state.successMessage = null;
      })
      .addCase(
        fetchCombosThunk.fulfilled,
        (state, action: PayloadAction<ComboModel[]>) => {
          state.loading = false;
          state.combos = action.payload;
        },
      )
      .addCase(fetchCombosThunk.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || '';
      })
      .addCase(createComboThunk.pending, state => {
        state.loading = true;
        state.error = null;
        state.successMessage = null;
      })
      .addCase(
        createComboThunk.fulfilled,
        (state, action: PayloadAction<ComboModel>) => {
          state.loading = false;
          state.combos.unshift(action.payload);
          state.successMessage = 'Create combo successfully';
        },
      )
      .addCase(createComboThunk.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || '';
      })
      .addCase(updateComboThunk.pending, state => {
        state.loading = true;
        state.error = null;
        state.successMessage = null;
      })
      .addCase(
        updateComboThunk.fulfilled,
        (state, action: PayloadAction<ComboModel>) => {
          state.loading = false;

          const index = state.combos.findIndex(
            c => c._id === action.payload._id,
          );

          if (index !== -1) {
            state.combos[index] = action.payload;
          }

          state.successMessage = 'Update combo successfully';
        },
      )
      .addCase(updateComboThunk.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || '';
      })
      .addCase(fetchCombosByCategoryThunk.pending, state => {
        state.loading = true;
        state.error = null;
        state.successMessage = null;
      })
      .addCase(
        fetchCombosByCategoryThunk.fulfilled,
        (state, action: PayloadAction<ComboModel[]>) => {
          state.loading = false;
          state.combos = action.payload;
        },
      )
      .addCase(fetchCombosByCategoryThunk.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || '';
      })
      .addCase(fetchPaginatedCombosThunk.pending, state => {
        state.loading = true;
        state.error = null;
        state.successMessage = null;
      })
      .addCase(fetchPaginatedCombosThunk.fulfilled, (state, action) => {
        state.loading = false;
        state.combos = action.payload.data;
        state.pagination = action.payload.pagination;
      })
      .addCase(fetchPaginatedCombosThunk.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || '';
      });
  },
});

export const { clearComboMessages } = comboSlice.actions;
export const comboReducer = comboSlice.reducer;

export const comboSelector = (state: { combo: ComboState }) =>
  state.combo.combos;

export const comboLoadingSelector = (state: { combo: ComboState }) =>
  state.combo.loading;

export const comboErrorSelector = (state: { combo: ComboState }) =>
  state.combo.error;

export const comboSuccessSelector = (state: { combo: ComboState }) =>
  state.combo.successMessage;

export const comboPaginationSelector = (state: { combo: ComboState }) =>
  state.combo.pagination;
