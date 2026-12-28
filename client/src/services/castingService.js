import api from './api';

export const castingService = {
  list: async (params = {}) => {
    const { data } = await api.get('/casting', { params });
    return data;
  },
  getMine: async () => {
    const { data } = await api.get('/casting/mine');
    return data.data;
  },
  getById: async (id) => {
    const { data } = await api.get(`/casting/${id}`);
    return data.data;
  },
  create: async (payload, imageFile = null) => {
    const formData = new FormData();
    Object.entries(payload).forEach(([key, val]) => {
      if (val !== undefined && val !== null) formData.append(key, val);
    });
    if (imageFile) formData.append('image', imageFile);
    const { data } = await api.post('/casting', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return data;
  },
  update: async (id, payload, imageFile = null) => {
    const formData = new FormData();
    Object.entries(payload).forEach(([key, val]) => {
      if (val !== undefined && val !== null) formData.append(key, val);
    });
    if (imageFile) formData.append('image', imageFile);
    const { data } = await api.put(`/casting/${id}`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return data;
  },
  updateStatus: async (id, status) => {
    const { data } = await api.patch(`/casting/${id}/status`, { status });
    return data;
  },
  delete: async (id) => {
    const { data } = await api.delete(`/casting/${id}`);
    return data;
  },
  apply: async (castingId, coverNote = '') => {
    const { data } = await api.post(`/applications/${castingId}`, { coverNote });
    return data;
  },
  getMyApplications: async () => {
    const { data } = await api.get('/applications/me');
    return data.data;
  },
  getApplicants: async (castingId) => {
    const { data } = await api.get(`/applications/casting/${castingId}`);
    return data.data;
  },
  updateApplicationStatus: async (applicationId, status) => {
    const { data } = await api.patch(`/applications/${applicationId}/status`, { status });
    return data;
  },
};

export default castingService;
