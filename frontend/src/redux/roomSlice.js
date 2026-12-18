import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { roomService } from '../services/roomService';

export const fetchRooms = createAsyncThunk('rooms/fetchAll', async (params = {}, { rejectWithValue }) => {
  try {
    return await roomService.list(params);
  } catch (err) {
    return rejectWithValue(err.message);
  }
});

export const fetchRoomById = createAsyncThunk('rooms/fetchById', async (id, { rejectWithValue }) => {
  try {
    const res = await roomService.getById(id);
    return res.data;
  } catch (err) {
    return rejectWithValue(err.message);
  }
});

export const createRoom = createAsyncThunk('rooms/create', async (payload, { rejectWithValue }) => {
  try {
    const res = await roomService.create(payload);
    return res.data;
  } catch (err) {
    return rejectWithValue(err.message);
  }
});

export const updateRoom = createAsyncThunk('rooms/update', async ({ id, payload }, { rejectWithValue }) => {
  try {
    const res = await roomService.update(id, payload);
    return res.data;
  } catch (err) {
    return rejectWithValue(err.message);
  }
});

export const updateRoomStatus = createAsyncThunk('rooms/updateStatus', async ({ id, payload }, { rejectWithValue }) => {
  try {
    const res = await roomService.updateStatus(id, payload);
    return res.data;
  } catch (err) {
    return rejectWithValue(err.message);
  }
});

export const archiveRoom = createAsyncThunk('rooms/archive', async (id, { rejectWithValue }) => {
  try {
    await roomService.archive(id);
    return id;
  } catch (err) {
    return rejectWithValue(err.message);
  }
});

const roomSlice = createSlice({
  name: 'rooms',
  initialState: {
    items: [],
    currentRoom: null,
    pagination: { page: 1, limit: 50, total: 0, totalPages: 1 },
    loading: false,
    saving: false,
    error: null,
  },
  reducers: {
    upsertRoomRealtime: (state, action) => {
      const updated = action.payload;
      if (!updated?._id) return;
      const idx = state.items.findIndex((r) => r._id === updated._id);
      if (idx >= 0) {
        state.items[idx] = { ...state.items[idx], ...updated };
      }
      if (state.currentRoom?._id === updated._id) {
        state.currentRoom = { ...state.currentRoom, ...updated };
      }
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchRooms.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchRooms.fulfilled, (state, action) => {
        state.loading = false;
        state.items = action.payload?.data || [];
        if (action.payload?.meta) state.pagination = action.payload.meta;
      })
      .addCase(fetchRooms.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(fetchRoomById.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchRoomById.fulfilled, (state, action) => {
        state.loading = false;
        state.currentRoom = action.payload;
      })
      .addCase(createRoom.fulfilled, (state, action) => {
        state.items.push(action.payload);
      })
      .addCase(updateRoom.fulfilled, (state, action) => {
        state.currentRoom = action.payload;
        state.items = state.items.map((r) => (r._id === action.payload._id ? action.payload : r));
      })
      .addCase(updateRoomStatus.fulfilled, (state, action) => {
        state.items = state.items.map((r) => (r._id === action.payload._id ? { ...r, ...action.payload } : r));
        if (state.currentRoom?._id === action.payload._id) {
          state.currentRoom = { ...state.currentRoom, ...action.payload };
        }
      })
      .addCase(archiveRoom.fulfilled, (state, action) => {
        state.items = state.items.filter((r) => r._id !== action.payload);
      });
  },
});

export const { upsertRoomRealtime } = roomSlice.actions;
export default roomSlice.reducer;
