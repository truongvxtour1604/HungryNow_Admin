import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import {
  createFoodSizeThunk,
  fetchFoodSizesByFoodIdThunk,
  fetchFoodSizesThunk,
} from '../actions/foodSizeAction';
import type { FoodSizeModel } from '../../models/FoodSizeModel';
import { updateFoodSizeThunk } from '../actions/foodSizeAction';

interface FoodSizeState {
  foodSizes: FoodSizeModel[];
  loading: boolean;
  error: string | null;
  successMessage: string | null;
}

const initialState: FoodSizeState = {
  foodSizes: [],
  loading: false,
  error: null,
  successMessage: null,
};

const foodSizeSlice = createSlice({
  name: 'foodSize',
  initialState,
  reducers: {
    clearFoodSizeMessages: state => {
      state.error = null;
      state.successMessage = null;
    },
  },
  extraReducers: builder => {
    builder
      .addCase(fetchFoodSizesThunk.pending, state => {
        state.loading = true;
        state.error = null;
        state.successMessage = null;
      })
      .addCase(
        fetchFoodSizesThunk.fulfilled,
        (state, action: PayloadAction<FoodSizeModel[]>) => {
          state.loading = false;
          state.foodSizes = action.payload;
          state.successMessage = '';
        },
      )
      .addCase(fetchFoodSizesThunk.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || '';
      });
    builder
      .addCase(createFoodSizeThunk.pending, state => {
        state.loading = true;
        state.error = null;
      })
      .addCase(createFoodSizeThunk.fulfilled, (state, action) => {
        state.loading = false;

        state.foodSizes.push(action.payload);

        state.successMessage = 'Created food size successfully';
      })
      .addCase(createFoodSizeThunk.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || '';
      });
    builder
      .addCase(updateFoodSizeThunk.pending, state => {
        state.loading = true;
        state.error = null;
        state.successMessage = null;
      })
      .addCase(
        updateFoodSizeThunk.fulfilled,
        (state, action: PayloadAction<FoodSizeModel>) => {
          state.loading = false;

          const updated = action.payload;

          const index = state.foodSizes.findIndex(s => s._id === updated._id);
          if (index !== -1) {
            state.foodSizes[index] = updated;
          }

          state.successMessage = 'Updated food size successfully';
        },
      )
      .addCase(updateFoodSizeThunk.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || '';
      });
    builder
      .addCase(fetchFoodSizesByFoodIdThunk.pending, state => {
        state.loading = true;
        state.error = null;
        state.successMessage = null;
      })
      .addCase(
        fetchFoodSizesByFoodIdThunk.fulfilled,
        (state, action: PayloadAction<FoodSizeModel[]>) => {
          state.loading = false;
          state.foodSizes = action.payload;
          state.successMessage = '';
        },
      )
      .addCase(fetchFoodSizesByFoodIdThunk.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || '';
      });
  },
});

export const { clearFoodSizeMessages } = foodSizeSlice.actions;
export const foodSizeReducer = foodSizeSlice.reducer;
export const foodSizeSelector = (state: { foodSize: FoodSizeState }) =>
  state.foodSize.foodSizes;
export const foodSizeLoadingSelector = (state: { foodSize: FoodSizeState }) =>
  state.foodSize.loading;
export const foodSizeErrorSelector = (state: { foodSize: FoodSizeState }) =>
  state.foodSize.error;
export const foodSizeSuccessSelector = (state: { foodSize: FoodSizeState }) =>
  state.foodSize.successMessage;
