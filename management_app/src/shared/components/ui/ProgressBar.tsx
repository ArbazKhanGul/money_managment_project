import React from 'react';
import { View, Text, Animated } from 'react-native';

interface ProgressBarProps {
  progress: number; // 0-100
  height?: number;
  color?: string;
  backgroundColor?: string;
  showLabel?: boolean;
  labelPosition?: 'inside' | 'outside';
  animated?: boolean;
  className?: string;
}

export const ProgressBar: React.FC<ProgressBarProps> = ({
  progress,
  height = 8,
  color = '#6366F1',
  backgroundColor = '#E5E7EB',
  showLabel = false,
  labelPosition = 'outside',
  className,
}) => {
  const clampedProgress = Math.min(Math.max(progress, 0), 100);

  return (
    <View className={className}>
      {showLabel && labelPosition === 'outside' && (
        <View className="flex-row justify-between mb-1">
          <Text className="text-sm text-gray-600">
            {clampedProgress.toFixed(0)}%
          </Text>
        </View>
      )}

      <View
        style={{ height, backgroundColor }}
        className="rounded-full overflow-hidden"
      >
        <View
          style={{
            width: `${clampedProgress}%`,
            height: '100%',
            backgroundColor: color,
          }}
          className="rounded-full"
        >
          {showLabel && labelPosition === 'inside' && clampedProgress > 15 && (
            <Text className="text-xs text-white font-medium text-center">
              {clampedProgress.toFixed(0)}%
            </Text>
          )}
        </View>
      </View>
    </View>
  );
};

// Circular Progress
interface CircularProgressProps {
  progress: number; // 0-100
  size?: number;
  strokeWidth?: number;
  color?: string;
  backgroundColor?: string;
  showLabel?: boolean;
  className?: string;
}

export const CircularProgress: React.FC<CircularProgressProps> = ({
  progress,
  size = 100,
  strokeWidth = 10,
  color = '#6366F1',
  backgroundColor = '#E5E7EB',
  showLabel = true,
  className,
}) => {
  const clampedProgress = Math.min(Math.max(progress, 0), 100);
  const radius = (size - strokeWidth) / 2;
  const circumference = radius * 2 * Math.PI;
  const strokeDashoffset =
    circumference - (clampedProgress / 100) * circumference;

  return (
    <View className={`items-center justify-center ${className || ''}`}>
      <View style={{ width: size, height: size }}>
        {/* Background Circle */}
        <View
          style={{
            position: 'absolute',
            width: size,
            height: size,
            borderRadius: size / 2,
            borderWidth: strokeWidth,
            borderColor: backgroundColor,
          }}
        />
        {/* Progress Circle - Simplified version */}
        <View
          style={{
            position: 'absolute',
            width: size,
            height: size,
            borderRadius: size / 2,
            borderWidth: strokeWidth,
            borderColor: color,
            borderTopColor: color,
            borderRightColor: clampedProgress >= 25 ? color : 'transparent',
            borderBottomColor: clampedProgress >= 50 ? color : 'transparent',
            borderLeftColor: clampedProgress >= 75 ? color : 'transparent',
            transform: [{ rotate: '-90deg' }],
          }}
        />
        {/* Label */}
        {showLabel && (
          <View
            style={{
              position: 'absolute',
              width: size,
              height: size,
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Text className="text-2xl font-bold text-gray-900 dark:text-white">
              {clampedProgress.toFixed(0)}%
            </Text>
          </View>
        )}
      </View>
    </View>
  );
};

// Budget Progress (with overspent indicator)
interface BudgetProgressProps {
  spent: number;
  budget: number;
  currency?: string;
  className?: string;
}

export const BudgetProgress: React.FC<BudgetProgressProps> = ({
  spent,
  budget,
  currency = '₹',
  className,
}) => {
  const percentage = budget > 0 ? (spent / budget) * 100 : 0;
  const isOverBudget = spent > budget;

  const color =
    percentage >= 100
      ? '#EF4444' // Red
      : percentage >= 80
      ? '#F59E0B' // Yellow
      : '#10B981'; // Green

  return (
    <View className={className}>
      <View className="flex-row justify-between mb-2">
        <Text className="text-sm text-gray-600">
          {currency}
          {spent.toLocaleString()} spent
        </Text>
        <Text className="text-sm text-gray-600">
          {currency}
          {budget.toLocaleString()} budget
        </Text>
      </View>

      <ProgressBar
        progress={Math.min(percentage, 100)}
        color={color}
        height={10}
      />

      {isOverBudget && (
        <Text className="text-sm text-red-500 mt-1">
          Over budget by {currency}
          {(spent - budget).toLocaleString()}
        </Text>
      )}
    </View>
  );
};

// Goal Progress
interface GoalProgressProps {
  current: number;
  target: number;
  currency?: string;
  className?: string;
}

export const GoalProgress: React.FC<GoalProgressProps> = ({
  current,
  target,
  currency = '₹',
  className,
}) => {
  const percentage = target > 0 ? (current / target) * 100 : 0;
  const remaining = target - current;

  return (
    <View className={className}>
      <View className="flex-row justify-between mb-2">
        <Text className="text-sm font-medium text-gray-900 dark:text-white">
          {currency}
          {current.toLocaleString()}
        </Text>
        <Text className="text-sm text-gray-500">
          of {currency}
          {target.toLocaleString()}
        </Text>
      </View>

      <ProgressBar progress={percentage} color="#6366F1" height={12} />

      <Text className="text-sm text-gray-500 mt-2">
        {percentage >= 100
          ? '🎉 Goal reached!'
          : `${currency}${remaining.toLocaleString()} to go`}
      </Text>
    </View>
  );
};

export default ProgressBar;
