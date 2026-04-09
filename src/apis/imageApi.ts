import axios from 'axios';

export const uploadImage = async (formData: any) => {
  const res = await axios.post(
    'http://192.168.100.252:2502/api/upload/image',
    formData,
    {
      headers: { 'Content-Type': 'multipart/form-data' },
    },
  );
  return res.data;
};
