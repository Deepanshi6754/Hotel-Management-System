import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { housekeepingService } from '../services/operationsService';

export const fetchHousekeepingTasks = createAsyncThunk('housekeeping/fetchAll', async (params = {}, { rejectWithValue }) => {
  try {
    return await housekeepingService.list(params);
  } catch (err) {
    return rejectWithValue(err.message);
  }
});

export const createHousekeepingTask = createAsyncThunk('housekeeping/create', async (payload, { rejectWithValue }) => {
  try {
    const res = await housekeepingService.create(payload);
    return res.data;
  } catch (err) {
    return rejectWithValue(err.message);
  }
});

export const updateHousekeepingTask = createAsyncThunk('housekeeping/update', async ({ id, payload }, { rejectWithValue }) => {
  try {
    const res = await housekeepingService.update(id, payload);
    return res.data;
  } catch (err) {
    return rejectWithValue(err.message);
  }
});

const housekeepingSlice = createSlice({
  name: 'housekeeping',
  initialState: {
    items: [],
    pagination: { page: 1, limit: 20, total: 0, totalPages: 1 },
    loading: false,
    error: null,
  },
  reducers: {
    upsertHousekeepingRealtime: (state, action) => {
      const updated = action.payload;
      if (!updated?._id) return;
      const idx = state.items.findIndex((t) => t._id === updated._id);
      if (idx >= 0) state.items[idx] = { ...state.items[idx], ...updated };
      else state.items.unshift(updated);
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchHousekeepingTasks.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchHousekeepingTasks.fulfilled, (state, action) => {
        state.loading = false;
        state.items = action.payload?.data || [];
        if (action.payload?.meta) state.pagination = action.payload.meta;
      })
      .addCase(fetchHousekeepingTasks.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(createHousekeepingTask.fulfilled, (state, action) => {
        state.items.unshift(action.payload);
      })
      .addCase(updateHousekeepingTask.fulfilled, (state, action) => {
        state.items = state.items.map((t) => (t._id === action.payload._id ? action.payload : t));
      });
  },
});

export const { upsertHousekeepingRealtime } = housekeepingSlice.actions;
export default housekeepingSlice.reducer;
