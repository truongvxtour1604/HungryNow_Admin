import axiosClient from './axiosClient';

export interface UploadImageResponse {
  message: string;
  imageUrl: string;
}

export const uploadApi = {
  uploadImage: async (file: File): Promise<UploadImageResponse> => {
    const formData = new FormData();
    formData.append('image', file);
    const res = await axiosClient.post('/upload/image', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return res.data;
  },
};
