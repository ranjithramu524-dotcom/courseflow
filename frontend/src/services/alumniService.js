import api from './api';

export const alumniService = {
  async getAlumni(params = {}) {
    const { data } = await api.get('/alumni', { params });
    return data.data;
  },
  async createAlumni(payload) {
    const { data } = await api.post('/alumni', payload);
    return data.data;
  },
  async deleteAlumni(id) {
    const { data } = await api.delete(`/alumni/${id}`);
    return data;
  },
  async getMentorships() {
    const { data } = await api.get('/alumni/mentorships');
    return data.data;
  },
  async requestMentorship(payload) {
    const { data } = await api.post('/alumni/mentorships', payload);
    return data.data;
  },
  async updateMentorshipStatus(id, status) {
    const { data } = await api.patch(`/alumni/mentorships/${id}`, { status });
    return data.data;
  },
};
