import api from './api';

export const verificationService = {
  async getAll(params = {}) {
    const { data } = await api.get('/verifications', { params });
    return data;
  },
  async upload({ studentId, documentType, documentTitle, documentNumber, file }) {
    const formData = new FormData();
    formData.append('studentId', studentId);
    formData.append('documentType', documentType);
    formData.append('documentTitle', documentTitle);
    if (documentNumber) formData.append('documentNumber', documentNumber);
    if (file) formData.append('file', file);

    const { data } = await api.post('/verifications', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return data;
  },
  async review(id, payload) {
    const { data } = await api.patch(`/verifications/${id}/review`, payload);
    return data;
  },
  async remove(id) {
    const { data } = await api.delete(`/verifications/${id}`);
    return data;
  },
};
