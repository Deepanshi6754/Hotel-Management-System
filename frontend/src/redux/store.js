import { configureStore } from '@reduxjs/toolkit';
import authReducer from './authSlice';
import hotelReducer from './hotelSlice';
import roomTypeReducer from './roomTypeSlice';
import roomReducer from './roomSlice';
import guestReducer from './guestSlice';
import reservationReducer from './reservationSlice';
import housekeepingReducer from './housekeepingSlice';
import maintenanceReducer from './maintenanceSlice';
import invoiceReducer from './invoiceSlice';
import paymentReducer from './paymentSlice';
import notificationReducer from './notificationSlice';
import dashboardReducer from './dashboardSlice';
import customerReducer from './customerSlice';

export const store = configureStore({
  reducer: {
    auth: authReducer,
    hotel: hotelReducer,
    roomTypes: roomTypeReducer,
    rooms: roomReducer,
    guests: guestReducer,
    reservations: reservationReducer,
    housekeeping: housekeepingReducer,
    maintenance: maintenanceReducer,
    invoices: invoiceReducer,
    payments: paymentReducer,
    notifications: notificationReducer,
    dashboard: dashboardReducer,
    customer: customerReducer,
  },
});

export default store;
