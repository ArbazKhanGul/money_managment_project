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
import { Plus, Users, ChevronRight, Search } from 'lucide-react-native';
import type { GroupsStackScreenProps } from '@app-types/navigation.types';
import type { Group } from '@app-types/api.types';
import { useGroups } from '@hooks/useGroups';
import { formatCurrency } from '@utils/currencyUtils';
import Card from '@shared/components/ui/Card';
import Button from '@shared/components/ui/Button';
import { AvatarGroup } from '@shared/components/ui/Avatar';
import { ContentLoader } from '@shared/components/ui/Loading';
import EmptyState from '@shared/components/ui/EmptyState';
import TextInput from '@shared/components/ui/TextInput';

type NavigationProp = GroupsStackScreenProps<'GroupsList'>['navigation'];

const GroupsListScreen: React.FC = () => {
  const navigation = useNavigation<NavigationProp>();
  const [searchQuery, setSearchQuery] = React.useState('');
  const { data, isLoading, refetch } = useGroups({ search: searchQuery });
  const [refreshing, setRefreshing] = React.useState(false);

  const groups = data?.data || [];

  const onRefresh = React.useCallback(async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  }, [refetch]);

  const calculateBalance = (group: Group) => {
    // Mock calculation - in real app, this would come from API
    return Math.random() > 0.5 ? Math.random() * 5000 : -Math.random() * 5000;
  };

  const renderGroup = ({ item }: { item: Group }) => {
    const balance = calculateBalance(item);
    const memberAvatars =
      item.members?.map(m => ({
        name: m.user?.name || 'User',
        imageUrl: m.user?.avatar,
      })) || [];

    return (
      <TouchableOpacity
        onPress={() =>
          navigation.navigate('GroupDetail', { groupId: item._id })
        }
        activeOpacity={0.7}
      >
        <Card className="mb-3">
          <View className="flex-row items-center">
            {/* Group Icon */}
            <View className="w-12 h-12 bg-primary-100 dark:bg-primary-900/30 rounded-xl items-center justify-center mr-4">
              <Users size={24} color="#7C3AED" />
            </View>

            {/* Group Info */}
            <View className="flex-1">
              <Text className="text-gray-900 dark:text-white font-semibold text-lg">
                {item.name}
              </Text>
              <View className="flex-row items-center mt-1">
                <AvatarGroup users={memberAvatars} max={3} size="xs" />
                <Text className="text-gray-500 text-sm ml-2">
                  {item.members?.length || 0} members
                </Text>
              </View>
            </View>

            {/* Balance */}
            <View className="items-end">
              {balance !== 0 && (
                <>
                  <Text
                    className={`font-semibold ${
                      balance > 0 ? 'text-green-600' : 'text-red-600'
                    }`}
                  >
                    {balance > 0 ? '+' : ''}
                    {formatCurrency(Math.abs(balance))}
                  </Text>
                  <Text className="text-gray-500 text-xs">
                    {balance > 0 ? 'you get back' : 'you owe'}
                  </Text>
                </>
              )}
              {balance === 0 && (
                <Text className="text-gray-500 text-sm">settled up</Text>
              )}
            </View>

            <ChevronRight size={20} color="#9CA3AF" className="ml-2" />
          </View>
        </Card>
      </TouchableOpacity>
    );
  };

  return (
    <SafeAreaView className="flex-1 bg-gray-50 dark:bg-gray-900">
      {/* Header */}
      <View className="bg-white dark:bg-gray-800 px-6 py-4 border-b border-gray-100">
        <View className="flex-row items-center justify-between mb-4">
          <Text className="text-2xl font-bold text-gray-900 dark:text-white">
            Groups
          </Text>
          <Button
            title="Create"
            leftIcon={<Plus size={18} color="white" />}
            size="sm"
            onPress={() => navigation.navigate('CreateGroup')}
          />
        </View>

        {/* Search */}
        <TextInput
          placeholder="Search groups..."
          leftIcon={<Search size={20} color="#9CA3AF" />}
          value={searchQuery}
          onChangeText={setSearchQuery}
          containerClassName="mb-0"
        />
      </View>

      {/* Summary */}
      <View className="flex-row px-4 py-3 bg-white dark:bg-gray-800 border-b border-gray-100">
        <View className="flex-1 items-center py-2 border-r border-gray-100">
          <Text className="text-gray-500 text-sm">You owe</Text>
          <Text className="text-red-500 text-lg font-semibold">
            {formatCurrency(2500)}
          </Text>
        </View>
        <View className="flex-1 items-center py-2">
          <Text className="text-gray-500 text-sm">You are owed</Text>
          <Text className="text-green-500 text-lg font-semibold">
            {formatCurrency(4200)}
          </Text>
        </View>
      </View>

      {/* Groups List */}
      <ContentLoader isLoading={isLoading}>
        <FlatList
          data={groups}
          keyExtractor={item => item._id}
          renderItem={renderGroup}
          contentContainerStyle={{ padding: 16, flexGrow: 1 }}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
          }
          ListEmptyComponent={
            <EmptyState
              type="noData"
              title="No groups yet"
              description="Create a group to start splitting expenses with friends and family"
              actionLabel="Create Group"
              onAction={() => navigation.navigate('CreateGroup')}
            />
          }
        />
      </ContentLoader>
    </SafeAreaView>
  );
};

export default GroupsListScreen;
