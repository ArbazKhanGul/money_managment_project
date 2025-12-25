import React from 'react';
import {
  View,
  Text,
  SafeAreaView,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import {
  Bell,
  ArrowUpRight,
  ArrowDownLeft,
  Wallet,
  TrendingUp,
  Users,
  PiggyBank,
  ChevronRight,
} from 'lucide-react-native';
import type { MainTabScreenProps } from '@app-types/navigation.types';
import { useAuthStore } from '@stores/authStore';
import { useAccounts } from '@hooks/useAccounts';
import { useGroups } from '@hooks/useGroups';
import { useBudgets } from '@hooks/useBudgets';
import { formatCurrency } from '@utils/currencyUtils';
import Avatar from '@shared/components/ui/Avatar';
import Card, { SummaryCard } from '@shared/components/ui/Card';
import { BudgetProgressBar } from '@shared/components/ui/ProgressBar';
import { ContentLoader } from '@shared/components/ui/Loading';

type NavigationProp = MainTabScreenProps<'Home'>['navigation'];

const DashboardScreen: React.FC = () => {
  const navigation = useNavigation<NavigationProp>();
  const user = useAuthStore(state => state.user);
  const {
    data: accountsData,
    isLoading: accountsLoading,
    refetch: refetchAccounts,
  } = useAccounts();
  const { data: groupsData, isLoading: groupsLoading } = useGroups({});
  const { data: budgetsData, isLoading: budgetsLoading } = useBudgets();

  const [refreshing, setRefreshing] = React.useState(false);

  const onRefresh = React.useCallback(async () => {
    setRefreshing(true);
    await refetchAccounts();
    setRefreshing(false);
  }, [refetchAccounts]);

  // Calculate totals
  const totalBalance =
    accountsData?.data?.reduce((sum, acc) => sum + acc.balance, 0) || 0;
  const groups = groupsData?.data || [];
  const budgets = budgetsData?.data || [];

  // Calculate monthly income/expense (mock data for now)
  const monthlyIncome = 50000;
  const monthlyExpense = 35000;
  const youOwe = 2500;
  const youAreOwed = 4200;

  return (
    <SafeAreaView className="flex-1 bg-gray-50 dark:bg-gray-900">
      <ScrollView
        className="flex-1"
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View className="bg-primary-600 px-6 pt-4 pb-24 rounded-b-3xl">
          <View className="flex-row items-center justify-between mb-6">
            <View className="flex-row items-center">
              <Avatar
                name={user?.firstName || 'User'}
                imageUrl={user?.avatar}
                size="md"
              />
              <View className="ml-3">
                <Text className="text-primary-100 text-sm">Welcome back,</Text>
                <Text className="text-white text-lg font-semibold">
                  {user?.firstName || 'User'}
                </Text>
              </View>
            </View>
            <TouchableOpacity
              className="w-10 h-10 bg-white/20 rounded-full items-center justify-center"
              onPress={() => navigation.navigate('Notifications')}
            >
              <Bell size={20} color="white" />
              <View className="absolute top-0 right-0 w-3 h-3 bg-red-500 rounded-full border-2 border-primary-600" />
            </TouchableOpacity>
          </View>

          {/* Total Balance */}
          <View className="items-center">
            <Text className="text-primary-100 mb-1">Total Balance</Text>
            <Text className="text-white text-4xl font-bold">
              {formatCurrency(totalBalance)}
            </Text>
          </View>
        </View>

        {/* Quick Stats Cards - Overlapping header */}
        <View className="px-4 -mt-16">
          <View className="flex-row mb-4">
            <SummaryCard
              title="Income"
              value={formatCurrency(monthlyIncome)}
              icon={<ArrowDownLeft size={20} color="#10B981" />}
              trend={{ value: 12, isPositive: true }}
              className="flex-1 mr-2"
            />
            <SummaryCard
              title="Expenses"
              value={formatCurrency(monthlyExpense)}
              icon={<ArrowUpRight size={20} color="#EF4444" />}
              trend={{ value: 8, isPositive: false }}
              className="flex-1 ml-2"
            />
          </View>

          {/* Balance Summary */}
          <Card className="mb-4">
            <Text className="text-gray-900 dark:text-white font-semibold text-lg mb-4">
              Split Summary
            </Text>
            <View className="flex-row">
              <View className="flex-1 items-center py-3 border-r border-gray-100">
                <Text className="text-red-500 text-xl font-bold">
                  {formatCurrency(youOwe)}
                </Text>
                <Text className="text-gray-500 text-sm mt-1">You owe</Text>
              </View>
              <View className="flex-1 items-center py-3">
                <Text className="text-green-500 text-xl font-bold">
                  {formatCurrency(youAreOwed)}
                </Text>
                <Text className="text-gray-500 text-sm mt-1">You are owed</Text>
              </View>
            </View>
          </Card>

          {/* Quick Actions */}
          <View className="flex-row mb-4">
            <QuickAction
              icon={<Wallet size={24} color="#7C3AED" />}
              label="Accounts"
              color="bg-purple-100"
              onPress={() =>
                navigation.navigate('More', { screen: 'Accounts' })
              }
            />
            <QuickAction
              icon={<Users size={24} color="#3B82F6" />}
              label="Groups"
              color="bg-blue-100"
              onPress={() => navigation.navigate('Groups')}
            />
            <QuickAction
              icon={<TrendingUp size={24} color="#10B981" />}
              label="Budgets"
              color="bg-green-100"
              onPress={() => navigation.navigate('More', { screen: 'Budgets' })}
            />
            <QuickAction
              icon={<PiggyBank size={24} color="#F59E0B" />}
              label="Goals"
              color="bg-amber-100"
              onPress={() => navigation.navigate('More', { screen: 'Goals' })}
            />
          </View>

          {/* Groups */}
          <SectionHeader
            title="Your Groups"
            onSeeAll={() => navigation.navigate('Groups')}
          />
          <ContentLoader isLoading={groupsLoading}>
            {groups.length > 0 ? (
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                className="mb-4"
              >
                {groups.slice(0, 5).map(group => (
                  <TouchableOpacity
                    key={group._id}
                    className="w-36 mr-3"
                    onPress={() =>
                      navigation.navigate('Groups', {
                        screen: 'GroupDetail',
                        params: { groupId: group._id },
                      })
                    }
                  >
                    <Card className="items-center py-4">
                      <View className="w-12 h-12 bg-primary-100 rounded-xl items-center justify-center mb-2">
                        <Users size={24} color="#7C3AED" />
                      </View>
                      <Text
                        className="text-gray-900 dark:text-white font-medium text-center"
                        numberOfLines={1}
                      >
                        {group.name}
                      </Text>
                      <Text className="text-gray-500 text-sm">
                        {group.members?.length || 0} members
                      </Text>
                    </Card>
                  </TouchableOpacity>
                ))}
              </ScrollView>
            ) : (
              <Card className="items-center py-8 mb-4">
                <Users size={40} color="#9CA3AF" />
                <Text className="text-gray-500 mt-2">No groups yet</Text>
                <TouchableOpacity
                  className="mt-3"
                  onPress={() =>
                    navigation.navigate('Groups', { screen: 'CreateGroup' })
                  }
                >
                  <Text className="text-primary-600 font-medium">
                    Create a group
                  </Text>
                </TouchableOpacity>
              </Card>
            )}
          </ContentLoader>

          {/* Budgets */}
          <SectionHeader
            title="Active Budgets"
            onSeeAll={() => navigation.navigate('More', { screen: 'Budgets' })}
          />
          <ContentLoader isLoading={budgetsLoading}>
            {budgets.length > 0 ? (
              budgets.slice(0, 3).map(budget => (
                <Card key={budget._id} className="mb-3">
                  <View className="flex-row items-center justify-between mb-2">
                    <Text className="text-gray-900 dark:text-white font-medium">
                      {budget.name}
                    </Text>
                    <Text className="text-gray-500 text-sm">
                      {formatCurrency(budget.spent)} /{' '}
                      {formatCurrency(budget.amount)}
                    </Text>
                  </View>
                  <BudgetProgressBar
                    spent={budget.spent}
                    limit={budget.amount}
                    showLabels={false}
                  />
                </Card>
              ))
            ) : (
              <Card className="items-center py-8 mb-4">
                <TrendingUp size={40} color="#9CA3AF" />
                <Text className="text-gray-500 mt-2">No budgets set</Text>
                <TouchableOpacity
                  className="mt-3"
                  onPress={() =>
                    navigation.navigate('More', { screen: 'CreateBudget' })
                  }
                >
                  <Text className="text-primary-600 font-medium">
                    Create a budget
                  </Text>
                </TouchableOpacity>
              </Card>
            )}
          </ContentLoader>

          {/* Bottom spacing */}
          <View className="h-20" />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

// Quick Action Component
interface QuickActionProps {
  icon: React.ReactNode;
  label: string;
  color: string;
  onPress: () => void;
}

const QuickAction: React.FC<QuickActionProps> = ({
  icon,
  label,
  color,
  onPress,
}) => (
  <TouchableOpacity className="flex-1 items-center" onPress={onPress}>
    <View
      className={`w-14 h-14 ${color} rounded-2xl items-center justify-center mb-2`}
    >
      {icon}
    </View>
    <Text className="text-gray-600 text-xs">{label}</Text>
  </TouchableOpacity>
);

// Section Header Component
interface SectionHeaderProps {
  title: string;
  onSeeAll: () => void;
}

const SectionHeader: React.FC<SectionHeaderProps> = ({ title, onSeeAll }) => (
  <View className="flex-row items-center justify-between mb-3">
    <Text className="text-gray-900 dark:text-white font-semibold text-lg">
      {title}
    </Text>
    <TouchableOpacity className="flex-row items-center" onPress={onSeeAll}>
      <Text className="text-primary-600 text-sm mr-1">See all</Text>
      <ChevronRight size={16} color="#7C3AED" />
    </TouchableOpacity>
  </View>
);

export default DashboardScreen;
