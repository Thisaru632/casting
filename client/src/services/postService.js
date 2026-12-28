import api from './api';

export const postService = {
  getFeed: async ({ page = 1, limit = 10, filter = 'all' } = {}) => {
    const { data } = await api.get('/posts', { params: { page, limit, filter } });
    return data;
  },
  getUserPosts: async (userId, { page = 1, limit = 10 } = {}) => {
    const { data } = await api.get(`/posts/user/${userId}`, { params: { page, limit } });
    return data;
  },
  getPost: async (postId) => {
    const { data } = await api.get(`/posts/${postId}`);
    return data.data;
  },
  createPost: async ({ content, files = [] }) => {
    const formData = new FormData();
    if (content) formData.append('content', content);
    files.forEach((file) => formData.append('media', file));
    const { data } = await api.post('/posts', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return data;
  },
  updatePost: async (postId, { content, removeMediaIds = [], files = [] }) => {
    const formData = new FormData();
    formData.append('content', content || '');
    removeMediaIds.forEach((id) => formData.append('removeMediaIds', id));
    files.forEach((file) => formData.append('media', file));
    const { data } = await api.put(`/posts/${postId}`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return data;
  },
  deletePost: async (postId) => {
    const { data } = await api.delete(`/posts/${postId}`);
    return data;
  },
  toggleLike: async (postId) => {
    const { data } = await api.post(`/likes/${postId}/toggle`);
    return data.data;
  },
  getComments: async (postId, { page = 1, limit = 30 } = {}) => {
    const { data } = await api.get(`/comments/${postId}`, { params: { page, limit } });
    return data;
  },
  addComment: async (postId, content) => {
    const { data } = await api.post(`/comments/${postId}`, { content });
    return data.data;
  },
  updateComment: async (commentId, content) => {
    const { data } = await api.put(`/comments/${commentId}`, { content });
    return data.data;
  },
  deleteComment: async (commentId) => {
    const { data } = await api.delete(`/comments/${commentId}`);
    return data.data;
  },
};

export default postService;
