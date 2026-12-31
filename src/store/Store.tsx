import { configureStore, type Middleware } from '@reduxjs/toolkit';

import { authApi } from './authStore'; 
import { PatientAPI } from './PatientSrore';
import { analytics } from './analytics.Store';
import { AppointmentAPI } from './Appointment.Store';
import { MedicalRecordStore } from './Medical.Record.Store';
import { Invoices } from '../store/invoices.Store';
import { sessionExpired } from './authEvents';

const resetApiCacheOnSessionExpired: Middleware = ({ dispatch }) => (next) => (action) => {
  const result = next(action);

  if (sessionExpired.match(action)) {
    dispatch(authApi.util.resetApiState());
    dispatch(PatientAPI.util.resetApiState());
    dispatch(analytics.util.resetApiState());
    dispatch(AppointmentAPI.util.resetApiState());
    dispatch(MedicalRecordStore.util.resetApiState());
    dispatch(Invoices.util.resetApiState());
  }

  return result;
};

export const store = configureStore({
  reducer: {

    [authApi.reducerPath]: authApi.reducer,
    [PatientAPI.reducerPath]: PatientAPI.reducer,
    [analytics.reducerPath]: analytics.reducer,
    [AppointmentAPI.reducerPath]: AppointmentAPI.reducer,
    [MedicalRecordStore.reducerPath]: MedicalRecordStore.reducer,
    [Invoices.reducerPath]: Invoices.reducer,
  },

  middleware: (getDefaultMiddleware) =>  getDefaultMiddleware().concat(resetApiCacheOnSessionExpired,
    authApi.middleware, PatientAPI.middleware, analytics.middleware, AppointmentAPI.middleware,
    MedicalRecordStore.middleware, Invoices.middleware
  ),
});
