import api from './api';

export const notificationService = {
  getAll: async ({ page = 1, limit = 30 } = {}) => {
    const { data } = await api.get('/notifications', { params: { page, limit } });
    return data;
  },
  markAsRead: async (id) => {
    const { data } = await api.patch(`/notifications/${id}/read`);
    return data;
  },
  markAllAsRead: async () => {
    const { data } = await api.patch('/notifications/read-all');
    return data;
  },
};

export default notificationService;
