import axios from 'axios';
import { UserProfile } from '@/types/user';
import { API_URL as BASE_URL } from '@/lib/config';

const API_URL = `${BASE_URL}/users`;

export const userService = {
  getProfile: async (userId: string): Promise<UserProfile> => {
    const response = await axios.get(`${API_URL}/profile/${userId}`);
    return response.data;
  },

  updateProfile: async (userId: string, data: Partial<UserProfile>): Promise<UserProfile> => {
    const response = await axios.put(`${API_URL}/profile/${userId}`, data);
    return response.data;
  }
};
