import React, { useState } from 'react';
import {
  View,
  Text,
  SafeAreaView,
  ScrollView,
  TouchableOpacity,
  FlatList,
  RefreshControl,
} from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import {
  ArrowLeft,
  Settings,
  Plus,
  Users,
  Receipt,
  Scale,
  ChevronRight,
  UserPlus,
} from 'lucide-react-native';
import { formatDistanceToNow } from 'date-fns';
import type { GroupsStackScreenProps } from '@app-types/navigation.types';
import type { Expense, GroupMember } from '@app-types/api.types';
import { useGroup, useGroupExpenses, useGroupBalances } from '@hooks/useGroups';
import { formatCurrency } from '@utils/currencyUtils';
import Card from '@shared/components/ui/Card';
import Button from '@shared/components/ui/Button';
import Avatar from '@shared/components/ui/Avatar';
import Badge from '@shared/components/ui/Badge';
import { ContentLoader, FullScreenLoader } from '@shared/components/ui/Loading';
import EmptyState from '@shared/components/ui/EmptyState';

type NavigationProp = GroupsStackScreenProps<'GroupDetail'>['navigation'];
type RouteProp = GroupsStackScreenProps<'GroupDetail'>['route'];

type TabType = 'expenses' | 'balances' | 'members';

const GroupDetailScreen: React.FC = () => {
  const navigation = useNavigation<NavigationProp>();
  const route = useRoute<RouteProp>();
  const { groupId } = route.params;

  const [activeTab, setActiveTab] = useState<TabType>('expenses');
  const [refreshing, setRefreshing] = useState(false);

  const {
    data: groupData,
    isLoading: groupLoading,
    refetch,
  } = useGroup(groupId);
  const { data: expensesData, isLoading: expensesLoading } =
    useGroupExpenses(groupId);
  const { data: balancesData, isLoading: balancesLoading } =
    useGroupBalances(groupId);

  const group = groupData?.data;
  const expenses = expensesData?.data || [];
  const balances = balancesData?.data || [];

  const onRefresh = async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  };

  if (groupLoading) {
    return <FullScreenLoader message="Loading group..." />;
  }

  if (!group) {
    return (
      <SafeAreaView className="flex-1 bg-gray-50 dark:bg-gray-900">
        <EmptyState
          type="error"
          title="Group not found"
          description="The group you're looking for doesn't exist or has been deleted"
          actionLabel="Go Back"
          onAction={() => navigation.goBack()}
        />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView className="flex-1 bg-gray-50 dark:bg-gray-900">
      {/* Header */}
      <View className="bg-primary-600 px-6 pt-4 pb-6">
        <View className="flex-row items-center justify-between mb-6">
          <TouchableOpacity
            onPress={() => navigation.goBack()}
            className="w-10 h-10 items-center justify-center -ml-2"
          >
            <ArrowLeft size={24} color="white" />
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => navigation.navigate('GroupSettings', { groupId })}
            className="w-10 h-10 items-center justify-center -mr-2"
          >
            <Settings size={24} color="white" />
          </TouchableOpacity>
        </View>

        <View className="items-center">
          <View className="w-16 h-16 bg-white/20 rounded-2xl items-center justify-center mb-3">
            <Users size={32} color="white" />
          </View>
          <Text className="text-white text-2xl font-bold mb-1">
            {group.name}
          </Text>
          <Text className="text-primary-100">
            {group.members?.length || 0} members
          </Text>
        </View>
      </View>

      {/* Balance Summary */}
      <View className="px-4 -mt-4">
        <Card className="flex-row">
          <View className="flex-1 items-center py-3 border-r border-gray-100">
            <Text className="text-gray-500 text-sm">You owe</Text>
            <Text className="text-red-500 text-xl font-bold">
              {formatCurrency(2500)}
            </Text>
          </View>
          <View className="flex-1 items-center py-3">
            <Text className="text-gray-500 text-sm">You get back</Text>
            <Text className="text-green-500 text-xl font-bold">
              {formatCurrency(1200)}
            </Text>
          </View>
        </Card>
      </View>

      {/* Tabs */}
      <View className="flex-row px-4 mt-4 mb-2">
        <TabButton
          title="Expenses"
          icon={<Receipt size={18} />}
          isActive={activeTab === 'expenses'}
          onPress={() => setActiveTab('expenses')}
        />
        <TabButton
          title="Balances"
          icon={<Scale size={18} />}
          isActive={activeTab === 'balances'}
          onPress={() => setActiveTab('balances')}
        />
        <TabButton
          title="Members"
          icon={<Users size={18} />}
          isActive={activeTab === 'members'}
          onPress={() => setActiveTab('members')}
        />
      </View>

      {/* Tab Content */}
      <View className="flex-1 px-4">
        {activeTab === 'expenses' && (
          <ExpensesTab
            expenses={expenses}
            isLoading={expensesLoading}
            onRefresh={onRefresh}
            refreshing={refreshing}
            onAddExpense={() => navigation.navigate('AddExpense', { groupId })}
            navigation={navigation}
            groupId={groupId}
          />
        )}
        {activeTab === 'balances' && (
          <BalancesTab
            balances={balances}
            isLoading={balancesLoading}
            members={group.members || []}
          />
        )}
        {activeTab === 'members' && (
          <MembersTab
            members={group.members || []}
            onInvite={() => navigation.navigate('InviteMember', { groupId })}
          />
        )}
      </View>

      {/* Floating Action Button */}
      {activeTab === 'expenses' && (
        <TouchableOpacity
          className="absolute bottom-6 right-6 w-14 h-14 bg-primary-600 rounded-full items-center justify-center shadow-lg"
          onPress={() => navigation.navigate('AddExpense', { groupId })}
        >
          <Plus size={28} color="white" />
        </TouchableOpacity>
      )}
    </SafeAreaView>
  );
};

// Tab Button Component
interface TabButtonProps {
  title: string;
  icon: React.ReactNode;
  isActive: boolean;
  onPress: () => void;
}

const TabButton: React.FC<TabButtonProps> = ({
  title,
  icon,
  isActive,
  onPress,
}) => (
  <TouchableOpacity
    className={`flex-1 flex-row items-center justify-center py-3 mx-1 rounded-xl ${
      isActive ? 'bg-primary-600' : 'bg-white dark:bg-gray-800'
    }`}
    onPress={onPress}
  >
    {React.cloneElement(icon as React.ReactElement, {
      color: isActive ? 'white' : '#6B7280',
    })}
    <Text
      className={`ml-2 font-medium ${
        isActive ? 'text-white' : 'text-gray-600'
      }`}
    >
      {title}
    </Text>
  </TouchableOpacity>
);

// Expenses Tab
interface ExpensesTabProps {
  expenses: Expense[];
  isLoading: boolean;
  refreshing: boolean;
  onRefresh: () => void;
  onAddExpense: () => void;
  navigation: NavigationProp;
  groupId: string;
}

const ExpensesTab: React.FC<ExpensesTabProps> = ({
  expenses,
  isLoading,
  refreshing,
  onRefresh,
  onAddExpense,
  navigation,
  groupId,
}) => {
  const renderExpense = ({ item }: { item: Expense }) => (
    <TouchableOpacity
      onPress={() =>
        navigation.navigate('ExpenseDetail', { expenseId: item._id })
      }
      activeOpacity={0.7}
    >
      <Card className="mb-3">
        <View className="flex-row items-center">
          <View className="w-10 h-10 bg-primary-50 rounded-xl items-center justify-center mr-3">
            <Text className="text-lg">{getCategoryEmoji(item.category)}</Text>
          </View>
          <View className="flex-1">
            <Text className="text-gray-900 dark:text-white font-medium">
              {item.description}
            </Text>
            <Text className="text-gray-500 text-sm">
              Paid by {item.paidBy?.name || 'Unknown'} •{' '}
              {formatDistanceToNow(new Date(item.date), { addSuffix: true })}
            </Text>
          </View>
          <View className="items-end">
            <Text className="text-gray-900 dark:text-white font-semibold">
              {formatCurrency(item.amount)}
            </Text>
            <Badge
              label={item.splitType}
              variant={item.splitType === 'equal' ? 'primary' : 'secondary'}
              size="sm"
            />
          </View>
        </View>
      </Card>
    </TouchableOpacity>
  );

  return (
    <ContentLoader isLoading={isLoading}>
      <FlatList
        data={expenses}
        keyExtractor={item => item._id}
        renderItem={renderExpense}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        ListEmptyComponent={
          <EmptyState
            type="noData"
            title="No expenses yet"
            description="Add an expense to start tracking spending in this group"
            actionLabel="Add Expense"
            onAction={onAddExpense}
          />
        }
        contentContainerStyle={{ flexGrow: 1, paddingBottom: 80 }}
      />
    </ContentLoader>
  );
};

// Balances Tab
interface BalancesTabProps {
  balances: any[];
  isLoading: boolean;
  members: GroupMember[];
}

const BalancesTab: React.FC<BalancesTabProps> = ({
  balances,
  isLoading,
  members,
}) => (
  <ContentLoader isLoading={isLoading}>
    <ScrollView className="flex-1" showsVerticalScrollIndicator={false}>
      {members.length > 0 ? (
        members.map(member => {
          const balance =
            Math.random() > 0.5 ? Math.random() * 2000 : -Math.random() * 2000;
          return (
            <Card key={member.user?._id || member._id} className="mb-3">
              <View className="flex-row items-center">
                <Avatar
                  name={member.user?.name || 'User'}
                  imageUrl={member.user?.avatar}
                  size="md"
                />
                <View className="flex-1 ml-3">
                  <Text className="text-gray-900 dark:text-white font-medium">
                    {member.user?.name || 'Unknown User'}
                  </Text>
                  <Badge
                    label={member.role || 'member'}
                    size="sm"
                    variant="secondary"
                  />
                </View>
                <View className="items-end">
                  {balance !== 0 ? (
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
                        {balance > 0 ? 'gets back' : 'owes'}
                      </Text>
                    </>
                  ) : (
                    <Text className="text-gray-500">settled</Text>
                  )}
                </View>
              </View>
            </Card>
          );
        })
      ) : (
        <EmptyState
          type="noData"
          title="No members"
          description="This group doesn't have any members yet"
        />
      )}
    </ScrollView>
  </ContentLoader>
);

// Members Tab
interface MembersTabProps {
  members: GroupMember[];
  onInvite: () => void;
}

const MembersTab: React.FC<MembersTabProps> = ({ members, onInvite }) => (
  <ScrollView className="flex-1" showsVerticalScrollIndicator={false}>
    {/* Invite Button */}
    <TouchableOpacity onPress={onInvite}>
      <Card className="mb-3 border-2 border-dashed border-primary-200">
        <View className="flex-row items-center justify-center py-2">
          <UserPlus size={20} color="#7C3AED" />
          <Text className="text-primary-600 font-medium ml-2">
            Invite new member
          </Text>
        </View>
      </Card>
    </TouchableOpacity>

    {/* Members List */}
    {members.map(member => (
      <Card key={member.user?._id || member._id} className="mb-3">
        <View className="flex-row items-center">
          <Avatar
            name={member.user?.name || 'User'}
            imageUrl={member.user?.avatar}
            size="md"
          />
          <View className="flex-1 ml-3">
            <Text className="text-gray-900 dark:text-white font-medium">
              {member.user?.name || 'Unknown User'}
            </Text>
            <Text className="text-gray-500 text-sm">
              {member.user?.email || ''}
            </Text>
          </View>
          <Badge
            label={member.role || 'member'}
            variant={member.role === 'admin' ? 'primary' : 'secondary'}
          />
        </View>
      </Card>
    ))}
  </ScrollView>
);

// Helper function for category emoji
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

export default GroupDetailScreen;
