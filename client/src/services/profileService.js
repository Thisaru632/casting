import api from './api';

export const profileService = {
  getMyProfile: async () => {
    const { data } = await api.get('/profiles/me');
    return data.data;
  },
  getProfile: async (idOrUsername) => {
    const { data } = await api.get(`/profiles/${idOrUsername}`);
    return data.data;
  },
  updateMyProfile: async (payload) => {
    const { data } = await api.put('/profiles/me', payload);
    return data;
  },
  uploadAvatar: async (file) => {
    const formData = new FormData();
    formData.append('image', file);
    const { data } = await api.put('/profiles/me/avatar', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return data;
  },
  uploadCover: async (file) => {
    const formData = new FormData();
    formData.append('image', file);
    const { data } = await api.put('/profiles/me/cover', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return data;
  },
  uploadCompanyLogo: async (file) => {
    const formData = new FormData();
    formData.append('image', file);
    const { data } = await api.put('/profiles/me/company-logo', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return data;
  },
  addPortfolioImages: async (files, caption = '') => {
    const formData = new FormData();
    Array.from(files).forEach((f) => formData.append('images', f));
    if (caption) formData.append('caption', caption);
    const { data } = await api.post('/profiles/me/portfolio', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return data;
  },
  removePortfolioImage: async (imageId) => {
    const { data } = await api.delete(`/profiles/me/portfolio/${imageId}`);
    return data;
  },
  uploadIntroVideo: async (file) => {
    const formData = new FormData();
    formData.append('video', file);
    const { data } = await api.put('/profiles/me/intro-video', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return data;
  },
  removeIntroVideo: async () => {
    const { data } = await api.delete('/profiles/me/intro-video');
    return data;
  },
};

export default profileService;
