import api from './api';

export const placementService = {
  async getOverview() {
    const { data } = await api.get('/placements/overview');
    return data.data;
  },
  async getDrives() {
    const { data } = await api.get('/placements/drives');
    return data.data;
  },
  async createDrive(payload) {
    const { data } = await api.post('/placements/drives', payload);
    return data.data;
  },
  async updateDrive(id, payload) {
    const { data } = await api.put(`/placements/drives/${id}`, payload);
    return data.data;
  },
  async deleteDrive(id) {
    const { data } = await api.delete(`/placements/drives/${id}`);
    return data;
  },
  async checkEligibility(driveId) {
    const { data } = await api.get(`/placements/drives/${driveId}/eligibility`);
    return data.data;
  },
  async getRecords(params = {}) {
    const { data } = await api.get('/placements/records', { params });
    return data.data;
  },
  async saveRecord(payload) {
    const { data } = await api.post('/placements/records', payload);
    return data.data;
  },
  async updateRecord(id, payload) {
    const { data } = await api.put(`/placements/records/${id}`, payload);
    return data.data;
  },
  async deleteRecord(id) {
    const { data } = await api.delete(`/placements/records/${id}`);
    return data;
  },
};
