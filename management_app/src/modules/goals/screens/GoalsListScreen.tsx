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
import { Plus, Target, ChevronRight } from 'lucide-react-native';
import type { MoreStackScreenProps } from '@app-types/navigation.types';
import type { Goal } from '@app-types/api.types';
import { useGoals } from '@hooks/useGoals';
import { formatCurrency } from '@utils/currencyUtils';
import { formatDate } from '@utils/dateUtils';
import Card from '@shared/components/ui/Card';
import Button from '@shared/components/ui/Button';
import { GoalProgressBar } from '@shared/components/ui/ProgressBar';
import Badge from '@shared/components/ui/Badge';
import { ContentLoader } from '@shared/components/ui/Loading';
import EmptyState from '@shared/components/ui/EmptyState';

type NavigationProp = MoreStackScreenProps<'Goals'>['navigation'];

const GoalsListScreen: React.FC = () => {
  const navigation = useNavigation<NavigationProp>();
  const { data, isLoading, refetch } = useGoals();
  const [refreshing, setRefreshing] = React.useState(false);

  const goals = data?.data || [];

  const onRefresh = async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  };

  // Separate goals by status
  const activeGoals = goals.filter(g => g.status === 'active');
  const completedGoals = goals.filter(g => g.status === 'completed');

  const getGoalEmoji = (category?: string): string => {
    const emojiMap: Record<string, string> = {
      emergency: '🆘',
      travel: '✈️',
      education: '📚',
      home: '🏠',
      car: '🚗',
      retirement: '👴',
      investment: '📈',
      wedding: '💒',
      gadget: '📱',
      other: '🎯',
    };
    return emojiMap[category || 'other'] || '🎯';
  };

  const renderGoal = ({ item }: { item: Goal }) => {
    const isCompleted = item.status === 'completed';
    const daysLeft = item.targetDate
      ? Math.ceil(
          (new Date(item.targetDate).getTime() - Date.now()) /
            (1000 * 60 * 60 * 24),
        )
      : null;

    return (
      <TouchableOpacity
        onPress={() => navigation.navigate('GoalDetail', { goalId: item._id })}
        activeOpacity={0.7}
      >
        <Card className={`mb-3 ${isCompleted ? 'opacity-75' : ''}`}>
          <View className="flex-row items-center mb-3">
            <View
              className={`w-12 h-12 rounded-xl items-center justify-center mr-3 ${
                isCompleted ? 'bg-green-100' : 'bg-primary-50'
              }`}
            >
              <Text className="text-2xl">{getGoalEmoji(item.category)}</Text>
            </View>
            <View className="flex-1">
              <View className="flex-row items-center">
                <Text className="text-gray-900 dark:text-white font-semibold flex-1">
                  {item.name}
                </Text>
                {isCompleted && (
                  <Badge label="Completed" variant="success" size="sm" />
                )}
              </View>
              <Text className="text-gray-500 text-sm">
                {isCompleted
                  ? 'Goal achieved! 🎉'
                  : daysLeft && daysLeft > 0
                  ? `${daysLeft} days left`
                  : item.targetDate
                  ? 'Overdue'
                  : 'No deadline'}
              </Text>
            </View>
            <ChevronRight size={20} color="#9CA3AF" />
          </View>

          <GoalProgressBar
            current={item.currentAmount}
            target={item.targetAmount}
            showLabels
          />
        </Card>
      </TouchableOpacity>
    );
  };

  return (
    <SafeAreaView className="flex-1 bg-gray-50 dark:bg-gray-900">
      {/* Header */}
      <View className="bg-white dark:bg-gray-800 px-6 py-4 border-b border-gray-100">
        <View className="flex-row items-center justify-between">
          <Text className="text-2xl font-bold text-gray-900 dark:text-white">
            Savings Goals
          </Text>
          <Button
            title="Create"
            leftIcon={<Plus size={18} color="white" />}
            size="sm"
            onPress={() => navigation.navigate('CreateGoal')}
          />
        </View>
      </View>

      {/* Summary */}
      <View className="bg-white dark:bg-gray-800 px-4 py-4 border-b border-gray-100">
        <View className="flex-row">
          <View className="flex-1 items-center py-2 border-r border-gray-100">
            <Text className="text-gray-500 text-sm">Active Goals</Text>
            <Text className="text-primary-600 text-lg font-semibold">
              {activeGoals.length}
            </Text>
          </View>
          <View className="flex-1 items-center py-2 border-r border-gray-100">
            <Text className="text-gray-500 text-sm">Total Saved</Text>
            <Text className="text-green-600 text-lg font-semibold">
              {formatCurrency(
                goals.reduce((sum, g) => sum + g.currentAmount, 0),
              )}
            </Text>
          </View>
          <View className="flex-1 items-center py-2">
            <Text className="text-gray-500 text-sm">Completed</Text>
            <Text className="text-gray-900 dark:text-white text-lg font-semibold">
              {completedGoals.length}
            </Text>
          </View>
        </View>
      </View>

      {/* Goals List */}
      <ContentLoader isLoading={isLoading}>
        <FlatList
          data={goals}
          keyExtractor={item => item._id}
          renderItem={renderGoal}
          contentContainerStyle={{ padding: 16, flexGrow: 1 }}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
          }
          ListEmptyComponent={
            <EmptyState
              type="noData"
              title="No goals yet"
              description="Set savings goals to help you achieve your financial dreams"
              actionLabel="Create Goal"
              onAction={() => navigation.navigate('CreateGoal')}
            />
          }
        />
      </ContentLoader>
    </SafeAreaView>
  );
};

export default GoalsListScreen;
