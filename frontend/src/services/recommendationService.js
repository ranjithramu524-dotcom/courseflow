import api from './api';

export const recommendationService = {
  async getCatalog() {
    const { data } = await api.get('/recommendations/catalog');
    return data.data;
  },
  async addCourse(payload) {
    const { data } = await api.post('/recommendations/catalog', payload);
    return data.data;
  },
  async matchCourses(payload) {
    const { data } = await api.post('/recommendations/match', payload);
    return data.data;
  },
  async toggleBookmark(payload) {
    const { data } = await api.post('/recommendations/bookmarks', payload);
    return data.data;
  },
};
