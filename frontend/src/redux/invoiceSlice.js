import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { billingService } from '../services/operationsService';

export const fetchInvoices = createAsyncThunk('invoices/fetchAll', async (params = {}, { rejectWithValue }) => {
  try {
    return await billingService.listInvoices(params);
  } catch (err) {
    return rejectWithValue(err.message);
  }
});

export const fetchInvoiceDetail = createAsyncThunk('invoices/fetchDetail', async (id, { rejectWithValue }) => {
  try {
    const res = await billingService.getInvoiceById(id);
    return res.data;
  } catch (err) {
    return rejectWithValue(err.message);
  }
});

const invoiceSlice = createSlice({
  name: 'invoices',
  initialState: {
    items: [],
    currentDetail: null,
    pagination: { page: 1, limit: 20, total: 0, totalPages: 1 },
    loading: false,
    error: null,
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchInvoices.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchInvoices.fulfilled, (state, action) => {
        state.loading = false;
        state.items = action.payload?.data || [];
        if (action.payload?.meta) state.pagination = action.payload.meta;
      })
      .addCase(fetchInvoices.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(fetchInvoiceDetail.fulfilled, (state, action) => {
        state.currentDetail = action.payload;
      });
  },
});

export default invoiceSlice.reducer;
