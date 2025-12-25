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
import { Plus, TrendingUp, ChevronRight } from 'lucide-react-native';
import type { MoreStackScreenProps } from '@app-types/navigation.types';
import type { Budget } from '@app-types/api.types';
import { useBudgets } from '@hooks/useBudgets';
import { formatCurrency } from '@utils/currencyUtils';
import Card from '@shared/components/ui/Card';
import Button from '@shared/components/ui/Button';
import { BudgetProgressBar } from '@shared/components/ui/ProgressBar';
import { ContentLoader } from '@shared/components/ui/Loading';
import EmptyState from '@shared/components/ui/EmptyState';

type NavigationProp = MoreStackScreenProps<'Budgets'>['navigation'];

const BudgetsListScreen: React.FC = () => {
  const navigation = useNavigation<NavigationProp>();
  const { data, isLoading, refetch } = useBudgets();
  const [refreshing, setRefreshing] = React.useState(false);

  const budgets = data?.data || [];

  const onRefresh = async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  };

  // Calculate summary
  const totalBudget = budgets.reduce((sum, b) => sum + b.amount, 0);
  const totalSpent = budgets.reduce((sum, b) => sum + (b.spent || 0), 0);
  const overBudgetCount = budgets.filter(b => (b.spent || 0) > b.amount).length;

  const getCategoryEmoji = (category?: string): string => {
    const emojiMap: Record<string, string> = {
      food: '🍔',
      transport: '🚗',
      entertainment: '🎬',
      shopping: '🛍️',
      utilities: '💡',
      rent: '🏠',
      travel: '✈️',
      health: '💊',
      education: '📚',
      other: '📊',
    };
    return emojiMap[category || 'other'] || '📊';
  };

  const renderBudget = ({ item }: { item: Budget }) => {
    const percentage = ((item.spent || 0) / item.amount) * 100;
    const isOverBudget = percentage > 100;
    const isWarning = percentage > 80 && percentage <= 100;

    return (
      <TouchableOpacity
        onPress={() =>
          navigation.navigate('BudgetDetail', { budgetId: item._id })
        }
        activeOpacity={0.7}
      >
        <Card className="mb-3">
          <View className="flex-row items-center mb-3">
            <View className="w-10 h-10 bg-primary-50 rounded-xl items-center justify-center mr-3">
              <Text className="text-xl">{getCategoryEmoji(item.category)}</Text>
            </View>
            <View className="flex-1">
              <Text className="text-gray-900 dark:text-white font-semibold">
                {item.name}
              </Text>
              <Text className="text-gray-500 text-sm capitalize">
                {item.period} • {item.category || 'General'}
              </Text>
            </View>
            <ChevronRight size={20} color="#9CA3AF" />
          </View>

          <BudgetProgressBar
            spent={item.spent || 0}
            limit={item.amount}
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
            Budgets
          </Text>
          <Button
            title="Create"
            leftIcon={<Plus size={18} color="white" />}
            size="sm"
            onPress={() => navigation.navigate('CreateBudget')}
          />
        </View>
      </View>

      {/* Summary */}
      <View className="bg-white dark:bg-gray-800 px-4 py-4 border-b border-gray-100">
        <View className="flex-row">
          <View className="flex-1 items-center py-2 border-r border-gray-100">
            <Text className="text-gray-500 text-sm">Total Budget</Text>
            <Text className="text-gray-900 dark:text-white text-lg font-semibold">
              {formatCurrency(totalBudget)}
            </Text>
          </View>
          <View className="flex-1 items-center py-2 border-r border-gray-100">
            <Text className="text-gray-500 text-sm">Spent</Text>
            <Text className="text-primary-600 text-lg font-semibold">
              {formatCurrency(totalSpent)}
            </Text>
          </View>
          <View className="flex-1 items-center py-2">
            <Text className="text-gray-500 text-sm">Over Budget</Text>
            <Text
              className={`text-lg font-semibold ${
                overBudgetCount > 0 ? 'text-red-500' : 'text-green-500'
              }`}
            >
              {overBudgetCount}
            </Text>
          </View>
        </View>
      </View>

      {/* Budgets List */}
      <ContentLoader isLoading={isLoading}>
        <FlatList
          data={budgets}
          keyExtractor={item => item._id}
          renderItem={renderBudget}
          contentContainerStyle={{ padding: 16, flexGrow: 1 }}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
          }
          ListEmptyComponent={
            <EmptyState
              type="noData"
              title="No budgets yet"
              description="Create budgets to track your spending and stay on track"
              actionLabel="Create Budget"
              onAction={() => navigation.navigate('CreateBudget')}
            />
          }
        />
      </ContentLoader>
    </SafeAreaView>
  );
};

export default BudgetsListScreen;
