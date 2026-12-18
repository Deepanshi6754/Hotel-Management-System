import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { customerService } from '../services/customerService';

export const fetchCustomerDashboard = createAsyncThunk(
  'customer/dashboard',
  async (_, { rejectWithValue }) => {
    try {
      const res = await customerService.getDashboard();
      return res.data;
    } catch (err) {
      return rejectWithValue(err.message);
    }
  }
);

export const fetchCustomerHotels = createAsyncThunk(
  'customer/hotels',
  async (params = {}, { rejectWithValue }) => {
    try {
      const res = await customerService.listHotels(params);
      return res.data;
    } catch (err) {
      return rejectWithValue(err.message);
    }
  }
);

export const fetchCustomerRooms = createAsyncThunk(
  'customer/rooms',
  async (params = {}, { rejectWithValue }) => {
    try {
      const res = await customerService.listRooms(params);
      return res;
    } catch (err) {
      return rejectWithValue(err.message);
    }
  }
);

export const fetchCustomerBookings = createAsyncThunk(
  'customer/bookings',
  async (params = {}, { rejectWithValue }) => {
    try {
      const res = await customerService.listBookings(params);
      return res;
    } catch (err) {
      return rejectWithValue(err.message);
    }
  }
);

export const fetchCustomerActiveStay = createAsyncThunk(
  'customer/activeStay',
  async (_, { rejectWithValue }) => {
    try {
      const res = await customerService.getActiveStay();
      return res.data;
    } catch (err) {
      return rejectWithValue(err.message);
    }
  }
);

export const fetchCustomerNotifications = createAsyncThunk(
  'customer/notifications',
  async (params = {}, { rejectWithValue }) => {
    try {
      const res = await customerService.listNotifications(params);
      return res;
    } catch (err) {
      return rejectWithValue(err.message);
    }
  }
);

export const markCustomerNotificationRead = createAsyncThunk(
  'customer/markNotificationRead',
  async (id, { rejectWithValue }) => {
    try {
      const res = await customerService.markNotificationRead(id);
      return res.data;
    } catch (err) {
      return rejectWithValue(err.message);
    }
  }
);

export const markAllCustomerNotificationsRead = createAsyncThunk(
  'customer/markAllNotificationsRead',
  async (_, { rejectWithValue }) => {
    try {
      await customerService.markAllNotificationsRead();
      return true;
    } catch (err) {
      return rejectWithValue(err.message);
    }
  }
);

const customerSlice = createSlice({
  name: 'customer',
  initialState: {
    dashboard: null,
    hotels: [],
    rooms: [],
    roomsPagination: { page: 1, limit: 20, total: 0, totalPages: 1 },
    bookings: [],
    bookingsPagination: { page: 1, limit: 20, total: 0, totalPages: 1 },
    activeStay: null,
    notifications: [],
    unreadCount: 0,
    loading: false,
    error: null,
  },
  reducers: {
    pushCustomerNotificationRealtime: (state, action) => {
      if (!action.payload?._id) return;
      if (!state.notifications.some((n) => n._id === action.payload._id)) {
        state.notifications.unshift(action.payload);
        if (!action.payload.isRead) state.unreadCount += 1;
      }
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchCustomerDashboard.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchCustomerDashboard.fulfilled, (state, action) => {
        state.loading = false;
        state.dashboard = action.payload;
      })
      .addCase(fetchCustomerDashboard.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(fetchCustomerHotels.fulfilled, (state, action) => {
        state.hotels = action.payload || [];
      })
      .addCase(fetchCustomerRooms.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchCustomerRooms.fulfilled, (state, action) => {
        state.loading = false;
        state.rooms = action.payload?.data || [];
        if (action.payload?.meta) state.roomsPagination = action.payload.meta;
      })
      .addCase(fetchCustomerRooms.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(fetchCustomerBookings.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchCustomerBookings.fulfilled, (state, action) => {
        state.loading = false;
        state.bookings = action.payload?.data || [];
        if (action.payload?.meta) state.bookingsPagination = action.payload.meta;
      })
      .addCase(fetchCustomerBookings.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(fetchCustomerActiveStay.fulfilled, (state, action) => {
        state.activeStay = action.payload;
      })
      .addCase(fetchCustomerNotifications.fulfilled, (state, action) => {
        state.notifications = action.payload?.data || [];
        state.unreadCount = action.payload?.meta?.unreadCount || 0;
      })
      .addCase(markCustomerNotificationRead.fulfilled, (state, action) => {
        const updated = action.payload;
        const target = state.notifications.find((n) => n._id === updated?._id);
        if (target && !target.isRead) {
          target.isRead = true;
          state.unreadCount = Math.max(0, state.unreadCount - 1);
        }
      })
      .addCase(markAllCustomerNotificationsRead.fulfilled, (state) => {
        state.notifications.forEach((n) => {
          n.isRead = true;
        });
        state.unreadCount = 0;
      });
  },
});

export const { pushCustomerNotificationRealtime } = customerSlice.actions;
export default customerSlice.reducer;
