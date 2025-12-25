import React from 'react';
import { View, Text, TouchableOpacity, Platform } from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import {
  Home,
  Users,
  Plus,
  ArrowRightLeft,
  MoreHorizontal,
} from 'lucide-react-native';
import type {
  MainTabParamList,
  HomeStackParamList,
  GroupsStackParamList,
  TransactionsStackParamList,
  MoreStackParamList,
} from '@app-types/navigation.types';

// Screen imports (we'll create these)
import DashboardScreen from '@modules/home/screens/DashboardScreen';
import NotificationsScreen from '@modules/home/screens/NotificationsScreen';

import GroupsListScreen from '@modules/groups/screens/GroupsListScreen';
import GroupDetailScreen from '@modules/groups/screens/GroupDetailScreen';
import CreateGroupScreen from '@modules/groups/screens/CreateGroupScreen';

import TransactionsListScreen from '@modules/transactions/screens/TransactionsListScreen';
import TransactionDetailScreen from '@modules/transactions/screens/TransactionDetailScreen';
import AddTransactionScreen from '@modules/transactions/screens/AddTransactionScreen';

import MoreMenuScreen from '@modules/more/screens/MoreMenuScreen';
import BudgetsListScreen from '@modules/budgets/screens/BudgetsListScreen';
import GoalsListScreen from '@modules/goals/screens/GoalsListScreen';
import AccountsListScreen from '@modules/accounts/screens/AccountsListScreen';

import AddExpenseScreen from '@modules/expenses/screens/AddExpenseScreen';

const Tab = createBottomTabNavigator<MainTabParamList>();
const HomeStack = createNativeStackNavigator<HomeStackParamList>();
const GroupsStack = createNativeStackNavigator<GroupsStackParamList>();
const TransactionsStack =
  createNativeStackNavigator<TransactionsStackParamList>();
const MoreStack = createNativeStackNavigator<MoreStackParamList>();

// Home Stack Navigator
const HomeStackNavigator = () => (
  <HomeStack.Navigator screenOptions={{ headerShown: false }}>
    <HomeStack.Screen name="Dashboard" component={DashboardScreen} />
    <HomeStack.Screen name="Notifications" component={NotificationsScreen} />
  </HomeStack.Navigator>
);

// Groups Stack Navigator
const GroupsStackNavigator = () => (
  <GroupsStack.Navigator
    screenOptions={{
      headerShown: true,
      headerBackTitleVisible: false,
    }}
  >
    <GroupsStack.Screen
      name="GroupsList"
      component={GroupsListScreen}
      options={{ title: 'Groups' }}
    />
    <GroupsStack.Screen
      name="GroupDetail"
      component={GroupDetailScreen}
      options={{ title: 'Group' }}
    />
    <GroupsStack.Screen
      name="CreateGroup"
      component={CreateGroupScreen}
      options={{ title: 'New Group' }}
    />
  </GroupsStack.Navigator>
);

// Transactions Stack Navigator
const TransactionsStackNavigator = () => (
  <TransactionsStack.Navigator
    screenOptions={{
      headerShown: true,
      headerBackTitleVisible: false,
    }}
  >
    <TransactionsStack.Screen
      name="TransactionsList"
      component={TransactionsListScreen}
      options={{ title: 'Transactions' }}
    />
    <TransactionsStack.Screen
      name="TransactionDetail"
      component={TransactionDetailScreen}
      options={{ title: 'Transaction' }}
    />
    <TransactionsStack.Screen
      name="AddTransaction"
      component={AddTransactionScreen}
      options={{ title: 'Add Transaction' }}
    />
  </TransactionsStack.Navigator>
);

// More Stack Navigator
const MoreStackNavigator = () => (
  <MoreStack.Navigator
    screenOptions={{
      headerShown: true,
      headerBackTitleVisible: false,
    }}
  >
    <MoreStack.Screen
      name="MoreMenu"
      component={MoreMenuScreen}
      options={{ title: 'More' }}
    />
    <MoreStack.Screen
      name="BudgetsList"
      component={BudgetsListScreen}
      options={{ title: 'Budgets' }}
    />
    <MoreStack.Screen
      name="GoalsList"
      component={GoalsListScreen}
      options={{ title: 'Goals' }}
    />
    <MoreStack.Screen
      name="AccountsList"
      component={AccountsListScreen}
      options={{ title: 'Accounts' }}
    />
  </MoreStack.Navigator>
);

// Custom Tab Bar Button (for Add)
const AddTabButton = ({ onPress }: { onPress?: () => void }) => (
  <TouchableOpacity
    onPress={onPress}
    className="items-center justify-center -mt-8"
    activeOpacity={0.9}
  >
    <View className="w-16 h-16 rounded-full bg-primary-600 items-center justify-center shadow-lg shadow-primary-600/30">
      <Plus size={28} color="#FFFFFF" strokeWidth={2.5} />
    </View>
  </TouchableOpacity>
);

// Tab Bar Icon Component
interface TabIconProps {
  focused: boolean;
  icon: React.ReactNode;
  label: string;
}

const TabIcon: React.FC<TabIconProps> = ({ focused, icon, label }) => (
  <View className="items-center justify-center py-2">
    {icon}
    <Text
      className={`text-xs mt-1 ${
        focused ? 'text-primary-600 font-medium' : 'text-gray-500'
      }`}
    >
      {label}
    </Text>
  </View>
);

export const MainTabNavigator: React.FC = () => {
  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarShowLabel: false,
        tabBarStyle: {
          height: Platform.OS === 'ios' ? 88 : 68,
          paddingTop: 8,
          paddingBottom: Platform.OS === 'ios' ? 28 : 8,
          backgroundColor: '#FFFFFF',
          borderTopWidth: 1,
          borderTopColor: '#F3F4F6',
        },
      }}
    >
      <Tab.Screen
        name="HomeStack"
        component={HomeStackNavigator}
        options={{
          tabBarIcon: ({ focused }) => (
            <TabIcon
              focused={focused}
              icon={<Home size={24} color={focused ? '#6366F1' : '#9CA3AF'} />}
              label="Home"
            />
          ),
        }}
      />
      <Tab.Screen
        name="GroupsStack"
        component={GroupsStackNavigator}
        options={{
          tabBarIcon: ({ focused }) => (
            <TabIcon
              focused={focused}
              icon={<Users size={24} color={focused ? '#6366F1' : '#9CA3AF'} />}
              label="Groups"
            />
          ),
        }}
      />
      <Tab.Screen
        name="AddExpense"
        component={AddExpenseScreen}
        options={{
          tabBarButton: props => <AddTabButton {...props} />,
        }}
        listeners={({ navigation }) => ({
          tabPress: e => {
            e.preventDefault();
            navigation.navigate('AddExpense');
          },
        })}
      />
      <Tab.Screen
        name="TransactionsStack"
        component={TransactionsStackNavigator}
        options={{
          tabBarIcon: ({ focused }) => (
            <TabIcon
              focused={focused}
              icon={
                <ArrowRightLeft
                  size={24}
                  color={focused ? '#6366F1' : '#9CA3AF'}
                />
              }
              label="Transactions"
            />
          ),
        }}
      />
      <Tab.Screen
        name="MoreStack"
        component={MoreStackNavigator}
        options={{
          tabBarIcon: ({ focused }) => (
            <TabIcon
              focused={focused}
              icon={
                <MoreHorizontal
                  size={24}
                  color={focused ? '#6366F1' : '#9CA3AF'}
                />
              }
              label="More"
            />
          ),
        }}
      />
    </Tab.Navigator>
  );
};

export default MainTabNavigator;
