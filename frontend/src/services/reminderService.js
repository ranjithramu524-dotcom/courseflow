import api from './api';

export const reminderService = {
  async getAll(params = {}) {
    const { data } = await api.get('/reminders', { params });
    return data;
  },
  async create(payload) {
    const { data } = await api.post('/reminders', payload);
    return data;
  },
  async update(id, payload) {
    const { data } = await api.put(`/reminders/${id}`, payload);
    return data;
  },
  async updateStatus(id, status) {
    const { data } = await api.patch(`/reminders/${id}/status`, { status });
    return data;
  },
  async remove(id) {
    const { data } = await api.delete(`/reminders/${id}`);
    return data;
  },
};
