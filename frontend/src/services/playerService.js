import api from './api';

const playerService = {
  getProfile() {
    return api.get('/player/profile');
  },

  getProgress() {
    return api.get('/player/progress');
  },

  getInventory() {
    return api.get('/player/inventory');
  },

  getHistory() {
    return api.get('/player/history');
  },
};

export default playerService;
