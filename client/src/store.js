import { configureStore } from '@reduxjs/toolkit';
import authReducer from './slices/authSlice';
import propertyReducer from './slices/propertySlice';
import leaseReducer from './slices/leaseSlice';

// The Redux store that keeps the data of the whole app
const store = configureStore({
  reducer: {
    auth: authReducer,
    properties: propertyReducer,
    leases: leaseReducer,
  },
});

export default store;
