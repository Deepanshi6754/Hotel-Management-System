import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { authService } from '../services/authService';
import { userService } from '../services/userService';
import { setMemoryAccessToken } from '../services/api';

const SESSION_HINT_KEY = 'he_session_hint';
const setSessionHint = (active) => {
  try {
    if (active) window.localStorage.setItem(SESSION_HINT_KEY, '1');
    else window.localStorage.removeItem(SESSION_HINT_KEY);
  } catch {
    // ignore storage errors
  }
};
const hasSessionHint = () => {
  try {
    return window.localStorage.getItem(SESSION_HINT_KEY) === '1';
  } catch {
    return true;
  }
};

export const initializeAuth = createAsyncThunk('auth/initialize', async (_, { rejectWithValue }) => {
  if (!hasSessionHint()) {
    return null;
  }
  try {
    const refreshRes = await authService.refresh();
    const accessToken = refreshRes?.data?.accessToken;
    if (!accessToken) {
      setSessionHint(false);
      return null;
    }
    setMemoryAccessToken(accessToken);
    const meRes = await authService.getMe();
    return meRes.data;
  } catch (err) {
    setMemoryAccessToken(null);
    setSessionHint(false);
    return rejectWithValue(err.message);
  }
});

export const login = createAsyncThunk('auth/login', async (credentials, { rejectWithValue }) => {
  try {
    const res = await authService.login(credentials);
    setMemoryAccessToken(res.data.accessToken);
    return res.data.user;
  } catch (error) {
    return rejectWithValue(error.message);
  }
});

export const register = createAsyncThunk('auth/register', async (payload, { rejectWithValue }) => {
  try {
    const res = await authService.register(payload);
    setMemoryAccessToken(res.data.accessToken);
    return res.data;
  } catch (error) {
    return rejectWithValue(error.message);
  }
});

export const registerCustomer = createAsyncThunk(
  'auth/registerCustomer',
  async (payload, { rejectWithValue }) => {
    try {
      const res = await authService.registerCustomer(payload);
      setMemoryAccessToken(res.data.accessToken);
      return res.data;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const getCurrentUser = createAsyncThunk('auth/getMe', async (_, { rejectWithValue }) => {
  try {
    const res = await authService.getMe();
    return res.data;
  } catch (error) {
    return rejectWithValue(error.message);
  }
});

export const logout = createAsyncThunk('auth/logout', async () => {
  try {
    await authService.logout();
  } finally {
    setMemoryAccessToken(null);
  }
});

export const logoutAll = createAsyncThunk('auth/logoutAll', async (_, { rejectWithValue }) => {
  try {
    await authService.logoutAll();
    setMemoryAccessToken(null);
  } catch (error) {
    return rejectWithValue(error.message);
  }
});

export const updateProfile = createAsyncThunk('auth/updateProfile', async (payload, { rejectWithValue }) => {
  try {
    const res = await userService.updateProfile(payload);
    return res.data;
  } catch (error) {
    return rejectWithValue(error.message);
  }
});

export const updateAvatar = createAsyncThunk('auth/updateAvatar', async (payload, { rejectWithValue }) => {
  try {
    const res = await userService.updateAvatar(payload);
    return res.data;
  } catch (error) {
    return rejectWithValue(error.message);
  }
});

export const fetchSessions = createAsyncThunk('auth/fetchSessions', async (_, { rejectWithValue }) => {
  try {
    const res = await authService.getSessions();
    return res.data;
  } catch (error) {
    return rejectWithValue(error.message);
  }
});

export const revokeSession = createAsyncThunk('auth/revokeSession', async (sessionId, { rejectWithValue }) => {
  try {
    await authService.revokeSession(sessionId);
    return sessionId;
  } catch (error) {
    return rejectWithValue(error.message);
  }
});

const authSlice = createSlice({
  name: 'auth',
  initialState: {
    user: null,
    isAuthenticated: false,
    initialized: false,
    loading: false,
    profileSaving: false,
    sessions: [],
    error: null,
  },
  reducers: {
    forceUnauthenticated: (state) => {
      state.user = null;
      state.isAuthenticated = false;
      state.sessions = [];
      state.initialized = true;
      setMemoryAccessToken(null);
    },
    clearAuthError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(initializeAuth.pending, (state) => {
        state.initialized = false;
      })
      .addCase(initializeAuth.fulfilled, (state, action) => {
        state.initialized = true;
        state.user = action.payload;
        state.isAuthenticated = Boolean(action.payload);
        setSessionHint(Boolean(action.payload));
      })
      .addCase(initializeAuth.rejected, (state) => {
        state.initialized = true;
        state.user = null;
        state.isAuthenticated = false;
        setSessionHint(false);
      })
      .addCase(login.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(login.fulfilled, (state, action) => {
        state.loading = false;
        state.initialized = true;
        state.user = action.payload;
        state.isAuthenticated = true;
        setSessionHint(true);
      })
      .addCase(login.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(register.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(register.fulfilled, (state, action) => {
        state.loading = false;
        state.initialized = true;
        state.user = action.payload.user;
        state.isAuthenticated = true;
        setSessionHint(true);
      })
      .addCase(register.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(registerCustomer.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(registerCustomer.fulfilled, (state, action) => {
        state.loading = false;
        state.initialized = true;
        state.user = action.payload.user;
        state.isAuthenticated = true;
        setSessionHint(true);
      })
      .addCase(registerCustomer.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(getCurrentUser.fulfilled, (state, action) => {
        state.user = action.payload;
        state.isAuthenticated = Boolean(action.payload);
      })
      .addCase(logout.fulfilled, (state) => {
        state.user = null;
        state.isAuthenticated = false;
        state.sessions = [];
        setSessionHint(false);
      })
      .addCase(logoutAll.fulfilled, (state) => {
        state.user = null;
        state.isAuthenticated = false;
        state.sessions = [];
        setSessionHint(false);
      })
      .addCase(updateProfile.pending, (state) => {
        state.profileSaving = true;
      })
      .addCase(updateProfile.fulfilled, (state, action) => {
        state.profileSaving = false;
        state.user = action.payload;
      })
      .addCase(updateProfile.rejected, (state) => {
        state.profileSaving = false;
      })
      .addCase(updateAvatar.fulfilled, (state, action) => {
        state.user = action.payload;
      })
      .addCase(fetchSessions.fulfilled, (state, action) => {
        state.sessions = action.payload || [];
      })
      .addCase(revokeSession.fulfilled, (state, action) => {
        state.sessions = state.sessions.filter((s) => s.id !== action.payload);
      });
  },
});

export const { forceUnauthenticated, clearAuthError } = authSlice.actions;
export default authSlice.reducer;
