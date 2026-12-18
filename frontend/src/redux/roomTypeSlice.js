import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { roomTypeService } from '../services/roomService';

export const fetchRoomTypes = createAsyncThunk('roomTypes/fetchAll', async (params = {}, { rejectWithValue }) => {
  try {
    return await roomTypeService.list(params);
  } catch (err) {
    return rejectWithValue(err.message);
  }
});

export const createRoomType = createAsyncThunk('roomTypes/create', async (payload, { rejectWithValue }) => {
  try {
    const res = await roomTypeService.create(payload);
    return res.data;
  } catch (err) {
    return rejectWithValue(err.message);
  }
});

export const updateRoomType = createAsyncThunk('roomTypes/update', async ({ id, payload }, { rejectWithValue }) => {
  try {
    const res = await roomTypeService.update(id, payload);
    return res.data;
  } catch (err) {
    return rejectWithValue(err.message);
  }
});

export const updateRoomTypeStatus = createAsyncThunk('roomTypes/updateStatus', async ({ id, status }, { rejectWithValue }) => {
  try {
    const res = await roomTypeService.updateStatus(id, status);
    return res.data;
  } catch (err) {
    return rejectWithValue(err.message);
  }
});

export const archiveRoomType = createAsyncThunk('roomTypes/archive', async (id, { rejectWithValue }) => {
  try {
    await roomTypeService.archive(id);
    return id;
  } catch (err) {
    return rejectWithValue(err.message);
  }
});

const roomTypeSlice = createSlice({
  name: 'roomTypes',
  initialState: {
    items: [],
    pagination: { page: 1, limit: 20, total: 0, totalPages: 1 },
    loading: false,
    saving: false,
    error: null,
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchRoomTypes.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchRoomTypes.fulfilled, (state, action) => {
        state.loading = false;
        state.items = action.payload?.data || [];
        if (action.payload?.meta) state.pagination = action.payload.meta;
      })
      .addCase(fetchRoomTypes.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(createRoomType.pending, (state) => {
        state.saving = true;
      })
      .addCase(createRoomType.fulfilled, (state, action) => {
        state.saving = false;
        state.items.push(action.payload);
      })
      .addCase(createRoomType.rejected, (state) => {
        state.saving = false;
      })
      .addCase(updateRoomType.fulfilled, (state, action) => {
        state.saving = false;
        state.items = state.items.map((rt) => (rt._id === action.payload._id ? { ...rt, ...action.payload } : rt));
      })
      .addCase(updateRoomTypeStatus.fulfilled, (state, action) => {
        state.items = state.items.map((rt) => (rt._id === action.payload._id ? { ...rt, ...action.payload } : rt));
      })
      .addCase(archiveRoomType.fulfilled, (state, action) => {
        state.items = state.items.filter((rt) => rt._id !== action.payload);
      });
  },
});

export default roomTypeSlice.reducer;
