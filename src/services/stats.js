import api from '../api/axios';

export const getGlobalStats = async () => {
  const response = await api.get('/stats/global');
  return response.data;
};

export const getChartStats = async (period = 30) => {
  const response = await api.get('/stats/chart', { params: { period } });
  return response.data;
};
