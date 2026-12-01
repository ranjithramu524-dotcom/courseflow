import api from './api';

export const portfolioService = {
  async listAll() {
    const { data } = await api.get('/portfolios');
    return data.data;
  },
  async getByStudent(studentId) {
    const { data } = await api.get(`/portfolios/student/${encodeURIComponent(studentId)}`);
    return data.data;
  },
  async updateProfile(studentId, payload) {
    const { data } = await api.put(`/portfolios/student/${encodeURIComponent(studentId)}`, payload);
    return data.data;
  },
  async addSkill(studentId, payload) {
    const { data } = await api.post(`/portfolios/student/${encodeURIComponent(studentId)}/skills`, payload);
    return data.data;
  },
  async removeSkill(studentId, itemId) {
    const { data } = await api.delete(`/portfolios/student/${encodeURIComponent(studentId)}/skills/${itemId}`);
    return data.data;
  },
  async addProject(studentId, payload) {
    const { data } = await api.post(`/portfolios/student/${encodeURIComponent(studentId)}/projects`, payload);
    return data.data;
  },
  async removeProject(studentId, itemId) {
    const { data } = await api.delete(`/portfolios/student/${encodeURIComponent(studentId)}/projects/${itemId}`);
    return data.data;
  },
  async addCertificate(studentId, payload) {
    const { data } = await api.post(`/portfolios/student/${encodeURIComponent(studentId)}/certificates`, payload);
    return data.data;
  },
  async removeCertificate(studentId, itemId) {
    const { data } = await api.delete(`/portfolios/student/${encodeURIComponent(studentId)}/certificates/${itemId}`);
    return data.data;
  },
  async addAchievement(studentId, payload) {
    const { data } = await api.post(`/portfolios/student/${encodeURIComponent(studentId)}/achievements`, payload);
    return data.data;
  },
  async removeAchievement(studentId, itemId) {
    const { data } = await api.delete(`/portfolios/student/${encodeURIComponent(studentId)}/achievements/${itemId}`);
    return data.data;
  },
};
