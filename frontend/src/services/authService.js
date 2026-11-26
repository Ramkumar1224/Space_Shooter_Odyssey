import api from './api';

const authService = {
  register(email, displayName, password) {
    return api.post('/auth/register', { email, displayName, password });
  },

  login(email, password) {
    return api.post('/auth/login', { email, password });
  },

  logout() {
    return api.post('/auth/logout');
  },

  getCurrentUser() {
    return api.get('/auth/me');
  },
};

export default authService;
