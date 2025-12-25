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
  Wallet,
  Tag,
  FileText,
  ArrowUpRight,
  ArrowDownLeft,
} from 'lucide-react-native';
import { format } from 'date-fns';
import type { TransactionsStackScreenProps } from '@app-types/navigation.types';
import { useTransaction, useDeleteTransaction } from '@hooks/useTransactions';
import { formatCurrency } from '@utils/currencyUtils';
import Card from '@shared/components/ui/Card';
import Badge from '@shared/components/ui/Badge';
import { FullScreenLoader } from '@shared/components/ui/Loading';
import EmptyState from '@shared/components/ui/EmptyState';

type NavigationProp =
  TransactionsStackScreenProps<'TransactionDetail'>['navigation'];
type RouteProp = TransactionsStackScreenProps<'TransactionDetail'>['route'];

const getCategoryEmoji = (category?: string): string => {
  const emojiMap: Record<string, string> = {
    salary: '💰',
    freelance: '💻',
    investment: '📈',
    gift: '🎁',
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

const TransactionDetailScreen: React.FC = () => {
  const navigation = useNavigation<NavigationProp>();
  const route = useRoute<RouteProp>();
  const { transactionId } = route.params;

  const { data, isLoading } = useTransaction(transactionId);
  const deleteMutation = useDeleteTransaction();

  const transaction = data?.data;
  const isIncome = transaction?.type === 'income';

  const handleDelete = () => {
    Alert.alert(
      'Delete Transaction',
      'Are you sure you want to delete this transaction? This action cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => {
            deleteMutation.mutate(transactionId, {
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
    return <FullScreenLoader message="Loading transaction..." />;
  }

  if (!transaction) {
    return (
      <SafeAreaView className="flex-1 bg-gray-50 dark:bg-gray-900">
        <EmptyState
          type="error"
          title="Transaction not found"
          description="The transaction you're looking for doesn't exist or has been deleted"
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
            Transaction Details
          </Text>
        </View>
        <View className="flex-row">
          <TouchableOpacity
            className="w-10 h-10 items-center justify-center mr-2"
            onPress={() =>
              navigation.navigate('EditTransaction', { transactionId })
            }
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
        <View
          className={`px-6 py-8 items-center ${
            isIncome ? 'bg-green-500' : 'bg-red-500'
          }`}
        >
          <View className="w-16 h-16 bg-white/20 rounded-2xl items-center justify-center mb-4">
            {isIncome ? (
              <ArrowDownLeft size={32} color="white" />
            ) : (
              <ArrowUpRight size={32} color="white" />
            )}
          </View>
          <Text className="text-white/80 text-sm mb-1">
            {isIncome ? 'Income' : 'Expense'}
          </Text>
          <Text className="text-white text-4xl font-bold">
            {isIncome ? '+' : '-'}
            {formatCurrency(transaction.amount)}
          </Text>
        </View>

        <View className="px-6 py-6">
          {/* Description */}
          <Card className="mb-4">
            <View className="flex-row items-center mb-3">
              <FileText size={20} color="#7C3AED" />
              <Text className="text-gray-500 ml-2">Description</Text>
            </View>
            <Text className="text-gray-900 dark:text-white text-lg font-medium">
              {transaction.description}
            </Text>
          </Card>

          {/* Details Grid */}
          <View className="flex-row mb-4">
            <Card className="flex-1 mr-2">
              <View className="flex-row items-center mb-2">
                <Calendar size={16} color="#7C3AED" />
                <Text className="text-gray-500 text-sm ml-2">Date</Text>
              </View>
              <Text className="text-gray-900 dark:text-white font-medium">
                {format(new Date(transaction.date), 'dd MMM yyyy')}
              </Text>
            </Card>
            <Card className="flex-1 ml-2">
              <View className="flex-row items-center mb-2">
                <Tag size={16} color="#7C3AED" />
                <Text className="text-gray-500 text-sm ml-2">Category</Text>
              </View>
              <View className="flex-row items-center">
                <Text className="mr-1">
                  {getCategoryEmoji(transaction.category)}
                </Text>
                <Text className="text-gray-900 dark:text-white font-medium capitalize">
                  {transaction.category || 'Other'}
                </Text>
              </View>
            </Card>
          </View>

          {/* Account */}
          {transaction.account && (
            <Card className="mb-4">
              <View className="flex-row items-center">
                <View className="w-10 h-10 bg-primary-100 rounded-xl items-center justify-center mr-3">
                  <Wallet size={20} color="#7C3AED" />
                </View>
                <View className="flex-1">
                  <Text className="text-gray-500 text-sm">Account</Text>
                  <Text className="text-gray-900 dark:text-white font-medium">
                    {transaction.account.name}
                  </Text>
                </View>
                <Badge label={transaction.account.type} variant="secondary" />
              </View>
            </Card>
          )}

          {/* Tags */}
          {transaction.tags && transaction.tags.length > 0 && (
            <Card className="mb-4">
              <Text className="text-gray-500 text-sm mb-3">Tags</Text>
              <View className="flex-row flex-wrap">
                {transaction.tags.map((tag, index) => (
                  <Badge
                    key={index}
                    label={tag}
                    variant="secondary"
                    className="mr-2 mb-2"
                  />
                ))}
              </View>
            </Card>
          )}

          {/* Notes */}
          {transaction.notes && (
            <Card className="mb-4">
              <Text className="text-gray-500 text-sm mb-2">Notes</Text>
              <Text className="text-gray-900 dark:text-white">
                {transaction.notes}
              </Text>
            </Card>
          )}

          {/* Metadata */}
          <Card>
            <View className="flex-row justify-between py-2 border-b border-gray-100">
              <Text className="text-gray-500">Created</Text>
              <Text className="text-gray-900 dark:text-white">
                {format(new Date(transaction.createdAt), 'dd MMM yyyy, HH:mm')}
              </Text>
            </View>
            {transaction.updatedAt !== transaction.createdAt && (
              <View className="flex-row justify-between py-2">
                <Text className="text-gray-500">Last updated</Text>
                <Text className="text-gray-900 dark:text-white">
                  {format(
                    new Date(transaction.updatedAt),
                    'dd MMM yyyy, HH:mm',
                  )}
                </Text>
              </View>
            )}
          </Card>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

export default TransactionDetailScreen;
