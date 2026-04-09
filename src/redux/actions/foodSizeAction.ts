import { createAsyncThunk } from '@reduxjs/toolkit';
import { foodSizeApi } from '../../apis/foodSizeApi';
import type { FoodSizeModel } from '../../models/FoodSizeModel';

export const fetchFoodSizesThunk = createAsyncThunk<
  FoodSizeModel[],
  void,
  { rejectValue: string }
>('foodSize/fetchFoodSizes', async (_, { rejectWithValue }) => {
  try {
    const res = await foodSizeApi.getFoodSizes();
    return res.data;
  } catch (error: any) {
    return rejectWithValue(error.message || 'Failed to fetch food sizes');
  }
});

export const createFoodSizeThunk = createAsyncThunk<
  FoodSizeModel,
  {
    foodId: string;
    sizeId: string;
    price: number;
  },
  { rejectValue: string }
>('foodSize/createFoodSize', async (data, { rejectWithValue }) => {
  try {
    const res = await foodSizeApi.createFoodSize(data);
    return res.data;
  } catch (error: any) {
    return rejectWithValue(
      error?.response?.data?.message || 'Failed to create food size',
    );
  }
});

export const updateFoodSizeThunk = createAsyncThunk<
  FoodSizeModel,
  {
    id: string;
    data: {
      foodId: string;
      sizeId: string;
      price: number;
    };
  },
  { rejectValue: string }
>('foodSize/updateFoodSize', async ({ id, data }, { rejectWithValue }) => {
  try {
    const res = await foodSizeApi.updateFoodSize(id, data);
    return res.data;
  } catch (error: any) {
    return rejectWithValue(
      error?.response?.data?.message || 'Failed to update food size',
    );
  }
});

export const fetchFoodSizesByFoodIdThunk = createAsyncThunk<
  FoodSizeModel[],
  string,
  { rejectValue: string }
>('foodSize/fetchByFoodId', async (foodId, { rejectWithValue }) => {
  try {
    const res = await foodSizeApi.getFoodSizesByFoodId(foodId);
    return res.data;
  } catch (error: any) {
    return rejectWithValue(
      error.message || 'Failed to fetch food sizes by foodId',
    );
  }
});
