import api from './api';

export const eventService = {
  async getEvents() {
    const { data } = await api.get('/events');
    return data.data;
  },
  async createEvent(payload) {
    const { data } = await api.post('/events', payload);
    return data.data;
  },
  async deleteEvent(id) {
    const { data } = await api.delete(`/events/${id}`);
    return data;
  },
  async getCertificates(params = {}) {
    const { data } = await api.get('/events/certificates', { params });
    return data.data;
  },
  async issueCertificates(eventId, payload) {
    const { data } = await api.post(`/events/${eventId}/certificates`, payload);
    return data.data;
  },
  async revokeCertificate(certId) {
    const { data } = await api.delete(`/events/certificates/${certId}`);
    return data;
  },
};
