import api from '../api/axios';

export const getHomeData = async (params = {}) => {
  const response = await api.get('/matches/home', { params });
  return response.data;
};

export const getMatches = async (params = {}) => {
  const response = await api.get('/matches', { params });
  return response.data;
};

export const getDailyTicket = async () => {
  const response = await api.get('/matches/daily-ticket');
  return response.data;
};

export const getMatchDetails = async (matchId) => {
  const response = await api.get(`/matches/${matchId}`);
  return response.data;
};
