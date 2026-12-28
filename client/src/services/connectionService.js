import api from './api';

export const connectionService = {
  getMyConnections: async () => {
    const { data } = await api.get('/connections');
    return data.data;
  },
  getPendingRequests: async () => {
    const { data } = await api.get('/connections/requests/pending');
    return data.data;
  },
  getSentRequests: async () => {
    const { data } = await api.get('/connections/requests/sent');
    return data.data;
  },
  getStatus: async (userId) => {
    const { data } = await api.get(`/connections/status/${userId}`);
    return data.data;
  },
  sendRequest: async (userId) => {
    const { data } = await api.post(`/connections/request/${userId}`);
    return data;
  },
  acceptRequest: async (connectionId) => {
    const { data } = await api.patch(`/connections/${connectionId}/accept`);
    return data;
  },
  rejectRequest: async (connectionId) => {
    const { data } = await api.patch(`/connections/${connectionId}/reject`);
    return data;
  },
  cancelRequest: async (connectionId) => {
    const { data } = await api.delete(`/connections/${connectionId}/cancel`);
    return data;
  },
  removeConnection: async (connectionId) => {
    const { data } = await api.delete(`/connections/${connectionId}`);
    return data;
  },
  getSuggestedUsers: async (limit = 6) => {
    const { data } = await api.get('/users/suggested', { params: { limit } });
    return data.data;
  },
  search: async (params) => {
    const { data } = await api.get('/search', { params });
    return data.data;
  },
};

export default connectionService;
