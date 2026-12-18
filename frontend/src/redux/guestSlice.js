import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { guestService } from '../services/reservationService';

export const fetchGuests = createAsyncThunk('guests/fetchAll', async (params = {}, { rejectWithValue }) => {
  try {
    return await guestService.list(params);
  } catch (err) {
    return rejectWithValue(err.message);
  }
});

export const fetchGuestHistory = createAsyncThunk('guests/fetchHistory', async (id, { rejectWithValue }) => {
  try {
    const res = await guestService.getById(id);
    return res.data;
  } catch (err) {
    return rejectWithValue(err.message);
  }
});

export const createGuest = createAsyncThunk('guests/create', async (payload, { rejectWithValue }) => {
  try {
    const res = await guestService.create(payload);
    return res.data;
  } catch (err) {
    return rejectWithValue(err.message);
  }
});

export const updateGuest = createAsyncThunk('guests/update', async ({ id, payload }, { rejectWithValue }) => {
  try {
    const res = await guestService.update(id, payload);
    return res.data;
  } catch (err) {
    return rejectWithValue(err.message);
  }
});

const guestSlice = createSlice({
  name: 'guests',
  initialState: {
    items: [],
    currentProfile: null,
    pagination: { page: 1, limit: 20, total: 0, totalPages: 1 },
    loading: false,
    error: null,
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchGuests.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchGuests.fulfilled, (state, action) => {
        state.loading = false;
        state.items = action.payload?.data || [];
        if (action.payload?.meta) state.pagination = action.payload.meta;
      })
      .addCase(fetchGuests.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(fetchGuestHistory.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchGuestHistory.fulfilled, (state, action) => {
        state.loading = false;
        state.currentProfile = action.payload;
      })
      .addCase(createGuest.fulfilled, (state, action) => {
        state.items.unshift(action.payload);
      })
      .addCase(updateGuest.fulfilled, (state, action) => {
        state.items = state.items.map((g) => (g._id === action.payload._id ? action.payload : g));
        if (state.currentProfile?.guest?._id === action.payload._id) {
          state.currentProfile.guest = action.payload;
        }
      });
  },
});

export default guestSlice.reducer;
