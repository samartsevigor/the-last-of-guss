import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

export const createUser = async (username: string) => {
  const response = await axios.post(`${API_URL}/users`, { username });
  return response.data;
};

