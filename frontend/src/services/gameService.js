import api from './api';

const gameService = {
  startGame(data) {
    return api.post('/games/start', data);
  },

  completeGame(sessionId, data) {
    return api.post(`/games/${sessionId}/complete`, data);
  },

  getGameHistory() {
    return api.get('/games/history');
  },
};

export default gameService;
