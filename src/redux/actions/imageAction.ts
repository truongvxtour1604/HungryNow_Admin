import { createAsyncThunk } from '@reduxjs/toolkit';
import { uploadImage } from '../../apis/imageApi';

export const uploadImageAction = createAsyncThunk<
  string,
  File,
  { rejectValue: string }
>('image/upload', async (file, { rejectWithValue }) => {
  try {
    const formData = new FormData();
    formData.append('image', file);

    const data = await uploadImage(formData);
    console.log(data);

    return data.imageUrl;
  } catch (error: any) {
    return rejectWithValue(error?.response?.data?.message || error.message);
  }
});
