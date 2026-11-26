import api from './api';

const shipService = {
  getShips() {
    return api.get('/ships');
  },

  getOwnedShips() {
    return api.get('/ships/owned');
  },

  selectShip(shipId) {
    return api.post(`/ships/${shipId}/select`);
  },

  upgradeShip(shipId, data) {
    return api.post(`/ships/${shipId}/upgrade`, data);
  },

  unlockShip(shipId) {
    return api.post(`/ships/${shipId}/unlock`);
  },
};

export default shipService;
