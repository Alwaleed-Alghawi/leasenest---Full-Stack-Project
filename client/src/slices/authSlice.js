import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api, { getErrorMessage } from '../api';

// Reads the saved user from the browser (if the user logged in before)
const getSavedUser = () => {
  try {
    return JSON.parse(localStorage.getItem('user'));
  } catch (error) {
    return null;
  }
};

const initialState = {
  user: getSavedUser(),
  token: localStorage.getItem('token'),
  loading: false,
};

// Sends the login details to the server
export const loginUser = createAsyncThunk('auth/login', async (data, { rejectWithValue }) => {
  try {
    const response = await api.post('/auth/login', data);
    return response.data;
  } catch (error) {
    return rejectWithValue(getErrorMessage(error));
  }
});

// Sends the registration details to the server
export const registerUser = createAsyncThunk('auth/register', async (data, { rejectWithValue }) => {
  try {
    const response = await api.post('/auth/register', data);
    return response.data;
  } catch (error) {
    return rejectWithValue(getErrorMessage(error));
  }
});

// Saves the logged in user and token in the state and in the browser
const saveLogin = (state, action) => {
  state.loading = false;
  state.user = action.payload.user;
  state.token = action.payload.token;
  localStorage.setItem('token', action.payload.token);
  localStorage.setItem('user', JSON.stringify(action.payload.user));
};

// Turns on the loading flag while a request is running
const startLoading = (state) => {
  state.loading = true;
};

// Turns off the loading flag when a request fails
const stopLoading = (state) => {
  state.loading = false;
};

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    // Logs the user out and clears the saved login
    logout: (state) => {
      state.user = null;
      state.token = null;
      localStorage.removeItem('token');
      localStorage.removeItem('user');
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(loginUser.pending, startLoading)
      .addCase(loginUser.fulfilled, saveLogin)
      .addCase(loginUser.rejected, stopLoading)
      .addCase(registerUser.pending, startLoading)
      .addCase(registerUser.fulfilled, saveLogin)
      .addCase(registerUser.rejected, stopLoading);
  },
});

export const { logout } = authSlice.actions;
export default authSlice.reducer;
