import api from './api';

export const hotelService = {
  getCurrent: () => api.get('/hotels/current'),
  list: () => api.get('/hotels'),
  create: (payload) => api.post('/hotels', payload),
  switchHotel: (hotelId) => api.patch(`/hotels/switch/${hotelId}`),
  updateCurrent: (payload) => api.patch('/hotels/current', payload),
  updateLogo: (payload) => {
    if (payload instanceof FormData) {
      return api.patch('/hotels/current/logo', payload, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
    }
    return api.patch('/hotels/current/logo', payload);
  },
};
