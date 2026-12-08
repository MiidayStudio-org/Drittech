import apiClient from './apiClient';

export const billingService = {
  getInvoices: async (params = {}) => {
    return apiClient.get('/billing/invoices', { params });
  },

  createInvoice: async (data) => {
    return apiClient.post('/billing/invoices', data);
  },

  payInvoice: async (id, data = {}) => {
    return apiClient.post(`/billing/invoices/${id}/pay`, data);
  },

  waiveInvoice: async (id, data = {}) => {
    return apiClient.post(`/billing/invoices/${id}/waive`, data);
  },

  triggerWebhookPayment: async (data) => {
    return apiClient.post('/billing/webhook/payment', data);
  },

  getInvoicePdfUrl: (id) => {
    const base = import.meta.env.VITE_API_BASE_URL || '/api/v1';
    return `${base}/billing/invoices/${id}/pdf`;
  },
};
