import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

export const getRounds = async () => {
  const response = await axios.get(`${API_URL}/rounds`);
  return response.data;
};

export const getRound = async (id: string) => {
  const response = await axios.get(`${API_URL}/rounds/${id}`);
  return response.data;
};

export const getActiveRound = async () => {
  const response = await axios.get(`${API_URL}/rounds/active`);
  return response.data;
};

export const createRound = async (userId: string) => {
  const response = await axios.post(`${API_URL}/rounds`, { userId });
  return response.data;
};

