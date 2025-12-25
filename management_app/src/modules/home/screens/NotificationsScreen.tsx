import React from 'react';
import {
  View,
  Text,
  SafeAreaView,
  FlatList,
  TouchableOpacity,
  RefreshControl,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { ArrowLeft, Bell, Check, Trash2 } from 'lucide-react-native';
import { formatDistanceToNow } from 'date-fns';
import type { HomeStackScreenProps } from '@app-types/navigation.types';
import type { Notification } from '@app-types/api.types';
import {
  useNotifications,
  useMarkAsRead,
  useMarkAllAsRead,
  useDeleteNotification,
} from '@hooks/useNotifications';
import Card from '@shared/components/ui/Card';
import Button from '@shared/components/ui/Button';
import { ContentLoader } from '@shared/components/ui/Loading';
import EmptyState from '@shared/components/ui/EmptyState';

type NavigationProp = HomeStackScreenProps<'Notifications'>['navigation'];

const NotificationsScreen: React.FC = () => {
  const navigation = useNavigation<NavigationProp>();
  const { data, isLoading, refetch } = useNotifications();
  const markAsReadMutation = useMarkAsRead();
  const markAllAsReadMutation = useMarkAllAsRead();
  const deleteMutation = useDeleteNotification();

  const [refreshing, setRefreshing] = React.useState(false);

  const notifications = data?.data || [];
  const unreadCount = notifications.filter(n => !n.read).length;

  const onRefresh = React.useCallback(async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  }, [refetch]);

  const handleMarkAsRead = (id: string) => {
    markAsReadMutation.mutate(id);
  };

  const handleMarkAllAsRead = () => {
    markAllAsReadMutation.mutate();
  };

  const handleDelete = (id: string) => {
    deleteMutation.mutate(id);
  };

  const getNotificationIcon = (type: string) => {
    switch (type) {
      case 'expense_added':
        return '💰';
      case 'payment_received':
        return '💸';
      case 'payment_reminder':
        return '⏰';
      case 'group_invite':
        return '👥';
      case 'budget_alert':
        return '📊';
      case 'goal_reached':
        return '🎯';
      default:
        return '🔔';
    }
  };

  const renderNotification = ({ item }: { item: Notification }) => (
    <TouchableOpacity
      onPress={() => handleMarkAsRead(item._id)}
      activeOpacity={0.7}
    >
      <Card
        className={`mb-2 ${
          !item.read ? 'border-l-4 border-l-primary-500' : ''
        }`}
      >
        <View className="flex-row">
          <View className="w-10 h-10 bg-primary-50 rounded-full items-center justify-center mr-3">
            <Text className="text-xl">{getNotificationIcon(item.type)}</Text>
          </View>
          <View className="flex-1">
            <Text
              className={`text-gray-900 dark:text-white ${
                !item.read ? 'font-semibold' : ''
              }`}
            >
              {item.title}
            </Text>
            <Text className="text-gray-500 text-sm mt-1" numberOfLines={2}>
              {item.message}
            </Text>
            <Text className="text-gray-400 text-xs mt-2">
              {formatDistanceToNow(new Date(item.createdAt), {
                addSuffix: true,
              })}
            </Text>
          </View>
          <TouchableOpacity
            onPress={() => handleDelete(item._id)}
            className="p-2"
          >
            <Trash2 size={16} color="#9CA3AF" />
          </TouchableOpacity>
        </View>
      </Card>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView className="flex-1 bg-gray-50 dark:bg-gray-900">
      {/* Header */}
      <View className="flex-row items-center justify-between px-6 py-4 bg-white dark:bg-gray-800 border-b border-gray-100">
        <View className="flex-row items-center">
          <TouchableOpacity
            onPress={() => navigation.goBack()}
            className="w-10 h-10 items-center justify-center -ml-2 mr-2"
          >
            <ArrowLeft size={24} color="#1F2937" />
          </TouchableOpacity>
          <Text className="text-xl font-bold text-gray-900 dark:text-white">
            Notifications
          </Text>
          {unreadCount > 0 && (
            <View className="ml-2 bg-primary-600 rounded-full px-2 py-0.5">
              <Text className="text-white text-xs font-medium">
                {unreadCount}
              </Text>
            </View>
          )}
        </View>

        {unreadCount > 0 && (
          <TouchableOpacity
            onPress={handleMarkAllAsRead}
            className="flex-row items-center"
          >
            <Check size={16} color="#7C3AED" />
            <Text className="text-primary-600 text-sm ml-1">Mark all read</Text>
          </TouchableOpacity>
        )}
      </View>

      <ContentLoader isLoading={isLoading}>
        <FlatList
          data={notifications}
          keyExtractor={item => item._id}
          renderItem={renderNotification}
          contentContainerStyle={{ padding: 16, flexGrow: 1 }}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
          }
          ListEmptyComponent={
            <EmptyState
              type="noData"
              title="No notifications"
              description="You're all caught up! We'll notify you when something important happens."
            />
          }
        />
      </ContentLoader>
    </SafeAreaView>
  );
};

export default NotificationsScreen;
