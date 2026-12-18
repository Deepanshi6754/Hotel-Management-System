import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { reservationService } from '../services/reservationService';

export const fetchReservations = createAsyncThunk('reservations/fetchAll', async (params = {}, { rejectWithValue }) => {
  try {
    return await reservationService.list(params);
  } catch (err) {
    return rejectWithValue(err.message);
  }
});

export const fetchReservationById = createAsyncThunk('reservations/fetchById', async (id, { rejectWithValue }) => {
  try {
    const res = await reservationService.getById(id);
    return res.data;
  } catch (err) {
    return rejectWithValue(err.message);
  }
});

export const fetchCalendar = createAsyncThunk('reservations/calendar', async (params = {}, { rejectWithValue }) => {
  try {
    const res = await reservationService.getCalendar(params);
    return res.data;
  } catch (err) {
    return rejectWithValue(err.message);
  }
});

export const createReservation = createAsyncThunk('reservations/create', async (payload, { rejectWithValue }) => {
  try {
    const res = await reservationService.create(payload);
    return res.data;
  } catch (err) {
    return rejectWithValue(err.message);
  }
});

export const updateReservation = createAsyncThunk('reservations/update', async ({ id, payload }, { rejectWithValue }) => {
  try {
    const res = await reservationService.update(id, payload);
    return res.data;
  } catch (err) {
    return rejectWithValue(err.message);
  }
});

export const cancelReservation = createAsyncThunk('reservations/cancel', async ({ id, reason }, { rejectWithValue }) => {
  try {
    const res = await reservationService.cancel(id, reason);
    return res.data;
  } catch (err) {
    return rejectWithValue(err.message);
  }
});

const reservationSlice = createSlice({
  name: 'reservations',
  initialState: {
    items: [],
    currentReservation: null,
    calendar: { rooms: [], reservations: [] },
    pagination: { page: 1, limit: 20, total: 0, totalPages: 1 },
    loading: false,
    saving: false,
    error: null,
  },
  reducers: {
    upsertReservationRealtime: (state, action) => {
      const updated = action.payload;
      if (!updated?._id) return;
      const idx = state.items.findIndex((r) => r._id === updated._id);
      if (idx >= 0) state.items[idx] = updated;
      else state.items.unshift(updated);
      if (state.currentReservation?._id === updated._id) {
        state.currentReservation = updated;
      }
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchReservations.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchReservations.fulfilled, (state, action) => {
        state.loading = false;
        state.items = action.payload?.data || [];
        if (action.payload?.meta) state.pagination = action.payload.meta;
      })
      .addCase(fetchReservations.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(fetchReservationById.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchReservationById.fulfilled, (state, action) => {
        state.loading = false;
        state.currentReservation = action.payload;
      })
      .addCase(fetchCalendar.fulfilled, (state, action) => {
        state.calendar = action.payload || { rooms: [], reservations: [] };
      })
      .addCase(createReservation.pending, (state) => {
        state.saving = true;
      })
      .addCase(createReservation.fulfilled, (state, action) => {
        state.saving = false;
        state.items.unshift(action.payload);
      })
      .addCase(createReservation.rejected, (state) => {
        state.saving = false;
      })
      .addCase(updateReservation.fulfilled, (state, action) => {
        state.currentReservation = action.payload;
        state.items = state.items.map((r) => (r._id === action.payload._id ? action.payload : r));
      })
      .addCase(cancelReservation.fulfilled, (state, action) => {
        state.items = state.items.map((r) =>
          r._id === action.payload._id ? { ...r, reservationStatus: 'cancelled' } : r
        );
      });
  },
});

export const { upsertReservationRealtime } = reservationSlice.actions;
export default reservationSlice.reducer;
