import React from 'react';
import {
  View,
  Text,
  SafeAreaView,
  ScrollView,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import {
  ArrowLeft,
  Trash2,
  Edit3,
  Calendar,
  Users,
  Tag,
  Receipt,
} from 'lucide-react-native';
import { format } from 'date-fns';
import type { ExpensesStackScreenProps } from '@app-types/navigation.types';
import { useExpense, useDeleteExpense } from '@hooks/useExpenses';
import { formatCurrency } from '@utils/currencyUtils';
import Card from '@shared/components/ui/Card';
import Button from '@shared/components/ui/Button';
import Avatar from '@shared/components/ui/Avatar';
import Badge from '@shared/components/ui/Badge';
import { FullScreenLoader } from '@shared/components/ui/Loading';
import EmptyState from '@shared/components/ui/EmptyState';

type NavigationProp = ExpensesStackScreenProps<'ExpenseDetail'>['navigation'];
type RouteProp = ExpensesStackScreenProps<'ExpenseDetail'>['route'];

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
    other: '📝',
  };
  return emojiMap[category || 'other'] || '📝';
};

const ExpenseDetailScreen: React.FC = () => {
  const navigation = useNavigation<NavigationProp>();
  const route = useRoute<RouteProp>();
  const { expenseId } = route.params;

  const { data, isLoading } = useExpense(expenseId);
  const deleteMutation = useDeleteExpense();

  const expense = data?.data;

  const handleDelete = () => {
    Alert.alert(
      'Delete Expense',
      'Are you sure you want to delete this expense? This action cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => {
            deleteMutation.mutate(expenseId, {
              onSuccess: () => {
                navigation.goBack();
              },
            });
          },
        },
      ],
    );
  };

  if (isLoading) {
    return <FullScreenLoader message="Loading expense..." />;
  }

  if (!expense) {
    return (
      <SafeAreaView className="flex-1 bg-gray-50 dark:bg-gray-900">
        <EmptyState
          type="error"
          title="Expense not found"
          description="The expense you're looking for doesn't exist or has been deleted"
          actionLabel="Go Back"
          onAction={() => navigation.goBack()}
        />
      </SafeAreaView>
    );
  }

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
            Expense Details
          </Text>
        </View>
        <View className="flex-row">
          <TouchableOpacity
            className="w-10 h-10 items-center justify-center mr-2"
            onPress={() => navigation.navigate('EditExpense', { expenseId })}
          >
            <Edit3 size={20} color="#6B7280" />
          </TouchableOpacity>
          <TouchableOpacity
            className="w-10 h-10 items-center justify-center"
            onPress={handleDelete}
          >
            <Trash2 size={20} color="#EF4444" />
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView className="flex-1" showsVerticalScrollIndicator={false}>
        {/* Amount Header */}
        <View className="bg-primary-600 px-6 py-8 items-center">
          <View className="w-16 h-16 bg-white/20 rounded-2xl items-center justify-center mb-4">
            <Text className="text-3xl">
              {getCategoryEmoji(expense.category)}
            </Text>
          </View>
          <Text className="text-white/80 text-sm mb-1">Total Amount</Text>
          <Text className="text-white text-4xl font-bold">
            {formatCurrency(expense.amount)}
          </Text>
        </View>

        <View className="px-6 py-6">
          {/* Description */}
          <Card className="mb-4">
            <View className="flex-row items-center mb-3">
              <Receipt size={20} color="#7C3AED" />
              <Text className="text-gray-500 ml-2">Description</Text>
            </View>
            <Text className="text-gray-900 dark:text-white text-lg font-medium">
              {expense.description}
            </Text>
          </Card>

          {/* Paid By */}
          <Card className="mb-4">
            <View className="flex-row items-center mb-3">
              <Users size={20} color="#7C3AED" />
              <Text className="text-gray-500 ml-2">Paid by</Text>
            </View>
            <View className="flex-row items-center">
              <Avatar
                name={expense.paidBy?.name || 'Unknown'}
                imageUrl={expense.paidBy?.avatar}
                size="md"
              />
              <View className="ml-3">
                <Text className="text-gray-900 dark:text-white font-medium">
                  {expense.paidBy?.name || 'Unknown User'}
                </Text>
                <Text className="text-gray-500 text-sm">
                  {expense.paidBy?.email || ''}
                </Text>
              </View>
            </View>
          </Card>

          {/* Details Grid */}
          <View className="flex-row mb-4">
            <Card className="flex-1 mr-2">
              <View className="flex-row items-center mb-2">
                <Calendar size={16} color="#7C3AED" />
                <Text className="text-gray-500 text-sm ml-2">Date</Text>
              </View>
              <Text className="text-gray-900 dark:text-white font-medium">
                {format(new Date(expense.date), 'dd MMM yyyy')}
              </Text>
            </Card>
            <Card className="flex-1 ml-2">
              <View className="flex-row items-center mb-2">
                <Tag size={16} color="#7C3AED" />
                <Text className="text-gray-500 text-sm ml-2">Category</Text>
              </View>
              <View className="flex-row items-center">
                <Text className="mr-1">
                  {getCategoryEmoji(expense.category)}
                </Text>
                <Text className="text-gray-900 dark:text-white font-medium capitalize">
                  {expense.category || 'Other'}
                </Text>
              </View>
            </Card>
          </View>

          {/* Split Info */}
          <Card className="mb-4">
            <View className="flex-row items-center justify-between mb-4">
              <Text className="text-gray-900 dark:text-white font-semibold text-lg">
                Split Details
              </Text>
              <Badge label={expense.splitType || 'equal'} variant="primary" />
            </View>

            {expense.splits && expense.splits.length > 0 ? (
              expense.splits.map((split, index) => (
                <View
                  key={index}
                  className={`flex-row items-center py-3 ${
                    index > 0 ? 'border-t border-gray-100' : ''
                  }`}
                >
                  <Avatar
                    name={split.user?.name || 'User'}
                    imageUrl={split.user?.avatar}
                    size="sm"
                  />
                  <Text className="flex-1 ml-3 text-gray-900 dark:text-white">
                    {split.user?.name || 'Unknown User'}
                  </Text>
                  <View className="items-end">
                    <Text className="text-gray-900 dark:text-white font-medium">
                      {formatCurrency(split.amount)}
                    </Text>
                    {split.paid && (
                      <Badge label="Paid" variant="success" size="sm" />
                    )}
                  </View>
                </View>
              ))
            ) : (
              <Text className="text-gray-500 text-center py-4">
                No split information available
              </Text>
            )}
          </Card>

          {/* Group Info */}
          {expense.group && (
            <Card className="mb-4">
              <View className="flex-row items-center">
                <View className="w-10 h-10 bg-primary-100 rounded-xl items-center justify-center mr-3">
                  <Users size={20} color="#7C3AED" />
                </View>
                <View className="flex-1">
                  <Text className="text-gray-500 text-sm">Group</Text>
                  <Text className="text-gray-900 dark:text-white font-medium">
                    {expense.group.name || 'Unknown Group'}
                  </Text>
                </View>
              </View>
            </Card>
          )}

          {/* Notes */}
          {expense.notes && (
            <Card className="mb-4">
              <Text className="text-gray-500 text-sm mb-2">Notes</Text>
              <Text className="text-gray-900 dark:text-white">
                {expense.notes}
              </Text>
            </Card>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

export default ExpenseDetailScreen;
