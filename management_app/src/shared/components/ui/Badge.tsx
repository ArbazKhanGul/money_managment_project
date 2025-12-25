import React from 'react';
import { View, Text, ViewProps } from 'react-native';

interface BadgeProps extends ViewProps {
  label: string;
  variant?: 'default' | 'success' | 'warning' | 'error' | 'info' | 'outline';
  size?: 'sm' | 'md';
  className?: string;
}

const variantStyles = {
  default: 'bg-gray-100 dark:bg-gray-700',
  success: 'bg-green-100 dark:bg-green-900/30',
  warning: 'bg-yellow-100 dark:bg-yellow-900/30',
  error: 'bg-red-100 dark:bg-red-900/30',
  info: 'bg-blue-100 dark:bg-blue-900/30',
  outline: 'bg-transparent border border-gray-300 dark:border-gray-600',
};

const variantTextStyles = {
  default: 'text-gray-700 dark:text-gray-300',
  success: 'text-green-700 dark:text-green-400',
  warning: 'text-yellow-700 dark:text-yellow-400',
  error: 'text-red-700 dark:text-red-400',
  info: 'text-blue-700 dark:text-blue-400',
  outline: 'text-gray-700 dark:text-gray-300',
};

const sizeStyles = {
  sm: 'px-2 py-0.5 rounded-md',
  md: 'px-2.5 py-1 rounded-lg',
};

const textSizeStyles = {
  sm: 'text-xs',
  md: 'text-sm',
};

export const Badge: React.FC<BadgeProps> = ({
  label,
  variant = 'default',
  size = 'md',
  className,
  ...props
}) => {
  return (
    <View
      className={`
        self-start
        ${variantStyles[variant]}
        ${sizeStyles[size]}
        ${className || ''}
      `}
      {...props}
    >
      <Text
        className={`
          font-medium
          ${variantTextStyles[variant]}
          ${textSizeStyles[size]}
        `}
      >
        {label}
      </Text>
    </View>
  );
};

// Dot Badge (for notification count)
interface DotBadgeProps {
  count?: number;
  visible?: boolean;
  size?: 'sm' | 'md';
  className?: string;
}

export const DotBadge: React.FC<DotBadgeProps> = ({
  count,
  visible = true,
  size = 'md',
  className,
}) => {
  if (!visible) return null;

  const dotSize =
    size === 'sm' ? 'w-2 h-2' : count ? 'min-w-5 h-5 px-1' : 'w-3 h-3';

  return (
    <View
      className={`
        bg-red-500 rounded-full items-center justify-center
        ${dotSize}
        ${className || ''}
      `}
    >
      {count && count > 0 && (
        <Text className="text-white text-xs font-bold">
          {count > 99 ? '99+' : count}
        </Text>
      )}
    </View>
  );
};

// Status Badge (for transactions, etc.)
interface StatusBadgeProps {
  status:
    | 'pending'
    | 'completed'
    | 'failed'
    | 'cancelled'
    | 'active'
    | 'inactive';
  size?: 'sm' | 'md';
  className?: string;
}

const statusConfig = {
  pending: { variant: 'warning' as const, label: 'Pending' },
  completed: { variant: 'success' as const, label: 'Completed' },
  failed: { variant: 'error' as const, label: 'Failed' },
  cancelled: { variant: 'default' as const, label: 'Cancelled' },
  active: { variant: 'success' as const, label: 'Active' },
  inactive: { variant: 'default' as const, label: 'Inactive' },
};

export const StatusBadge: React.FC<StatusBadgeProps> = ({
  status,
  size = 'sm',
  className,
}) => {
  const config = statusConfig[status];

  return (
    <Badge
      label={config.label}
      variant={config.variant}
      size={size}
      className={className}
    />
  );
};

export default Badge;
