import { api } from './apiClient';
import type {
  ApiResponse,
  PaginatedResponse,
  Notification,
  NotificationType,
  QueryParams,
} from '@app-types/api.types';

// Notification API endpoints
export const notificationApi = {
  // Get all notifications
  getNotifications: async (
    params?: QueryParams,
  ): Promise<PaginatedResponse<Notification>> => {
    const response = await api.get<PaginatedResponse<Notification>>(
      '/notifications',
      params,
    );
    return response.data;
  },

  // Get unread notifications
  getUnreadNotifications: async (): Promise<ApiResponse<Notification[]>> => {
    const response = await api.get<ApiResponse<Notification[]>>(
      '/notifications/unread',
    );
    return response.data;
  },

  // Get unread count
  getUnreadCount: async (): Promise<ApiResponse<{ count: number }>> => {
    const response = await api.get<ApiResponse<{ count: number }>>(
      '/notifications/unread/count',
    );
    return response.data;
  },

  // Get single notification by ID
  getNotification: async (
    notificationId: string,
  ): Promise<ApiResponse<Notification>> => {
    const response = await api.get<ApiResponse<Notification>>(
      `/notifications/${notificationId}`,
    );
    return response.data;
  },

  // Mark notification as read
  markAsRead: async (
    notificationId: string,
  ): Promise<ApiResponse<Notification>> => {
    const response = await api.put<ApiResponse<Notification>>(
      `/notifications/${notificationId}/read`,
    );
    return response.data;
  },

  // Mark all notifications as read
  markAllAsRead: async (): Promise<ApiResponse<void>> => {
    const response = await api.put<ApiResponse<void>>(
      '/notifications/read-all',
    );
    return response.data;
  },

  // Delete notification
  deleteNotification: async (
    notificationId: string,
  ): Promise<ApiResponse<void>> => {
    const response = await api.delete<ApiResponse<void>>(
      `/notifications/${notificationId}`,
    );
    return response.data;
  },

  // Delete all notifications
  deleteAllNotifications: async (): Promise<ApiResponse<void>> => {
    const response = await api.delete<ApiResponse<void>>('/notifications/all');
    return response.data;
  },

  // Register device for push notifications
  registerDevice: async (
    deviceToken: string,
    platform: 'ios' | 'android',
  ): Promise<ApiResponse<void>> => {
    const response = await api.post<ApiResponse<void>>(
      '/notifications/register-device',
      {
        deviceToken,
        platform,
      },
    );
    return response.data;
  },

  // Unregister device from push notifications
  unregisterDevice: async (deviceToken: string): Promise<ApiResponse<void>> => {
    const response = await api.post<ApiResponse<void>>(
      '/notifications/unregister-device',
      {
        deviceToken,
      },
    );
    return response.data;
  },
};
