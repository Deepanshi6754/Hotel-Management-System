import api from './api';

export const userService = {
  getProfile: () => api.get('/users/profile'),
  updateProfile: (payload) => api.patch('/users/profile', payload),
  updateAvatar: (payload) => {
    if (payload instanceof FormData) {
      return api.patch('/users/profile/avatar', payload, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
    }
    return api.patch('/users/profile/avatar', payload);
  },
  listUsers: (params) => api.get('/users', { params }),
  createUser: (payload) => api.post('/users', payload),
  updateUser: (id, payload) => api.patch(`/users/${id}`, payload),
};
