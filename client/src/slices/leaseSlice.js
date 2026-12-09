import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api, { getErrorMessage } from '../api';

// Gets all leases from the server
export const fetchLeases = createAsyncThunk('leases/fetch', async (_, { rejectWithValue }) => {
  try {
    const response = await api.get('/leases');
    return response.data;
  } catch (error) {
    return rejectWithValue(getErrorMessage(error));
  }
});

// Sends a new lease to the server (the server calculates the total)
export const createLease = createAsyncThunk('leases/create', async (data, { rejectWithValue }) => {
  try {
    const response = await api.post('/leases', data);
    return response.data;
  } catch (error) {
    return rejectWithValue(getErrorMessage(error));
  }
});

// Sends the changes of a lease to the server
export const updateLease = createAsyncThunk('leases/update', async ({ id, data }, { rejectWithValue }) => {
  try {
    const response = await api.put(`/leases/${id}`, data);
    return response.data;
  } catch (error) {
    return rejectWithValue(getErrorMessage(error));
  }
});

// Asks the server to delete a lease
export const deleteLease = createAsyncThunk('leases/delete', async (id, { rejectWithValue }) => {
  try {
    await api.delete(`/leases/${id}`);
    return id;
  } catch (error) {
    return rejectWithValue(getErrorMessage(error));
  }
});

const leaseSlice = createSlice({
  name: 'leases',
  initialState: { items: [], loading: false, error: null },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchLeases.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchLeases.fulfilled, (state, action) => {
        state.loading = false;
        state.items = action.payload;
      })
      .addCase(fetchLeases.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(createLease.fulfilled, (state, action) => {
        state.items.unshift(action.payload);
      })
      .addCase(updateLease.fulfilled, (state, action) => {
        const index = state.items.findIndex((item) => item._id === action.payload._id);
        if (index !== -1) {
          state.items[index] = action.payload;
        }
      })
      .addCase(deleteLease.fulfilled, (state, action) => {
        state.items = state.items.filter((item) => item._id !== action.payload);
      });
  },
});

export default leaseSlice.reducer;
