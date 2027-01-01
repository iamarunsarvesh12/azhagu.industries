import apiClient from './apiClient';

export const customerService = {
  async list() {
    return (await apiClient.get('/customers')).data;
  },
  async getProfile(cno: string) {
    return (await apiClient.get(`/admin/cno/${cno}/profile`)).data;
  },
  async uploadFile(file: File) {
    const formData = new FormData();
    formData.append('file', file);
    return (await apiClient.post('/admin/customers/upload', formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    })).data;
  },
  async create(data: any) {
    return (await apiClient.post('/admin/customers', data)).data;
  },
  async update(cno: string, data: any) {
    return (await apiClient.patch(`/admin/customers/${cno}`, data)).data;
  },
  async closeRental(cno: string, closeDate: string) {
    const formData = new FormData();
    formData.append('close_date', closeDate);
    return (await apiClient.post(`/admin/customers/${cno}/close`, formData)).data;
  }
};

export const paymentService = {
  async recordPayment(data: any) {
    return (await apiClient.post('/payments', data)).data;
  }
};
