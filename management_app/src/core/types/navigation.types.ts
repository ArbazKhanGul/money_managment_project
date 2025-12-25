import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import type { DrawerScreenProps } from '@react-navigation/drawer';
import type {
  CompositeScreenProps,
  NavigatorScreenParams,
} from '@react-navigation/native';

// Root Navigator
export type RootStackParamList = {
  Auth: NavigatorScreenParams<AuthStackParamList>;
  Main: NavigatorScreenParams<MainDrawerParamList>;
  Onboarding: undefined;
};

// Auth Stack
export type AuthStackParamList = {
  Welcome: undefined;
  Login: undefined;
  Register: undefined;
  ForgotPassword: undefined;
  ResetPassword: { token: string };
  VerifyEmail: { email: string };
};

// Main Drawer Navigator
export type MainDrawerParamList = {
  HomeTabs: NavigatorScreenParams<MainTabParamList>;
  Profile: undefined;
  Settings: undefined;
  Help: undefined;
  About: undefined;
};

// Main Bottom Tab Navigator
export type MainTabParamList = {
  HomeStack: NavigatorScreenParams<HomeStackParamList>;
  GroupsStack: NavigatorScreenParams<GroupsStackParamList>;
  AddExpense: undefined;
  TransactionsStack: NavigatorScreenParams<TransactionsStackParamList>;
  MoreStack: NavigatorScreenParams<MoreStackParamList>;
};

// Home Stack
export type HomeStackParamList = {
  Dashboard: undefined;
  Notifications: undefined;
  Search: undefined;
};

// Groups Stack
export type GroupsStackParamList = {
  GroupsList: undefined;
  GroupDetail: { groupId: string };
  CreateGroup: undefined;
  EditGroup: { groupId: string };
  GroupMembers: { groupId: string };
  AddMember: { groupId: string };
  GroupBalances: { groupId: string };
  GroupExpenses: { groupId: string };
  SettleUp: { groupId: string; userId?: string };
};

// Transactions Stack
export type TransactionsStackParamList = {
  TransactionsList: undefined;
  TransactionDetail: { transactionId: string };
  AddTransaction: { type?: 'income' | 'expense' | 'transfer' };
  EditTransaction: { transactionId: string };
  TransactionFilters: undefined;
};

// More Stack (contains other features)
export type MoreStackParamList = {
  MoreMenu: undefined;
  // Budgets
  BudgetsList: undefined;
  BudgetDetail: { budgetId: string };
  CreateBudget: undefined;
  EditBudget: { budgetId: string };
  // Goals
  GoalsList: undefined;
  GoalDetail: { goalId: string };
  CreateGoal: undefined;
  EditGoal: { goalId: string };
  // Accounts
  AccountsList: undefined;
  AccountDetail: { accountId: string };
  CreateAccount: undefined;
  EditAccount: { accountId: string };
  // Bills
  BillsList: undefined;
  BillDetail: { billId: string };
  CreateBill: undefined;
  EditBill: { billId: string };
  // Subscriptions
  SubscriptionsList: undefined;
  SubscriptionDetail: { subscriptionId: string };
  CreateSubscription: undefined;
  EditSubscription: { subscriptionId: string };
  // Categories
  CategoriesList: undefined;
  CreateCategory: undefined;
  EditCategory: { categoryId: string };
  // Reports
  Reports: undefined;
  ReportDetail: { type: string };
  // Friends
  FriendsList: undefined;
  FriendDetail: { friendId: string };
  AddFriend: undefined;
};

// Expense Stack (from Add button)
export type ExpenseStackParamList = {
  AddExpense: { groupId?: string };
  EditExpense: { expenseId: string };
  ExpenseDetail: { expenseId: string };
  SelectPayer: { expenseId?: string };
  SelectParticipants: { expenseId?: string };
  SplitOptions: { expenseId?: string };
  SelectCategory: { type: 'expense' | 'income' };
  SelectGroup: undefined;
  ScanReceipt: undefined;
};

// Screen Props Types
export type RootStackScreenProps<T extends keyof RootStackParamList> =
  NativeStackScreenProps<RootStackParamList, T>;

export type AuthStackScreenProps<T extends keyof AuthStackParamList> =
  CompositeScreenProps<
    NativeStackScreenProps<AuthStackParamList, T>,
    RootStackScreenProps<keyof RootStackParamList>
  >;

export type MainDrawerScreenProps<T extends keyof MainDrawerParamList> =
  CompositeScreenProps<
    DrawerScreenProps<MainDrawerParamList, T>,
    RootStackScreenProps<keyof RootStackParamList>
  >;

export type MainTabScreenProps<T extends keyof MainTabParamList> =
  CompositeScreenProps<
    BottomTabScreenProps<MainTabParamList, T>,
    MainDrawerScreenProps<keyof MainDrawerParamList>
  >;

export type HomeStackScreenProps<T extends keyof HomeStackParamList> =
  CompositeScreenProps<
    NativeStackScreenProps<HomeStackParamList, T>,
    MainTabScreenProps<keyof MainTabParamList>
  >;

export type GroupsStackScreenProps<T extends keyof GroupsStackParamList> =
  CompositeScreenProps<
    NativeStackScreenProps<GroupsStackParamList, T>,
    MainTabScreenProps<keyof MainTabParamList>
  >;

export type TransactionsStackScreenProps<
  T extends keyof TransactionsStackParamList,
> = CompositeScreenProps<
  NativeStackScreenProps<TransactionsStackParamList, T>,
  MainTabScreenProps<keyof MainTabParamList>
>;

export type MoreStackScreenProps<T extends keyof MoreStackParamList> =
  CompositeScreenProps<
    NativeStackScreenProps<MoreStackParamList, T>,
    MainTabScreenProps<keyof MainTabParamList>
  >;

export type ExpenseStackScreenProps<T extends keyof ExpenseStackParamList> =
  CompositeScreenProps<
    NativeStackScreenProps<ExpenseStackParamList, T>,
    MainTabScreenProps<keyof MainTabParamList>
  >;

// Declare global navigation types
declare global {
  namespace ReactNavigation {
    interface RootParamList extends RootStackParamList {}
  }
}
