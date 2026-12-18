import api from './api';

export const roomTypeService = {
  list: (params) => api.get('/room-types', { params }),
  getById: (id) => api.get(`/room-types/${id}`),
  create: (payload) => api.post('/room-types', payload),
  update: (id, payload) => api.patch(`/room-types/${id}`, payload),
  updateStatus: (id, status) => api.patch(`/room-types/${id}/status`, { status }),
  archive: (id) => api.delete(`/room-types/${id}`),
};

export const roomService = {
  list: (params) => api.get('/rooms', { params }),
  getById: (id) => api.get(`/rooms/${id}`),
  create: (payload) => api.post('/rooms', payload),
  update: (id, payload) => api.patch(`/rooms/${id}`, payload),
  updateStatus: (id, payload) => api.patch(`/rooms/${id}/status`, payload),
  bulkStatus: (payload) => api.patch('/rooms/bulk-status', payload),
  archive: (id) => api.delete(`/rooms/${id}`),
};
