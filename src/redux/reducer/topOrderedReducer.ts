import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import {
  fetchTopOrderedThunk,
  fetchPaginatedTopOrdered,
  type FetchTopOrderedResult,
} from '../actions/topOrderedAction';
import type { TopOrderedModel } from '../../models/TopOrderedModel';
import type { Pagination } from '../../types/base-response';

interface TopOrderedState {
  topOrdered: TopOrderedModel[];
  pagination: Pagination | null;
  loading: boolean;
  error: string | null;
  successMessage: string | null;
}

const initialState: TopOrderedState = {
  topOrdered: [],
  pagination: null,
  loading: false,
  error: null,
  successMessage: null,
};

const topOrderedSlice = createSlice({
  name: 'topOrdered',
  initialState,
  reducers: {
    clearTopOrderedMessages: state => {
      state.error = null;
      state.successMessage = null;
    },
  },
  extraReducers: builder => {
    builder
      .addCase(fetchTopOrderedThunk.pending, state => {
        state.loading = true;
        state.error = null;
        state.successMessage = null;
      })
      .addCase(
        fetchTopOrderedThunk.fulfilled,
        (state, action: PayloadAction<TopOrderedModel[]>) => {
          state.loading = false;
          state.topOrdered = action.payload;
          state.pagination = null;
          state.successMessage = '';
        },
      )
      .addCase(fetchTopOrderedThunk.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || '';
      });
    builder
      .addCase(fetchPaginatedTopOrdered.pending, state => {
        state.loading = true;
        state.error = null;
        state.successMessage = null;
      })
      .addCase(
        fetchPaginatedTopOrdered.fulfilled,
        (state, action: PayloadAction<FetchTopOrderedResult>) => {
          state.loading = false;
          state.topOrdered = action.payload.data;
          state.pagination = action.payload.pagination;
          state.successMessage = '';
        },
      )
      .addCase(fetchPaginatedTopOrdered.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || '';
      });
  },
});

export const { clearTopOrderedMessages } = topOrderedSlice.actions;
export const topOrderedReducer = topOrderedSlice.reducer;
export const topOrderedSelector = (state: { topOrdered: TopOrderedState }) =>
  state.topOrdered.topOrdered;
export const topOrderedPaginationSelector = (state: {
  topOrdered: TopOrderedState;
}) => state.topOrdered.pagination;
export const topOrderedLoadingSelector = (state: {
  topOrdered: TopOrderedState;
}) => state.topOrdered.loading;
export const topOrderedErrorSelector = (state: {
  topOrdered: TopOrderedState;
}) => state.topOrdered.error;
export const topOrderedSuccessSelector = (state: {
  topOrdered: TopOrderedState;
}) => state.topOrdered.successMessage;
