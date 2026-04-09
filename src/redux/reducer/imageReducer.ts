import { createSlice } from '@reduxjs/toolkit';
import { uploadImageAction } from '../actions/imageAction';
import type { RootState } from '../store';

interface ImageState {
  imageUrl: string | null;
  loading: boolean;
  error: string | null;
}

const initialState: ImageState = {
  imageUrl: null,
  loading: false,
  error: null,
};

const imageSlice = createSlice({
  name: 'image',
  initialState,
  reducers: {
    clearImageState: state => {
      state.imageUrl = null;
      state.error = null;
      state.loading = false;
    },
  },
  extraReducers: builder => {
    builder
      .addCase(uploadImageAction.pending, state => {
        state.loading = true;
        state.error = null;
      })
      .addCase(uploadImageAction.fulfilled, (state, action) => {
        state.loading = false;
        state.imageUrl = action.payload;
      })
      .addCase(uploadImageAction.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || 'Upload failed';
      });
  },
});

export const { clearImageState } = imageSlice.actions;
export const imageSelector = (state: RootState) => state.image;
export default imageSlice.reducer;
