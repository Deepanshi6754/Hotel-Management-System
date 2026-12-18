import api from './api';

export const guestService = {
  list: (params) => api.get('/guests', { params }),
  getById: (id) => api.get(`/guests/${id}`),
  create: (payload) => api.post('/guests', payload),
  update: (id, payload) => api.patch(`/guests/${id}`, payload),
  archive: (id) => api.delete(`/guests/${id}`),
};

export const reservationService = {
  checkAvailability: (params) => api.get('/reservations/availability', { params }),
  getCalendar: (params) => api.get('/reservations/calendar', { params }),
  list: (params) => api.get('/reservations', { params }),
  getById: (id) => api.get(`/reservations/${id}`),
  create: (payload) => api.post('/reservations', payload),
  update: (id, payload) => api.patch(`/reservations/${id}`, payload),
  cancel: (id, reason = '') => api.patch(`/reservations/${id}/cancel`, { reason }),
};

export const stayService = {
  list: (params) => api.get('/stays', { params }),
  getById: (id) => api.get(`/stays/${id}`),
  checkIn: (payload) => api.post('/stays/check-in', payload),
  checkOut: (payload) => api.post('/stays/check-out', payload),
};
