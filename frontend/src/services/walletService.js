import api from './api';

const walletService = {
  getBalance() {
    return api.get('/wallet/balance');
  },

  getHistory() {
    return api.get('/wallet/history');
  },
};

export default walletService;
