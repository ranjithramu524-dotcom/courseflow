import api from './api';

const buildAuthFormData = (payload) => {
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

export const authService = {
  async login({ identifier, password }) {
    const { data } = await api.post('/auth/login', { identifier, password });
    return data;
  },

  async registerStudentAccount(payload) {
    const formData = buildAuthFormData(payload);
    const { data } = await api.post('/auth/register-student', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return data;
  },

  async getMe() {
    const { data } = await api.get('/auth/me');
    return data.data;
  },
};
