import React from 'react';
import { View, Text, TouchableOpacity, Image, ScrollView } from 'react-native';
import {
  Home,
  Frown,
  Wifi,
  WifiOff,
  Search,
  AlertTriangle,
} from 'lucide-react-native';
import Button from './Button';

interface EmptyStateProps {
  icon?: React.ReactNode;
  title: string;
  description?: string;
  actionLabel?: string;
  onAction?: () => void;
  secondaryActionLabel?: string;
  onSecondaryAction?: () => void;
  image?: string;
  className?: string;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  icon,
  title,
  description,
  actionLabel,
  onAction,
  secondaryActionLabel,
  onSecondaryAction,
  image,
  className,
}) => {
  return (
    <View
      className={`items-center justify-center py-16 px-6 ${className || ''}`}
    >
      {image ? (
        <Image
          source={{ uri: image }}
          style={{ width: 200, height: 200 }}
          resizeMode="contain"
        />
      ) : icon ? (
        <View className="mb-6">{icon}</View>
      ) : null}

      <Text className="text-xl font-semibold text-gray-900 dark:text-white text-center mb-2">
        {title}
      </Text>

      {description && (
        <Text className="text-gray-500 text-center mb-6 max-w-xs">
          {description}
        </Text>
      )}

      {actionLabel && onAction && (
        <Button title={actionLabel} onPress={onAction} className="mb-3" />
      )}

      {secondaryActionLabel && onSecondaryAction && (
        <Button
          title={secondaryActionLabel}
          variant="ghost"
          onPress={onSecondaryAction}
        />
      )}
    </View>
  );
};

// Predefined Empty States

// No Data Empty State
interface NoDataEmptyStateProps {
  type:
    | 'expenses'
    | 'transactions'
    | 'groups'
    | 'budgets'
    | 'goals'
    | 'accounts'
    | 'bills'
    | 'subscriptions';
  onAdd?: () => void;
}

const emptyStateConfig = {
  expenses: {
    title: 'No expenses yet',
    description: 'Start tracking your shared expenses with friends and family',
    actionLabel: 'Add Expense',
    icon: <Frown size={64} color="#9CA3AF" />,
  },
  transactions: {
    title: 'No transactions yet',
    description: 'Record your first income or expense to get started',
    actionLabel: 'Add Transaction',
    icon: <Frown size={64} color="#9CA3AF" />,
  },
  groups: {
    title: 'No groups yet',
    description: 'Create a group to split expenses with friends',
    actionLabel: 'Create Group',
    icon: <Home size={64} color="#9CA3AF" />,
  },
  budgets: {
    title: 'No budgets yet',
    description: 'Set up budgets to track your spending',
    actionLabel: 'Create Budget',
    icon: <Frown size={64} color="#9CA3AF" />,
  },
  goals: {
    title: 'No goals yet',
    description: 'Set savings goals to reach your financial dreams',
    actionLabel: 'Create Goal',
    icon: <Frown size={64} color="#9CA3AF" />,
  },
  accounts: {
    title: 'No accounts yet',
    description: 'Add your bank accounts and wallets to track balances',
    actionLabel: 'Add Account',
    icon: <Frown size={64} color="#9CA3AF" />,
  },
  bills: {
    title: 'No bills yet',
    description: 'Track your recurring bills and never miss a payment',
    actionLabel: 'Add Bill',
    icon: <Frown size={64} color="#9CA3AF" />,
  },
  subscriptions: {
    title: 'No subscriptions yet',
    description: 'Track your subscriptions to manage monthly spending',
    actionLabel: 'Add Subscription',
    icon: <Frown size={64} color="#9CA3AF" />,
  },
};

export const NoDataEmptyState: React.FC<NoDataEmptyStateProps> = ({
  type,
  onAdd,
}) => {
  const config = emptyStateConfig[type];

  return (
    <EmptyState
      icon={config.icon}
      title={config.title}
      description={config.description}
      actionLabel={config.actionLabel}
      onAction={onAdd}
    />
  );
};

// No Search Results
interface NoSearchResultsProps {
  searchQuery: string;
  onClear?: () => void;
}

export const NoSearchResults: React.FC<NoSearchResultsProps> = ({
  searchQuery,
  onClear,
}) => {
  return (
    <EmptyState
      icon={<Search size={64} color="#9CA3AF" />}
      title="No results found"
      description={`We couldn't find anything matching "${searchQuery}"`}
      actionLabel="Clear Search"
      onAction={onClear}
    />
  );
};

// Offline State
interface OfflineStateProps {
  onRetry?: () => void;
}

export const OfflineState: React.FC<OfflineStateProps> = ({ onRetry }) => {
  return (
    <EmptyState
      icon={<WifiOff size={64} color="#9CA3AF" />}
      title="You're offline"
      description="Please check your internet connection and try again"
      actionLabel="Retry"
      onAction={onRetry}
    />
  );
};

// Error State
interface ErrorStateProps {
  error?: string;
  onRetry?: () => void;
}

export const ErrorState: React.FC<ErrorStateProps> = ({
  error = 'Something went wrong',
  onRetry,
}) => {
  return (
    <EmptyState
      icon={<AlertTriangle size={64} color="#EF4444" />}
      title="Oops!"
      description={error}
      actionLabel="Try Again"
      onAction={onRetry}
    />
  );
};

export default EmptyState;
