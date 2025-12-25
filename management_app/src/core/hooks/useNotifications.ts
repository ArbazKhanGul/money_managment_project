import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { notificationApi } from '@services/api';
import { QUERY_KEYS } from '@config/constants';
import { useUIStore } from '@stores/uiStore';

// Get all notifications
export const useNotifications = () => {
  return useQuery({
    queryKey: [QUERY_KEYS.NOTIFICATIONS],
    queryFn: async () => {
      const response = await notificationApi.getNotifications();
      return response;
    },
  });
};

// Get unread count
export const useUnreadCount = () => {
  return useQuery({
    queryKey: [QUERY_KEYS.NOTIFICATIONS, 'unread-count'],
    queryFn: async () => {
      const response = await notificationApi.getUnreadCount();
      return response;
    },
  });
};

// Mark notification as read
export const useMarkAsRead = () => {
  const queryClient = useQueryClient();
  const showToast = useUIStore(state => state.showToast);

  return useMutation({
    mutationFn: (id: string) => notificationApi.markAsRead(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.NOTIFICATIONS] });
    },
    onError: (error: any) => {
      showToast({
        type: 'error',
        message: error.response?.data?.message || 'Failed to mark as read',
      });
    },
  });
};

// Mark all notifications as read
export const useMarkAllAsRead = () => {
  const queryClient = useQueryClient();
  const showToast = useUIStore(state => state.showToast);

  return useMutation({
    mutationFn: () => notificationApi.markAllAsRead(),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.NOTIFICATIONS] });
      showToast({
        type: 'success',
        message: 'All notifications marked as read',
      });
    },
    onError: (error: any) => {
      showToast({
        type: 'error',
        message: error.response?.data?.message || 'Failed to mark all as read',
      });
    },
  });
};

// Delete notification
export const useDeleteNotification = () => {
  const queryClient = useQueryClient();
  const showToast = useUIStore(state => state.showToast);

  return useMutation({
    mutationFn: (id: string) => notificationApi.deleteNotification(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.NOTIFICATIONS] });
    },
    onError: (error: any) => {
      showToast({
        type: 'error',
        message:
          error.response?.data?.message || 'Failed to delete notification',
      });
    },
  });
};

// Delete all notifications
export const useDeleteAllNotifications = () => {
  const queryClient = useQueryClient();
  const showToast = useUIStore(state => state.showToast);

  return useMutation({
    mutationFn: () => notificationApi.deleteAllNotifications(),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.NOTIFICATIONS] });
      showToast({
        type: 'success',
        message: 'All notifications deleted',
      });
    },
    onError: (error: any) => {
      showToast({
        type: 'error',
        message:
          error.response?.data?.message || 'Failed to delete notifications',
      });
    },
  });
};
