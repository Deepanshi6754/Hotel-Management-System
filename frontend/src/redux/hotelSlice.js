import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { hotelService } from '../services/hotelService';
import { setMemoryAccessToken } from '../services/api';

export const fetchCurrentHotel = createAsyncThunk('hotel/fetchCurrent', async (_, { rejectWithValue }) => {
  try {
    const res = await hotelService.getCurrent();
    return res.data;
  } catch (err) {
    return rejectWithValue(err.message);
  }
});

export const fetchHotels = createAsyncThunk('hotel/fetchList', async (_, { rejectWithValue }) => {
  try {
    const res = await hotelService.list();
    return res.data;
  } catch (err) {
    return rejectWithValue(err.message);
  }
});

export const createHotel = createAsyncThunk('hotel/create', async (payload, { rejectWithValue }) => {
  try {
    const res = await hotelService.create(payload);
    return res.data;
  } catch (err) {
    return rejectWithValue(err.message);
  }
});

export const switchHotel = createAsyncThunk('hotel/switch', async (hotelId, { rejectWithValue }) => {
  try {
    const res = await hotelService.switchHotel(hotelId);
    if (res.data?.accessToken) {
      setMemoryAccessToken(res.data.accessToken);
    }
    return res.data;
  } catch (err) {
    return rejectWithValue(err.message);
  }
});

export const updateCurrentHotel = createAsyncThunk('hotel/updateCurrent', async (payload, { rejectWithValue }) => {
  try {
    const res = await hotelService.updateCurrent(payload);
    return res.data;
  } catch (err) {
    return rejectWithValue(err.message);
  }
});

export const updateHotelLogo = createAsyncThunk('hotel/updateLogo', async (payload, { rejectWithValue }) => {
  try {
    const res = await hotelService.updateLogo(payload);
    return res.data;
  } catch (err) {
    return rejectWithValue(err.message);
  }
});

const hotelSlice = createSlice({
  name: 'hotel',
  initialState: {
    current: null,
    hotels: [],
    loading: false,
    saving: false,
    error: null,
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchCurrentHotel.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchCurrentHotel.fulfilled, (state, action) => {
        state.loading = false;
        state.current = action.payload;
      })
      .addCase(fetchCurrentHotel.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(fetchHotels.fulfilled, (state, action) => {
        state.hotels = action.payload || [];
      })
      .addCase(createHotel.fulfilled, (state, action) => {
        state.hotels.unshift(action.payload);
      })
      .addCase(switchHotel.fulfilled, (state, action) => {
        if (action.payload?.hotel) state.current = action.payload.hotel;
      })
      .addCase(updateCurrentHotel.pending, (state) => {
        state.saving = true;
      })
      .addCase(updateCurrentHotel.fulfilled, (state, action) => {
        state.saving = false;
        state.current = action.payload;
      })
      .addCase(updateCurrentHotel.rejected, (state, action) => {
        state.saving = false;
        state.error = action.payload;
      })
      .addCase(updateHotelLogo.fulfilled, (state, action) => {
        state.current = action.payload;
      });
  },
});

export default hotelSlice.reducer;
