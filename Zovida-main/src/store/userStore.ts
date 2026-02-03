import { create } from 'zustand';
import { userService } from '@/services/userService';
import { UserProfile } from '@/types/user';

interface UserState {
  user: UserProfile | null;
  loading: boolean;
  error: string | null;
  fetchUser: (userId: string) => Promise<void>;
  updateUser: (userId: string, data: Partial<UserProfile>) => Promise<void>;
  logout: () => void;
}

export const useUserStore = create<UserState>((set) => ({
  user: null,
  loading: false,
  error: null,

  fetchUser: async (userId: string) => {
    set({ loading: true, error: null });
    try {
      const user = await userService.getProfile(userId);
      set({ user, loading: false });
    } catch (error) {
      console.error('Failed to fetch user:', error);
      set({ error: 'Failed to fetch user profile', loading: false });
    }
  },

  updateUser: async (userId: string, data: Partial<UserProfile>) => {
    set({ loading: true });
    try {
      const updatedUser = await userService.updateProfile(userId, data);
      set({ user: updatedUser, loading: false });
    } catch (error) {
      console.error('Failed to update user:', error);
      set({ error: 'Failed to update user profile', loading: false });
      throw error;
    }
  },

  logout: () => {
    set({ user: null });
    localStorage.removeItem('zovida_user_id');
    localStorage.removeItem('token');
    localStorage.removeItem('zovida_token');
    localStorage.removeItem('zovida_user_role');
    localStorage.removeItem('zovida_user_name');
    // Add other cleanup if necessary
  }
}));
