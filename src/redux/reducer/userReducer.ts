import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import {
  fetchUserProfileThunk,
  updateUserProfileThunk,
  changePasswordThunk,
  confirmPhoneVerificationThunk,
  getUsersByRoleThunk,
  toggleBlockUserThunk,
  createEmployeeThunk,
  updateEmployeeThunk,
} from '../actions/userAction';
import type { UserModel } from '../../models/UserModel';

interface UserState {
  profile: UserModel | null;
  usersByRole: UserModel[];
  loading: boolean;
  actionLoading: boolean;
  error: string | null;
  successMessage: string | null;
}

const initialState: UserState = {
  profile: null,
  usersByRole: [],
  loading: false,
  actionLoading: false,
  error: null,
  successMessage: null,
};

const userSlice = createSlice({
  name: 'user',
  initialState,
  reducers: {
    clearUser: state => {
      state.profile = null;
    },
    clearUserMessages: state => {
      state.error = null;
      state.successMessage = null;
    },
  },
  extraReducers: builder => {
    builder
      .addCase(fetchUserProfileThunk.pending, state => {
        state.loading = true;
        state.error = null;
        state.successMessage = null;
      })
      .addCase(
        fetchUserProfileThunk.fulfilled,
        (state, action: PayloadAction<UserModel>) => {
          state.loading = false;
          state.profile = action.payload;
          state.successMessage = '';
        },
      )
      .addCase(fetchUserProfileThunk.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || '';
      });
    builder
      .addCase(updateUserProfileThunk.pending, state => {
        state.loading = true;
        state.successMessage = null;
      })
      .addCase(
        updateUserProfileThunk.fulfilled,
        (state, action: PayloadAction<UserModel>) => {
          state.loading = false;
          state.profile = action.payload;
          state.successMessage = 'Information updated successfully';
        },
      )
      .addCase(updateUserProfileThunk.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || 'Update information failed';
      });
    builder
      .addCase(changePasswordThunk.pending, state => {
        state.loading = true;
        state.successMessage = null;
      })
      .addCase(
        changePasswordThunk.fulfilled,
        (state, action: PayloadAction<string>) => {
          state.loading = false;
          state.successMessage =
            action.payload || 'Password changed successfully';
        },
      )
      .addCase(changePasswordThunk.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || 'Password change failed';
      });
    builder
      .addCase(confirmPhoneVerificationThunk.pending, state => {
        state.loading = true;
        state.successMessage = null;
      })
      .addCase(
        confirmPhoneVerificationThunk.fulfilled,
        (state, action: PayloadAction<string>) => {
          state.loading = false;
          state.successMessage =
            action.payload || 'Phone number verification successful';
          if (state.profile) {
            state.profile.isPhoneVerified = true;
          }
        },
      )
      .addCase(confirmPhoneVerificationThunk.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || 'Phone number verification failed';
      });
    builder
      .addCase(getUsersByRoleThunk.pending, state => {
        state.loading = true;
        state.error = null;
      })
      .addCase(
        getUsersByRoleThunk.fulfilled,
        (state, action: PayloadAction<UserModel[]>) => {
          state.loading = false;
          state.usersByRole = action.payload;
        },
      )
      .addCase(getUsersByRoleThunk.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || 'Get list of failed users';
      });
    builder
      .addCase(toggleBlockUserThunk.pending, state => {
        state.actionLoading = true;
        state.error = null;
        state.successMessage = null;
      })
      .addCase(toggleBlockUserThunk.fulfilled, state => {
        state.actionLoading = false;
        state.successMessage = 'Block status update successful';
      })
      .addCase(toggleBlockUserThunk.rejected, (state, action) => {
        state.actionLoading = false;
        state.error = action.payload || 'Update blocked status failed';
      });
    builder
      .addCase(createEmployeeThunk.pending, state => {
        state.actionLoading = true;
        state.error = null;
        state.successMessage = null;
      })
      .addCase(
        createEmployeeThunk.fulfilled,
        (state, action: PayloadAction<UserModel>) => {
          state.actionLoading = false;
          state.usersByRole.push(action.payload);
          state.successMessage = 'Create successful employees';
        },
      )
      .addCase(createEmployeeThunk.rejected, (state, action) => {
        state.actionLoading = false;
        state.error = action.payload || 'Create failed employees';
      });
    builder
      .addCase(updateEmployeeThunk.pending, state => {
        state.actionLoading = true;
        state.error = null;
        state.successMessage = null;
      })
      .addCase(
        updateEmployeeThunk.fulfilled,
        (state, action: PayloadAction<UserModel>) => {
          state.actionLoading = false;
          const index = state.usersByRole.findIndex(
            u => u._id === action.payload._id,
          );
          if (index !== -1) state.usersByRole[index] = action.payload;
          state.successMessage = 'Employee update successful';
        },
      )
      .addCase(updateEmployeeThunk.rejected, (state, action) => {
        state.actionLoading = false;
        state.error = action.payload || 'Employee update failed';
      });
  },
});

export const { clearUser, clearUserMessages } = userSlice.actions;
export const userReducer = userSlice.reducer;
export const userSelector = (state: { user: UserState }) => state.user;
