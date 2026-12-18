import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { billingService } from '../services/operationsService';

export const fetchPayments = createAsyncThunk('payments/fetchAll', async (params = {}, { rejectWithValue }) => {
  try {
    return await billingService.listPayments(params);
  } catch (err) {
    return rejectWithValue(err.message);
  }
});

export const recordPayment = createAsyncThunk('payments/record', async (payload, { rejectWithValue }) => {
  try {
    const res = await billingService.recordPayment(payload);
    return res.data;
  } catch (err) {
    return rejectWithValue(err.message);
  }
});

const paymentSlice = createSlice({
  name: 'payments',
  initialState: {
    items: [],
    pagination: { page: 1, limit: 20, total: 0, totalPages: 1 },
    loading: false,
    error: null,
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchPayments.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchPayments.fulfilled, (state, action) => {
        state.loading = false;
        state.items = action.payload?.data || [];
        if (action.payload?.meta) state.pagination = action.payload.meta;
      })
      .addCase(fetchPayments.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(recordPayment.fulfilled, (state, action) => {
        if (action.payload?.payment) state.items.unshift(action.payload.payment);
      });
  },
});

export default paymentSlice.reducer;
