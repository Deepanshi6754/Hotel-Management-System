import api from './api';

export const customerService = {
  getDashboard: () => api.get('/customer/dashboard'),
  listHotels: (params) => api.get('/customer/hotels', { params }),
  listRooms: (params) => api.get('/customer/rooms', { params }),
  getRoomDetails: (roomTypeId) => api.get(`/customer/rooms/${roomTypeId}`),
  checkAvailability: (params) => api.get('/customer/availability', { params }),

  listBookings: (params) => api.get('/customer/bookings', { params }),
  createBooking: (payload) => api.post('/customer/bookings', payload),
  getBookingById: (id) => api.get(`/customer/bookings/${id}`),
  cancelBooking: (id, reason = '') => api.patch(`/customer/bookings/${id}/cancel`, { reason }),

  getActiveStay: () => api.get('/customer/stays/active'),

  listServices: (params) => api.get('/customer/services', { params }),
  requestService: (payload) => api.post('/customer/services/request', payload),

  listInvoices: (params) => api.get('/customer/invoices', { params }),
  getInvoiceById: (id) => api.get(`/customer/invoices/${id}`),

  listPayments: (params) => api.get('/customer/payments', { params }),
  recordPayment: (payload) => api.post('/customer/payments', payload),

  listNotifications: (params) => api.get('/customer/notifications', { params }),
  markNotificationRead: (id) => api.patch(`/customer/notifications/${id}/read`),
  markAllNotificationsRead: () => api.patch('/customer/notifications/read-all'),
};
