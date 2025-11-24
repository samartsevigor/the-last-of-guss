import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

export const tap = async (userId: string, roundId: string) => {
  const response = await axios.post(`${API_URL}/taps`, { userId, roundId });
  return response.data;
};

export const getStats = async (userId: string, roundId: string) => {
  const response = await axios.get(`${API_URL}/taps/stats`, {
    params: { userId, roundId },
  });
  return response.data;
};

