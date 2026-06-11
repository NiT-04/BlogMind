import axios from 'axios';

const API = axios.create({
  baseURL: process.env.REACT_APP_API_URL || '/api'
});

API.interceptors.request.use((config) => {
  const user = JSON.parse(localStorage.getItem('blogmind_user') || 'null');
  if (user?.token) config.headers.Authorization = `Bearer ${user.token}`;
  return config;
});

export const authAPI = {
  login:    (data) => API.post('/auth/login', data),
  register: (data) => API.post('/auth/register', data),
  me:       ()     => API.get('/auth/me')
};

export const blogAPI = {
  getAll:  (params) => API.get('/blogs', { params }),
  getOne:  (id)     => API.get(`/blogs/${id}`),
  create:  (data)   => API.post('/blogs', data),
  update:  (id, data) => API.put(`/blogs/${id}`, data),
  delete:  (id)     => API.delete(`/blogs/${id}`),
  like:    (id)     => API.post(`/blogs/${id}/like`),
  getMy:   ()       => API.get('/blogs/user/my')
};

export const commentAPI = {
  get:    (blogId)        => API.get(`/comments/${blogId}`),
  create: (blogId, data)  => API.post(`/comments/${blogId}`, data),
  delete: (id)            => API.delete(`/comments/${id}`)
};

export const sentimentAPI = {
  analyze:   (text)  => API.post('/sentiment/analyze', { text }),
  dashboard: ()      => API.get('/sentiment/dashboard')
};

export const userAPI = {
  getProfile:    (id)   => API.get(`/users/profile/${id}`),
  updateProfile: (data) => API.put('/users/profile', data),
  getAll:        ()     => API.get('/users')
};

export default API;
