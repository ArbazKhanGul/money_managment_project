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
import {
  Plus,
  Wallet,
  CreditCard,
  Landmark,
  PiggyBank,
  ChevronRight,
} from 'lucide-react-native';
import type { MoreStackScreenProps } from '@app-types/navigation.types';
import type { Account } from '@app-types/api.types';
import { useAccounts } from '@hooks/useAccounts';
import { formatCurrency } from '@utils/currencyUtils';
import Card from '@shared/components/ui/Card';
import Button from '@shared/components/ui/Button';
import Badge from '@shared/components/ui/Badge';
import { ContentLoader } from '@shared/components/ui/Loading';
import EmptyState from '@shared/components/ui/EmptyState';

type NavigationProp = MoreStackScreenProps<'Accounts'>['navigation'];

const AccountsListScreen: React.FC = () => {
  const navigation = useNavigation<NavigationProp>();
  const { data, isLoading, refetch } = useAccounts();
  const [refreshing, setRefreshing] = React.useState(false);

  const accounts = data?.data || [];

  const onRefresh = async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  };

  // Calculate totals
  const totalBalance = accounts.reduce((sum, acc) => sum + acc.balance, 0);

  const getAccountIcon = (type: string) => {
    switch (type) {
      case 'bank':
        return <Landmark size={24} color="#7C3AED" />;
      case 'credit_card':
        return <CreditCard size={24} color="#EF4444" />;
      case 'cash':
        return <Wallet size={24} color="#10B981" />;
      case 'savings':
        return <PiggyBank size={24} color="#F59E0B" />;
      default:
        return <Wallet size={24} color="#6B7280" />;
    }
  };

  const getAccountColor = (type: string) => {
    switch (type) {
      case 'bank':
        return 'bg-primary-50';
      case 'credit_card':
        return 'bg-red-50';
      case 'cash':
        return 'bg-green-50';
      case 'savings':
        return 'bg-amber-50';
      default:
        return 'bg-gray-50';
    }
  };

  const renderAccount = ({ item }: { item: Account }) => (
    <TouchableOpacity
      onPress={() =>
        navigation.navigate('AccountDetail', { accountId: item._id })
      }
      activeOpacity={0.7}
    >
      <Card className="mb-3">
        <View className="flex-row items-center">
          <View
            className={`w-12 h-12 rounded-xl items-center justify-center mr-4 ${getAccountColor(
              item.type,
            )}`}
          >
            {getAccountIcon(item.type)}
          </View>
          <View className="flex-1">
            <Text className="text-gray-900 dark:text-white font-semibold text-lg">
              {item.name}
            </Text>
            <View className="flex-row items-center mt-1">
              <Badge
                label={item.type.replace('_', ' ')}
                variant="secondary"
                size="sm"
              />
              {item.institution && (
                <Text className="text-gray-500 text-sm ml-2">
                  {item.institution}
                </Text>
              )}
            </View>
          </View>
          <View className="items-end">
            <Text
              className={`text-lg font-bold ${
                item.balance >= 0
                  ? 'text-gray-900 dark:text-white'
                  : 'text-red-600'
              }`}
            >
              {formatCurrency(item.balance)}
            </Text>
          </View>
          <ChevronRight size={20} color="#9CA3AF" className="ml-2" />
        </View>
      </Card>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView className="flex-1 bg-gray-50 dark:bg-gray-900">
      {/* Header */}
      <View className="bg-white dark:bg-gray-800 px-6 py-4 border-b border-gray-100">
        <View className="flex-row items-center justify-between">
          <Text className="text-2xl font-bold text-gray-900 dark:text-white">
            Accounts
          </Text>
          <Button
            title="Add"
            leftIcon={<Plus size={18} color="white" />}
            size="sm"
            onPress={() => navigation.navigate('CreateAccount')}
          />
        </View>
      </View>

      {/* Total Balance */}
      <View className="bg-primary-600 mx-4 mt-4 rounded-2xl p-6">
        <Text className="text-primary-100 text-sm">Total Balance</Text>
        <Text className="text-white text-3xl font-bold mt-1">
          {formatCurrency(totalBalance)}
        </Text>
        <Text className="text-primary-100 text-sm mt-2">
          Across {accounts.length} account{accounts.length !== 1 ? 's' : ''}
        </Text>
      </View>

      {/* Accounts List */}
      <ContentLoader isLoading={isLoading}>
        <FlatList
          data={accounts}
          keyExtractor={item => item._id}
          renderItem={renderAccount}
          contentContainerStyle={{ padding: 16, flexGrow: 1 }}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
          }
          ListEmptyComponent={
            <EmptyState
              type="noData"
              title="No accounts yet"
              description="Add your bank accounts, wallets, and cards to track your finances"
              actionLabel="Add Account"
              onAction={() => navigation.navigate('CreateAccount')}
            />
          }
        />
      </ContentLoader>
    </SafeAreaView>
  );
};

export default AccountsListScreen;
