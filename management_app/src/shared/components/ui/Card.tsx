import React from 'react';
import { View, Text, TouchableOpacity, ViewProps } from 'react-native';
import { ChevronRight } from 'lucide-react-native';

interface CardProps extends ViewProps {
  variant?: 'default' | 'outlined' | 'elevated';
  padding?: 'none' | 'sm' | 'md' | 'lg';
  className?: string;
  children: React.ReactNode;
}

const variantStyles = {
  default: 'bg-white dark:bg-gray-800',
  outlined:
    'bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700',
  elevated: 'bg-white dark:bg-gray-800 shadow-lg shadow-black/10',
};

const paddingStyles = {
  none: '',
  sm: 'p-3',
  md: 'p-4',
  lg: 'p-6',
};

export const Card: React.FC<CardProps> = ({
  variant = 'default',
  padding = 'md',
  className,
  children,
  ...props
}) => {
  return (
    <View
      className={`
        rounded-2xl
        ${variantStyles[variant]}
        ${paddingStyles[padding]}
        ${className || ''}
      `}
      {...props}
    >
      {children}
    </View>
  );
};

// Card Header
interface CardHeaderProps {
  title: string;
  subtitle?: string;
  action?: React.ReactNode;
  className?: string;
}

export const CardHeader: React.FC<CardHeaderProps> = ({
  title,
  subtitle,
  action,
  className,
}) => {
  return (
    <View
      className={`flex-row items-center justify-between mb-4 ${
        className || ''
      }`}
    >
      <View className="flex-1">
        <Text className="text-lg font-semibold text-gray-900 dark:text-white">
          {title}
        </Text>
        {subtitle && (
          <Text className="text-sm text-gray-500 mt-0.5">{subtitle}</Text>
        )}
      </View>
      {action}
    </View>
  );
};

// Pressable Card
interface PressableCardProps extends CardProps {
  onPress: () => void;
  showArrow?: boolean;
}

export const PressableCard: React.FC<PressableCardProps> = ({
  onPress,
  showArrow = true,
  children,
  variant = 'default',
  padding = 'md',
  className,
}) => {
  return (
    <TouchableOpacity
      onPress={onPress}
      activeOpacity={0.7}
      className={`
        rounded-2xl flex-row items-center
        ${variantStyles[variant]}
        ${paddingStyles[padding]}
        ${className || ''}
      `}
    >
      <View className="flex-1">{children}</View>
      {showArrow && <ChevronRight size={20} color="#9CA3AF" />}
    </TouchableOpacity>
  );
};

// Summary Card (for dashboard stats)
interface SummaryCardProps {
  title: string;
  value: string;
  subtitle?: string;
  icon?: React.ReactNode;
  trend?: {
    value: string;
    isPositive: boolean;
  };
  color?: string;
  className?: string;
}

export const SummaryCard: React.FC<SummaryCardProps> = ({
  title,
  value,
  subtitle,
  icon,
  trend,
  color = '#6366F1',
  className,
}) => {
  return (
    <Card variant="elevated" className={className}>
      <View className="flex-row items-start justify-between">
        <View className="flex-1">
          <Text className="text-sm text-gray-500 mb-1">{title}</Text>
          <Text className="text-2xl font-bold text-gray-900 dark:text-white">
            {value}
          </Text>
          {subtitle && (
            <Text className="text-sm text-gray-500 mt-1">{subtitle}</Text>
          )}
          {trend && (
            <View className="flex-row items-center mt-2">
              <Text
                className={`text-sm font-medium ${
                  trend.isPositive ? 'text-green-600' : 'text-red-600'
                }`}
              >
                {trend.value}
              </Text>
            </View>
          )}
        </View>
        {icon && (
          <View
            style={{ backgroundColor: `${color}20` }}
            className="p-3 rounded-xl"
          >
            {icon}
          </View>
        )}
      </View>
    </Card>
  );
};

export default Card;
