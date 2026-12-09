
import { apiClient } from './apiClient';

export const authService = Object.freeze({
  async register(payload) {
    const { data } = await apiClient.post('/auth/register', payload);
    return data;
  },

  async login(payload) {
    const { data } = await apiClient.post('/auth/login', payload);
    return data;
  },

  async logout() {
    const { data } = await apiClient.post('/auth/logout');
    return data;
  },

  async getCurrentUser() {
    const { data } = await apiClient.get('/auth/me');
    return data.user;
  },

  async updateProfile(payload) {
    const { data } = await apiClient.patch('/auth/profile', payload);
    return data.user;
  },

  async changePassword(payload) {
    const { data } = await apiClient.patch('/auth/password', payload);
    return data;
  },
});
