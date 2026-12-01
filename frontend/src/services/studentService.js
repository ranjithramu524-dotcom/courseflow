import api from './api';

const buildStudentFormData = (payload) => {
  const formData = new FormData();
  Object.entries(payload).forEach(([key, value]) => {
    if (value === undefined || value === null) return;
    if (key === 'profilePhotoFile') {
      if (value instanceof File) {
        formData.append('profilePhoto', value);
      }
      return;
    }
    formData.append(key, value);
  });
  return formData;
};

export const studentService = {
  async getNextStudentId() {
    const { data } = await api.get('/students/next-id');
    return data.studentId;
  },

  async getStats() {
    const { data } = await api.get('/students/stats');
    return data.data;
  },

  async getStudents(params = {}) {
    const { data } = await api.get('/students', { params });
    return data;
  },

  async searchStudents(params = {}) {
    const { data } = await api.get('/students/search', { params });
    return data;
  },

  async getStudentById(id) {
    const { data } = await api.get(`/students/${encodeURIComponent(id)}`);
    return data.data;
  },

  async createStudent(payload) {
    const formData = buildStudentFormData(payload);
    const { data } = await api.post('/students', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return data;
  },

  async updateStudent(id, payload) {
    const formData = buildStudentFormData(payload);
    const { data } = await api.put(`/students/${encodeURIComponent(id)}`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return data;
  },

  async updateStatus(id, status) {
    const { data } = await api.patch(`/students/${encodeURIComponent(id)}/status`, { status });
    return data;
  },

  async deleteStudent(id) {
    const { data } = await api.delete(`/students/${encodeURIComponent(id)}`);
    return data;
  },
};
