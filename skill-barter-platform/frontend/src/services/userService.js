import api from './api';

export const userService = {
  getById: async (id) => {
    const res = await api.get(`/users/${id}`);
    return res.data;
  },
  getMe: async () => {
    const res = await api.get('/users/me');
    return res.data;
  },
  update: async (formData) => {
    const res = await api.put('/users/update', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return res.data;
  },
  changePassword: async (data) => {
    const res = await api.put('/users/change-password', data);
    return res.data;
  },
  search: async (q) => {
    const res = await api.get(`/users/search?q=${q}`);
    return res.data;
  },
};
