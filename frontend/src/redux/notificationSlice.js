import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { notificationService } from '../services/operationsService';

export const fetchNotifications = createAsyncThunk('notifications/fetchAll', async (params = {}, { rejectWithValue }) => {
  try {
    return await notificationService.list(params);
  } catch (err) {
    return rejectWithValue(err.message);
  }
});

export const markNotificationRead = createAsyncThunk('notifications/markRead', async (id) => {
  const res = await notificationService.markRead(id);
  return res.data;
});

export const markAllNotificationsRead = createAsyncThunk('notifications/markAllRead', async () => {
  await notificationService.markAllRead();
});

const notificationSlice = createSlice({
  name: 'notifications',
  initialState: {
    items: [],
    unreadCount: 0,
    loading: false,
  },
  reducers: {
    pushNotificationRealtime: (state, action) => {
      if (!action.payload?._id) return;
      state.items.unshift(action.payload);
      state.unreadCount += 1;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchNotifications.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchNotifications.fulfilled, (state, action) => {
        state.loading = false;
        state.items = action.payload?.data || [];
        state.unreadCount = action.payload?.meta?.unreadCount ?? state.items.filter((i) => !i.isRead).length;
      })
      .addCase(markNotificationRead.fulfilled, (state, action) => {
        state.items = state.items.map((n) => (n._id === action.payload._id ? action.payload : n));
        state.unreadCount = Math.max(0, state.unreadCount - 1);
      })
      .addCase(markAllNotificationsRead.fulfilled, (state) => {
        state.items = state.items.map((n) => ({ ...n, isRead: true }));
        state.unreadCount = 0;
      });
  },
});

export const { pushNotificationRealtime } = notificationSlice.actions;
export default notificationSlice.reducer;
