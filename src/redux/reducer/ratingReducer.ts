import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { RatingModel, PendingRatingModel } from '../../models/RatingModel';
import {
  fetchAllRatingsThunk,
  fetchAverageStarsThunk,
  fetchAllFoodAvgStarsThunk,
  fetchAllComboAvgStarsThunk,
  fetchPendingRatingsThunk,
  addRatingThunk,
  fetchRatingsByFoodIdThunk,
  fetchRatingsByUserIdThunk,
  replyRatingThunk,
} from '../actions/ratingAction';

interface RatingState {
  ratings: RatingModel[];
  pendingRatings: PendingRatingModel[];
  loading: boolean;
  error: string | null;
  successMessage: string | null;
  avgStarsMap: Record<string, number>;
  totalRatingsMap: Record<string, number>;
}

const initialState: RatingState = {
  ratings: [],
  pendingRatings: [],
  loading: false,
  error: null,
  successMessage: null,
  avgStarsMap: {},
  totalRatingsMap: {},
};

const ratingSlice = createSlice({
  name: 'rating',
  initialState,
  reducers: {
    setRatings(state, action: PayloadAction<RatingModel[]>) {
      state.ratings = action.payload;
    },
    clearRatingMessages(state) {
      state.error = null;
      state.successMessage = null;
    },
  },
  extraReducers: builder => {
    builder.addCase(addRatingThunk.pending, state => {
      state.loading = true;
      state.successMessage = null;
      state.error = null;
    });
    builder.addCase(addRatingThunk.fulfilled, (state, action) => {
      state.loading = false;
      const newRating = action.payload.rating;

      const existingIndex = state.ratings.findIndex(
        r =>
          (typeof r.itemId === 'object' ? r.itemId._id : r.itemId) ===
            (typeof newRating.itemId === 'object'
              ? newRating.itemId._id
              : newRating.itemId) &&
          (typeof r.invoiceId === 'object' ? r.invoiceId._id : r.invoiceId) ===
            (typeof newRating.invoiceId === 'object'
              ? newRating.invoiceId._id
              : newRating.invoiceId),
      );

      if (existingIndex >= 0) {
        state.ratings[existingIndex] = newRating;
        state.successMessage = 'Rating updated successfully';
      } else {
        state.ratings.unshift(newRating);
        state.successMessage = 'Rating submitted successfully';
      }
      const { average } = action.payload;
      const itemId =
        typeof newRating.itemId === 'object'
          ? newRating.itemId._id
          : newRating.itemId;

      state.avgStarsMap[itemId] = average.averageStars;
      state.totalRatingsMap[itemId] = average.totalRatings;
    });
    builder.addCase(addRatingThunk.rejected, (state, action) => {
      state.loading = false;
      state.error = action.payload || 'Failed to submit rating';
    });
    builder.addCase(fetchAllRatingsThunk.pending, state => {
      state.loading = true;
      state.error = null;
      state.successMessage = null;
    });
    builder.addCase(fetchAllRatingsThunk.fulfilled, (state, action) => {
      state.loading = false;
      state.ratings = action.payload;
      state.successMessage = 'Loaded ratings successfully';
    });
    builder.addCase(fetchAllRatingsThunk.rejected, (state, action) => {
      state.loading = false;
      state.error = action.payload || 'Failed to load ratings';
    });
    builder.addCase(fetchAverageStarsThunk.fulfilled, (state, action) => {
      const { itemId, avgStars, totalRatings } = action.payload;
      state.avgStarsMap[itemId] = avgStars;
      state.totalRatingsMap[itemId] = totalRatings;
    });
    builder.addCase(fetchAllFoodAvgStarsThunk.fulfilled, (state, action) => {
      action.payload.forEach(({ itemId, avgStars, totalRatings }) => {
        state.avgStarsMap[itemId] = avgStars;
        state.totalRatingsMap[itemId] = totalRatings;
      });
      state.successMessage = '';
    });
    builder.addCase(fetchAllFoodAvgStarsThunk.rejected, (state, action) => {
      state.error = action.payload || '';
    });
    builder.addCase(fetchAllComboAvgStarsThunk.fulfilled, (state, action) => {
      action.payload.forEach(({ itemId, avgStars, totalRatings }) => {
        state.avgStarsMap[itemId] = avgStars;
        state.totalRatingsMap[itemId] = totalRatings;
      });
      state.successMessage = '';
    });
    builder.addCase(fetchAllComboAvgStarsThunk.rejected, (state, action) => {
      state.error = action.payload || '';
    });
    builder.addCase(fetchPendingRatingsThunk.pending, state => {
      state.loading = true;
      state.error = null;
      state.successMessage = null;
    });
    builder.addCase(fetchPendingRatingsThunk.fulfilled, (state, action) => {
      state.loading = false;
      state.pendingRatings = action.payload;
      state.successMessage = '';
    });
    builder.addCase(fetchPendingRatingsThunk.rejected, (state, action) => {
      state.loading = false;
      state.error = action.payload || '';
    });
    builder.addCase(fetchRatingsByFoodIdThunk.pending, state => {
      state.loading = true;
      state.error = null;
      state.successMessage = null;
    });
    builder.addCase(fetchRatingsByFoodIdThunk.fulfilled, (state, action) => {
      state.loading = false;
      state.ratings = action.payload;
      state.successMessage = 'Loaded ratings by food ID successfully';
    });
    builder.addCase(fetchRatingsByFoodIdThunk.rejected, (state, action) => {
      state.loading = false;
      state.error = action.payload || 'Failed to load ratings by food ID';
    });
    builder.addCase(fetchRatingsByUserIdThunk.pending, state => {
      state.loading = true;
      state.error = null;
      state.successMessage = null;
    });
    builder.addCase(fetchRatingsByUserIdThunk.fulfilled, (state, action) => {
      state.loading = false;
      state.ratings = action.payload;
      state.successMessage = 'Loaded ratings by user ID successfully';
    });
    builder.addCase(fetchRatingsByUserIdThunk.rejected, (state, action) => {
      state.loading = false;
      state.error = action.payload || 'Failed to load ratings by user ID';
    });
    builder.addCase(replyRatingThunk.pending, state => {
      state.loading = true;
      state.error = null;
      state.successMessage = null;
    });
    builder.addCase(replyRatingThunk.fulfilled, (state, action) => {
      state.loading = false;
      const updatedRating = action.payload;
      const index = state.ratings.findIndex(r => r._id === updatedRating._id);
      if (index >= 0) state.ratings[index] = updatedRating;
      state.successMessage = 'Replied to rating successfully';
    });
    builder.addCase(replyRatingThunk.rejected, (state, action) => {
      state.loading = false;
      state.error = action.payload || 'Failed to reply rating';
    });
  },
});

export const { setRatings, clearRatingMessages } = ratingSlice.actions;
export const ratingReducer = ratingSlice.reducer;
export const ratingSelector = (state: { rating: RatingState }) =>
  state.rating.ratings;
export const ratingLoadingSelector = (state: { rating: RatingState }) =>
  state.rating.loading;
export const ratingErrorSelector = (state: { rating: RatingState }) =>
  state.rating.error;
export const ratingSuccessSelector = (state: { rating: RatingState }) =>
  state.rating.successMessage;
export const avgStarsMapSelector = (state: { rating: RatingState }) =>
  state.rating.avgStarsMap;
export const totalRatingsSelector = (state: { rating: RatingState }) =>
  state.rating.totalRatingsMap;
export const pendingRatingsSelector = (state: { rating: RatingState }) =>
  state.rating.pendingRatings;
