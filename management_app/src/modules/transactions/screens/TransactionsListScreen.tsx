import React, { useState } from 'react';
import {
  View,
  Text,
  SafeAreaView,
  FlatList,
  TouchableOpacity,
  RefreshControl,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import {
  Plus,
  Search,
  Filter,
  ArrowUpRight,
  ArrowDownLeft,
  Calendar,
} from 'lucide-react-native';
import { format } from 'date-fns';
import type { TransactionsStackScreenProps } from '@app-types/navigation.types';
import type { Transaction } from '@app-types/api.types';
import { useTransactions } from '@hooks/useTransactions';
import { formatCurrency } from '@utils/currencyUtils';
import { useFilterStore } from '@stores/filterStore';
import Card from '@shared/components/ui/Card';
import Button from '@shared/components/ui/Button';
import TextInput from '@shared/components/ui/TextInput';
import Badge from '@shared/components/ui/Badge';
import { ContentLoader } from '@shared/components/ui/Loading';
import EmptyState from '@shared/components/ui/EmptyState';

type NavigationProp =
  TransactionsStackScreenProps<'TransactionsList'>['navigation'];

const TransactionsListScreen: React.FC = () => {
  const navigation = useNavigation<NavigationProp>();
  const [searchQuery, setSearchQuery] = useState('');
  const [showFilters, setShowFilters] = useState(false);
  const filters = useFilterStore(state => state.transactionFilters);
  const setTypeFilter = useFilterStore(state => state.setTransactionTypeFilter);

  const {
    data,
    isLoading,
    refetch,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  } = useTransactions({
    search: searchQuery,
    type: filters.type,
    startDate: filters.dateRange.startDate,
    endDate: filters.dateRange.endDate,
  });

  const [refreshing, setRefreshing] = useState(false);

  // Flatten pages data
  const transactions = data?.pages.flatMap(page => page.data || []) || [];

  // Group transactions by date
  const groupedTransactions = React.useMemo(() => {
    const groups: { [key: string]: Transaction[] } = {};
    transactions.forEach(transaction => {
      const date = format(new Date(transaction.date), 'yyyy-MM-dd');
      if (!groups[date]) {
        groups[date] = [];
      }
      groups[date].push(transaction);
    });
    return Object.entries(groups).map(([date, items]) => ({
      date,
      data: items,
    }));
  }, [transactions]);

  const onRefresh = async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  };

  const loadMore = () => {
    if (hasNextPage && !isFetchingNextPage) {
      fetchNextPage();
    }
  };

  const getCategoryEmoji = (category?: string): string => {
    const emojiMap: Record<string, string> = {
      salary: '💰',
      food: '🍔',
      transport: '🚗',
      entertainment: '🎬',
      shopping: '🛍️',
      utilities: '💡',
      rent: '🏠',
      travel: '✈️',
      health: '💊',
      investment: '📈',
      other: '📝',
    };
    return emojiMap[category || 'other'] || '📝';
  };

  const renderTransaction = ({ item }: { item: Transaction }) => {
    const isIncome = item.type === 'income';

    return (
      <TouchableOpacity
        onPress={() =>
          navigation.navigate('TransactionDetail', { transactionId: item._id })
        }
        activeOpacity={0.7}
      >
        <Card className="mb-2">
          <View className="flex-row items-center">
            {/* Icon */}
            <View
              className={`w-12 h-12 rounded-xl items-center justify-center mr-3 ${
                isIncome ? 'bg-green-100' : 'bg-red-100'
              }`}
            >
              {isIncome ? (
                <ArrowDownLeft size={24} color="#10B981" />
              ) : (
                <ArrowUpRight size={24} color="#EF4444" />
              )}
            </View>

            {/* Info */}
            <View className="flex-1">
              <Text className="text-gray-900 dark:text-white font-medium">
                {item.description}
              </Text>
              <View className="flex-row items-center mt-1">
                <Text className="text-gray-500 text-sm">
                  {item.account?.name || 'Unknown Account'}
                </Text>
                {item.category && (
                  <>
                    <Text className="text-gray-300 mx-2">•</Text>
                    <Text className="text-gray-500 text-sm">
                      {getCategoryEmoji(item.category)} {item.category}
                    </Text>
                  </>
                )}
              </View>
            </View>

            {/* Amount */}
            <Text
              className={`text-lg font-semibold ${
                isIncome ? 'text-green-600' : 'text-red-600'
              }`}
            >
              {isIncome ? '+' : '-'}
              {formatCurrency(item.amount)}
            </Text>
          </View>
        </Card>
      </TouchableOpacity>
    );
  };

  const renderDateHeader = (date: string) => (
    <View className="flex-row items-center py-3">
      <Calendar size={16} color="#9CA3AF" />
      <Text className="text-gray-500 text-sm ml-2 font-medium">
        {format(new Date(date), 'EEEE, MMMM d, yyyy')}
      </Text>
    </View>
  );

  return (
    <SafeAreaView className="flex-1 bg-gray-50 dark:bg-gray-900">
      {/* Header */}
      <View className="bg-white dark:bg-gray-800 px-6 py-4 border-b border-gray-100">
        <View className="flex-row items-center justify-between mb-4">
          <Text className="text-2xl font-bold text-gray-900 dark:text-white">
            Transactions
          </Text>
          <Button
            title="Add"
            leftIcon={<Plus size={18} color="white" />}
            size="sm"
            onPress={() => navigation.navigate('AddTransaction')}
          />
        </View>

        {/* Search */}
        <View className="flex-row">
          <View className="flex-1 mr-2">
            <TextInput
              placeholder="Search transactions..."
              leftIcon={<Search size={20} color="#9CA3AF" />}
              value={searchQuery}
              onChangeText={setSearchQuery}
              containerClassName="mb-0"
            />
          </View>
          <TouchableOpacity
            className={`w-12 h-12 rounded-xl items-center justify-center ${
              showFilters ? 'bg-primary-600' : 'bg-gray-100'
            }`}
            onPress={() => setShowFilters(!showFilters)}
          >
            <Filter size={20} color={showFilters ? 'white' : '#6B7280'} />
          </TouchableOpacity>
        </View>

        {/* Filters */}
        {showFilters && (
          <View className="flex-row mt-4">
            <TouchableOpacity
              className={`mr-2 px-4 py-2 rounded-xl ${
                filters.type === undefined ? 'bg-primary-600' : 'bg-gray-100'
              }`}
              onPress={() => setTypeFilter(undefined)}
            >
              <Text
                className={
                  filters.type === undefined ? 'text-white' : 'text-gray-700'
                }
              >
                All
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              className={`mr-2 px-4 py-2 rounded-xl ${
                filters.type === 'income' ? 'bg-green-600' : 'bg-gray-100'
              }`}
              onPress={() => setTypeFilter('income')}
            >
              <Text
                className={
                  filters.type === 'income' ? 'text-white' : 'text-gray-700'
                }
              >
                Income
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              className={`px-4 py-2 rounded-xl ${
                filters.type === 'expense' ? 'bg-red-600' : 'bg-gray-100'
              }`}
              onPress={() => setTypeFilter('expense')}
            >
              <Text
                className={
                  filters.type === 'expense' ? 'text-white' : 'text-gray-700'
                }
              >
                Expense
              </Text>
            </TouchableOpacity>
          </View>
        )}
      </View>

      {/* Transactions List */}
      <ContentLoader isLoading={isLoading}>
        <FlatList
          data={transactions}
          keyExtractor={item => item._id}
          renderItem={renderTransaction}
          contentContainerStyle={{ padding: 16, flexGrow: 1 }}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
          }
          onEndReached={loadMore}
          onEndReachedThreshold={0.5}
          ListFooterComponent={
            isFetchingNextPage ? (
              <View className="py-4 items-center">
                <Text className="text-gray-500">Loading more...</Text>
              </View>
            ) : null
          }
          ListEmptyComponent={
            <EmptyState
              type="noData"
              title="No transactions yet"
              description="Start tracking your income and expenses"
              actionLabel="Add Transaction"
              onAction={() => navigation.navigate('AddTransaction')}
            />
          }
        />
      </ContentLoader>

      {/* Floating Action Button */}
      <TouchableOpacity
        className="absolute bottom-6 right-6 w-14 h-14 bg-primary-600 rounded-full items-center justify-center shadow-lg"
        onPress={() => navigation.navigate('AddTransaction')}
      >
        <Plus size={28} color="white" />
      </TouchableOpacity>
    </SafeAreaView>
  );
};

export default TransactionsListScreen;
