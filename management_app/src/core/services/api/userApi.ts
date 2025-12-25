import { api } from './apiClient';
import type {
  ApiResponse,
  User,
  NotificationSettings,
  Friendship,
} from '@app-types/api.types';

export interface UpdateProfileData {
  firstName?: string;
  lastName?: string;
  phone?: string;
  avatar?: string;
  currency?: string;
  language?: string;
  timezone?: string;
}

export interface ChangePasswordData {
  currentPassword: string;
  newPassword: string;
}

export interface Balance {
  user: User;
  amount: number;
  currency: string;
}

// User API endpoints
export const userApi = {
  // Get user profile (via auth endpoint)
  getProfile: async (): Promise<ApiResponse<User>> => {
    const response = await api.get<ApiResponse<User>>('/auth/me');
    return response.data;
  },

  // Update user profile (via auth endpoint)
  updateProfile: async (
    data: UpdateProfileData,
  ): Promise<ApiResponse<User>> => {
    const response = await api.put<ApiResponse<User>>('/auth/profile', data);
    return response.data;
  },

  // Upload avatar
  uploadAvatar: async (
    formData: FormData,
  ): Promise<ApiResponse<{ avatarUrl: string }>> => {
    const response = await api.upload<ApiResponse<{ avatarUrl: string }>>(
      '/auth/avatar',
      formData,
    );
    return response.data;
  },

  // Change password (via auth endpoint)
  changePassword: async (
    data: ChangePasswordData,
  ): Promise<ApiResponse<void>> => {
    const response = await api.put<ApiResponse<void>>('/auth/password', data);
    return response.data;
  },

  // Update notification settings
  updateNotificationSettings: async (
    settings: Partial<NotificationSettings>,
  ): Promise<ApiResponse<User>> => {
    const response = await api.put<ApiResponse<User>>(
      '/auth/notifications',
      settings,
    );
    return response.data;
  },

  // Delete account (via auth endpoint)
  deleteAccount: async (password?: string): Promise<ApiResponse<void>> => {
    const response = await api.delete<ApiResponse<void>>('/auth/account');
    return response.data;
  },

  // Search users (for adding to groups, friends)
  searchUsers: async (query: string): Promise<ApiResponse<User[]>> => {
    const response = await api.get<ApiResponse<User[]>>('/users/search', {
      q: query,
    });
    return response.data;
  },

  // Get user by ID
  getUserById: async (userId: string): Promise<ApiResponse<User>> => {
    const response = await api.get<ApiResponse<User>>(`/users/${userId}`);
    return response.data;
  },

  // Friends management
  getFriends: async (): Promise<ApiResponse<User[]>> => {
    const response = await api.get<ApiResponse<User[]>>('/users/friends');
    return response.data;
  },

  sendFriendRequest: async (userId: string): Promise<ApiResponse<void>> => {
    const response = await api.post<ApiResponse<void>>(
      '/users/friends/request',
      { userId },
    );
    return response.data;
  },

  getPendingRequests: async (): Promise<ApiResponse<Friendship[]>> => {
    const response = await api.get<ApiResponse<Friendship[]>>(
      '/users/friends/requests',
    );
    return response.data;
  },

  acceptFriendRequest: async (
    requestId: string,
  ): Promise<ApiResponse<void>> => {
    const response = await api.put<ApiResponse<void>>(
      `/users/friends/accept/${requestId}`,
    );
    return response.data;
  },

  rejectFriendRequest: async (
    requestId: string,
  ): Promise<ApiResponse<void>> => {
    const response = await api.put<ApiResponse<void>>(
      `/users/friends/reject/${requestId}`,
    );
    return response.data;
  },

  removeFriend: async (friendId: string): Promise<ApiResponse<void>> => {
    const response = await api.delete<ApiResponse<void>>(
      `/users/friends/${friendId}`,
    );
    return response.data;
  },

  // Balances
  getBalances: async (): Promise<ApiResponse<Balance[]>> => {
    const response = await api.get<ApiResponse<Balance[]>>('/users/balances');
    return response.data;
  },

  getBalanceWithUser: async (
    friendId: string,
  ): Promise<ApiResponse<Balance>> => {
    const response = await api.get<ApiResponse<Balance>>(
      `/users/balances/${friendId}`,
    );
    return response.data;
  },
};
