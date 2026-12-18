import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { maintenanceService } from '../services/operationsService';

export const fetchMaintenanceRequests = createAsyncThunk('maintenance/fetchAll', async (params = {}, { rejectWithValue }) => {
  try {
    return await maintenanceService.list(params);
  } catch (err) {
    return rejectWithValue(err.message);
  }
});

export const createMaintenanceRequest = createAsyncThunk('maintenance/create', async (payload, { rejectWithValue }) => {
  try {
    const res = await maintenanceService.create(payload);
    return res.data;
  } catch (err) {
    return rejectWithValue(err.message);
  }
});

export const updateMaintenanceRequest = createAsyncThunk('maintenance/update', async ({ id, payload }, { rejectWithValue }) => {
  try {
    const res = await maintenanceService.update(id, payload);
    return res.data;
  } catch (err) {
    return rejectWithValue(err.message);
  }
});

const maintenanceSlice = createSlice({
  name: 'maintenance',
  initialState: {
    items: [],
    pagination: { page: 1, limit: 20, total: 0, totalPages: 1 },
    loading: false,
    error: null,
  },
  reducers: {
    upsertMaintenanceRealtime: (state, action) => {
      const updated = action.payload;
      if (!updated?._id) return;
      const idx = state.items.findIndex((m) => m._id === updated._id);
      if (idx >= 0) state.items[idx] = { ...state.items[idx], ...updated };
      else state.items.unshift(updated);
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchMaintenanceRequests.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchMaintenanceRequests.fulfilled, (state, action) => {
        state.loading = false;
        state.items = action.payload?.data || [];
        if (action.payload?.meta) state.pagination = action.payload.meta;
      })
      .addCase(fetchMaintenanceRequests.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(createMaintenanceRequest.fulfilled, (state, action) => {
        state.items.unshift(action.payload);
      })
      .addCase(updateMaintenanceRequest.fulfilled, (state, action) => {
        state.items = state.items.map((m) => (m._id === action.payload._id ? action.payload : m));
      });
  },
});

export const { upsertMaintenanceRealtime } = maintenanceSlice.actions;
export default maintenanceSlice.reducer;
