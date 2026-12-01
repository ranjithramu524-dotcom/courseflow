import api from './api';

export const assessmentService = {
  async getTests() {
    const { data } = await api.get('/assessments/tests');
    return data.data;
  },
  async createTest(payload) {
    const { data } = await api.post('/assessments/tests', payload);
    return data.data;
  },
  async deleteTest(id) {
    const { data } = await api.delete(`/assessments/tests/${id}`);
    return data;
  },
  async submitAttempt(testId, payload) {
    const { data } = await api.post(`/assessments/tests/${testId}/submit`, payload);
    return data.data;
  },
  async getAttempts(params = {}) {
    const { data } = await api.get('/assessments/attempts', { params });
    return data.data;
  },
};
