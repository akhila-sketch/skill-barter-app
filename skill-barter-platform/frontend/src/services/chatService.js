import api from './api';

export const chatService = {
  sendMessage: async (data) => {
    const res = await api.post('/messages', data);
    return res.data;
  },
  getMessages: async (sessionId) => {
    const res = await api.get(`/messages/${sessionId}`);
    return res.data;
  },
};
