import { createAsyncThunk } from '@reduxjs/toolkit';
import type { UserModel } from '../../models/UserModel';
import { userApi } from '../../apis/userApi';

export const fetchUserProfileThunk = createAsyncThunk<
  UserModel,
  void,
  { rejectValue: string }
>('users/fetchProfile', async (_, { rejectWithValue }) => {
  try {
    const res = await userApi.getProfile();
    return res.data;
  } catch (err: any) {
    return rejectWithValue(err.message || 'Failed to fetch profile');
  }
});

export const updateUserProfileThunk = createAsyncThunk<
  UserModel,
  Partial<UserModel>,
  { rejectValue: string }
>('users/updateProfile', async (updatedData, { rejectWithValue }) => {
  try {
    const res = await userApi.updateProfile(updatedData);
    return res.data;
  } catch (err: any) {
    return rejectWithValue(err.message || 'Failed to update profile');
  }
});

export const changePasswordThunk = createAsyncThunk<
  string,
  { currentPassword: string; newPassword: string },
  { rejectValue: string }
>('users/changePassword', async (data, { rejectWithValue }) => {
  try {
    const res = await userApi.changePassword(data);
    return res.message;
  } catch (err: any) {
    return rejectWithValue(err.message || 'Failed to change password');
  }
});

export const confirmPhoneVerificationThunk = createAsyncThunk<
  string,
  string,
  { rejectValue: string }
>('users/verifyPhone', async (idToken, { rejectWithValue }) => {
  try {
    const res = await userApi.confirmPhoneVerification(idToken);
    return res.message;
  } catch (err: any) {
    return rejectWithValue(
      err.message || 'Failed to confirm phone verification',
    );
  }
});

export const getUsersByRoleThunk = createAsyncThunk<
  UserModel[],
  { role: string; params?: Record<string, any> },
  { rejectValue: string }
>('users/getByRole', async ({ role, params }, { rejectWithValue }) => {
  try {
    const res = await userApi.getUsersByRole(role, params);
    return res.data;
  } catch (err: any) {
    return rejectWithValue(err.message || 'Failed to fetch users by role');
  }
});

export const toggleBlockUserThunk = createAsyncThunk<
  null,
  { userId: string; isBlocked: boolean },
  { rejectValue: string }
>('users/toggleBlock', async ({ userId, isBlocked }, { rejectWithValue }) => {
  try {
    const res = await userApi.toggleBlockUser(userId, isBlocked);
    return res.data;
  } catch (err: any) {
    return rejectWithValue(err.message || 'Failed to toggle block user');
  }
});

export const createEmployeeThunk = createAsyncThunk<
  UserModel,
  Partial<UserModel>,
  { rejectValue: string }
>('users/createEmployee', async (payload, { rejectWithValue }) => {
  try {
    const res = await userApi.createEmployee(payload);
    return res.data;
  } catch (err: any) {
    return rejectWithValue(err.message || 'Failed to create employee');
  }
});

export const updateEmployeeThunk = createAsyncThunk<
  UserModel,
  { id: string; payload: Partial<UserModel> },
  { rejectValue: string }
>('users/updateEmployee', async ({ id, payload }, { rejectWithValue }) => {
  try {
    const res = await userApi.updateEmployee(id, payload);
    return res.data;
  } catch (err: any) {
    return rejectWithValue(err.message || 'Failed to update employee');
  }
});
