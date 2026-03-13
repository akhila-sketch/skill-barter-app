import api from './api';

export const sessionService = {
  create: async (data) => {
    const res = await api.post('/sessions', data);
    return res.data;
  },
  getAll: async (status) => {
    const url = status ? `/sessions?status=${status}` : '/sessions';
    const res = await api.get(url);
    return res.data;
  },
  getHistory: async () => {
    const res = await api.get('/sessions/history');
    return res.data;
  },
  update: async (id, data) => {
    const res = await api.put(`/sessions/${id}`, data);
    return res.data;
  },
};
