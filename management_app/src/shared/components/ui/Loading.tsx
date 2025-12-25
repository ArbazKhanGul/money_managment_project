import React from 'react';
import { View, Text, ActivityIndicator } from 'react-native';

// Loading Spinner
interface LoadingSpinnerProps {
  size?: 'small' | 'large';
  color?: string;
  message?: string;
  className?: string;
}

export const LoadingSpinner: React.FC<LoadingSpinnerProps> = ({
  size = 'large',
  color = '#6366F1',
  message,
  className,
}) => {
  return (
    <View className={`items-center justify-center py-8 ${className || ''}`}>
      <ActivityIndicator size={size} color={color} />
      {message && (
        <Text className="text-gray-500 mt-3 text-center">{message}</Text>
      )}
    </View>
  );
};

// Full Screen Loader
interface FullScreenLoaderProps {
  message?: string;
  transparent?: boolean;
}

export const FullScreenLoader: React.FC<FullScreenLoaderProps> = ({
  message = 'Loading...',
  transparent = false,
}) => {
  return (
    <View
      className={`
        absolute inset-0 items-center justify-center z-50
        ${transparent ? 'bg-black/50' : 'bg-white dark:bg-gray-900'}
      `}
    >
      <View className="bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-xl items-center">
        <ActivityIndicator size="large" color="#6366F1" />
        <Text className="text-gray-700 dark:text-gray-300 mt-4 font-medium">
          {message}
        </Text>
      </View>
    </View>
  );
};

// Skeleton Loader
interface SkeletonProps {
  width?: number | string;
  height?: number;
  borderRadius?: number;
  className?: string;
}

export const Skeleton: React.FC<SkeletonProps> = ({
  width = '100%',
  height = 20,
  borderRadius = 8,
  className,
}) => {
  return (
    <View
      style={{ width, height, borderRadius }}
      className={`bg-gray-200 dark:bg-gray-700 ${className || ''}`}
    />
  );
};

// Skeleton Card
export const SkeletonCard: React.FC<{ className?: string }> = ({
  className,
}) => {
  return (
    <View
      className={`bg-white dark:bg-gray-800 rounded-2xl p-4 ${className || ''}`}
    >
      <View className="flex-row items-center mb-4">
        <Skeleton width={48} height={48} borderRadius={24} />
        <View className="ml-3 flex-1">
          <Skeleton width="60%" height={16} className="mb-2" />
          <Skeleton width="40%" height={12} />
        </View>
      </View>
      <Skeleton height={12} className="mb-2" />
      <Skeleton width="80%" height={12} />
    </View>
  );
};

// Skeleton List
interface SkeletonListProps {
  count?: number;
  className?: string;
}

export const SkeletonList: React.FC<SkeletonListProps> = ({
  count = 5,
  className,
}) => {
  return (
    <View className={className}>
      {Array.from({ length: count }).map((_, index) => (
        <View
          key={index}
          className="flex-row items-center py-4 border-b border-gray-100 dark:border-gray-800"
        >
          <Skeleton width={44} height={44} borderRadius={22} />
          <View className="ml-3 flex-1">
            <Skeleton width="70%" height={16} className="mb-2" />
            <Skeleton width="40%" height={12} />
          </View>
          <Skeleton width={60} height={16} />
        </View>
      ))}
    </View>
  );
};

// Content Loader (for sections)
interface ContentLoaderProps {
  isLoading: boolean;
  error?: string | null;
  isEmpty?: boolean;
  emptyMessage?: string;
  children: React.ReactNode;
  skeleton?: React.ReactNode;
  onRetry?: () => void;
}

export const ContentLoader: React.FC<ContentLoaderProps> = ({
  isLoading,
  error,
  isEmpty,
  emptyMessage = 'No data found',
  children,
  skeleton,
  onRetry,
}) => {
  if (isLoading) {
    return skeleton || <LoadingSpinner />;
  }

  if (error) {
    return (
      <View className="items-center justify-center py-12 px-4">
        <Text className="text-red-500 text-center mb-4">{error}</Text>
        {onRetry && (
          <Text className="text-primary-600 font-medium" onPress={onRetry}>
            Tap to retry
          </Text>
        )}
      </View>
    );
  }

  if (isEmpty) {
    return (
      <View className="items-center justify-center py-12 px-4">
        <Text className="text-gray-500 text-center">{emptyMessage}</Text>
      </View>
    );
  }

  return <>{children}</>;
};

export default LoadingSpinner;
