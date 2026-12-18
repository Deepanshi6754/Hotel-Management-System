import api from './api';

export const housekeepingService = {
  list: (params) => api.get('/housekeeping', { params }),
  create: (payload) => api.post('/housekeeping', payload),
  update: (id, payload) => api.patch(`/housekeeping/${id}`, payload),
};

export const maintenanceService = {
  list: (params) => api.get('/maintenance', { params }),
  create: (payload) => api.post('/maintenance', payload),
  update: (id, payload) => api.patch(`/maintenance/${id}`, payload),
};

export const billingService = {
  listInvoices: (params) => api.get('/invoices', { params }),
  getInvoiceById: (id) => api.get(`/invoices/${id}`),
  createInvoice: (payload) => api.post('/invoices', payload),
  addInvoiceItem: (id, payload) => api.post(`/invoices/${id}/items`, payload),
  applyDiscount: (id, discount) => api.patch(`/invoices/${id}/discount`, { discount }),

  listPayments: (params) => api.get('/payments', { params }),
  recordPayment: (payload) => api.post('/payments', payload),
  refundPayment: (id) => api.patch(`/payments/${id}/refund`),

  listServices: (params) => api.get('/services', { params }),
  createService: (payload) => api.post('/services', payload),
  updateService: (id, payload) => api.patch(`/services/${id}`, payload),
  deleteService: (id) => api.delete(`/services/${id}`),
  listServiceRequests: (params) => api.get('/services/requests', { params }),
  updateServiceRequest: (id, payload) => api.patch(`/services/requests/${id}`, payload),
};

export const reportService = {
  getDashboard: () => api.get('/reports/dashboard'),
  getAnalytics: (params) => api.get('/reports/analytics', { params }),
};

export const notificationService = {
  list: (params) => api.get('/notifications', { params }),
  markRead: (id) => api.patch(`/notifications/${id}/read`),
  markAllRead: () => api.patch('/notifications/read-all'),
};

export const auditService = {
  list: (params) => api.get('/audit-logs', { params }),
};

export const roleService = {
  list: () => api.get('/roles'),
};
