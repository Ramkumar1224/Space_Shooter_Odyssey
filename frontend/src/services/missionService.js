import api from './api';

const missionService = {
  getMissions() {
    return api.get('/missions');
  },

  getMissionById(id) {
    return api.get(`/missions/${id}`);
  },
};

export default missionService;
