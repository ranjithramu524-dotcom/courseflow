import api from './api';

export const resumeService = {
  async getStudentResume(studentId) {
    const { data } = await api.get(`/resumes/${encodeURIComponent(studentId)}`);
    return data.data;
  },
  async saveConfig(studentId, payload) {
    const { data } = await api.put(`/resumes/${encodeURIComponent(studentId)}`, payload);
    return data.data;
  },
  async addExperience(studentId, payload) {
    const { data } = await api.post(`/resumes/${encodeURIComponent(studentId)}/experiences`, payload);
    return data.data;
  },
  async removeExperience(studentId, expId) {
    const { data } = await api.delete(`/resumes/${encodeURIComponent(studentId)}/experiences/${expId}`);
    return data.data;
  },
};
