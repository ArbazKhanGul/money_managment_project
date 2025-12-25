// Skeleton Loader Components - For beautiful loading states
import React from 'react';
import { View, StyleSheet, Animated, Easing, ViewStyle } from 'react-native';
import { colors, borderRadius } from '@core/theme/colors';
import { useTheme } from '@core/theme/ThemeProvider';

interface SkeletonProps {
  width?: number | string;
  height?: number;
  borderRadius?: number;
  style?: ViewStyle;
}

// Basic Skeleton element with shimmer effect
export const Skeleton: React.FC<SkeletonProps> = ({
  width = '100%',
  height = 16,
  borderRadius: radius = 8,
  style,
}) => {
  const { isDark } = useTheme();
  const shimmerAnim = React.useRef(new Animated.Value(0)).current;

  React.useEffect(() => {
    Animated.loop(
      Animated.timing(shimmerAnim, {
        toValue: 1,
        duration: 1500,
        easing: Easing.linear,
        useNativeDriver: true,
      }),
    ).start();
  }, []);

  const translateX = shimmerAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [-200, 200],
  });

  return (
    <View
      style={[
        styles.skeleton,
        {
          width,
          height,
          borderRadius: radius,
          backgroundColor: isDark ? colors.neutral[800] : colors.neutral[200],
        },
        style,
      ]}
    >
      <Animated.View
        style={[
          styles.shimmer,
          {
            transform: [{ translateX }],
            backgroundColor: isDark
              ? 'rgba(255, 255, 255, 0.05)'
              : 'rgba(255, 255, 255, 0.5)',
          },
        ]}
      />
    </View>
  );
};

// Transaction item skeleton
export const TransactionSkeleton: React.FC = () => {
  const { isDark } = useTheme();

  return (
    <View
      style={[
        styles.transactionContainer,
        { backgroundColor: isDark ? colors.neutral[800] : colors.neutral[0] },
      ]}
    >
      <Skeleton width={48} height={48} borderRadius={12} />
      <View style={styles.transactionContent}>
        <Skeleton width="60%" height={16} style={{ marginBottom: 8 }} />
        <Skeleton width="40%" height={12} />
      </View>
      <View style={styles.transactionRight}>
        <Skeleton width={70} height={18} style={{ marginBottom: 6 }} />
        <Skeleton width={50} height={12} />
      </View>
    </View>
  );
};

// Account card skeleton
export const AccountCardSkeleton: React.FC = () => {
  return (
    <View style={styles.accountCard}>
      <Skeleton width={280} height={160} borderRadius={24} />
    </View>
  );
};

// Balance card skeleton
export const BalanceCardSkeleton: React.FC = () => {
  return (
    <View style={styles.balanceCard}>
      <Skeleton width="100%" height={200} borderRadius={24} />
    </View>
  );
};

// Budget card skeleton
export const BudgetSkeleton: React.FC = () => {
  const { isDark } = useTheme();

  return (
    <View
      style={[
        styles.budgetContainer,
        { backgroundColor: isDark ? colors.neutral[800] : colors.neutral[0] },
      ]}
    >
      <View style={styles.budgetHeader}>
        <Skeleton width={44} height={44} borderRadius={12} />
        <View style={{ flex: 1, marginLeft: 12 }}>
          <Skeleton width="50%" height={16} style={{ marginBottom: 6 }} />
          <Skeleton width="30%" height={12} />
        </View>
        <Skeleton width={50} height={24} borderRadius={12} />
      </View>
      <Skeleton
        width="100%"
        height={10}
        borderRadius={5}
        style={{ marginTop: 14 }}
      />
      <View style={styles.budgetStats}>
        <Skeleton width={60} height={30} />
        <Skeleton width={60} height={30} />
        <Skeleton width={60} height={30} />
      </View>
    </View>
  );
};

// Group card skeleton
export const GroupSkeleton: React.FC = () => {
  const { isDark } = useTheme();

  return (
    <View
      style={[
        styles.groupContainer,
        { backgroundColor: isDark ? colors.neutral[800] : colors.neutral[0] },
      ]}
    >
      <Skeleton width={50} height={50} borderRadius={16} />
      <View style={{ flex: 1, marginLeft: 12 }}>
        <Skeleton width="60%" height={18} style={{ marginBottom: 8 }} />
        <Skeleton width="40%" height={14} />
      </View>
      <Skeleton width={80} height={32} borderRadius={16} />
    </View>
  );
};

// Dashboard skeleton
export const DashboardSkeleton: React.FC = () => {
  return (
    <View style={styles.dashboardContainer}>
      <BalanceCardSkeleton />
      <View style={styles.quickActionsRow}>
        {[1, 2, 3, 4].map(i => (
          <View key={i} style={styles.quickActionItem}>
            <Skeleton width={56} height={56} borderRadius={16} />
            <Skeleton width={50} height={12} style={{ marginTop: 8 }} />
          </View>
        ))}
      </View>
      <Skeleton width={150} height={20} style={{ marginVertical: 16 }} />
      {[1, 2, 3].map(i => (
        <TransactionSkeleton key={i} />
      ))}
    </View>
  );
};

const styles = StyleSheet.create({
  skeleton: {
    overflow: 'hidden',
  },
  shimmer: {
    width: 200,
    height: '100%',
    position: 'absolute',
  },
  transactionContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    borderRadius: borderRadius.xl,
    marginVertical: 4,
  },
  transactionContent: {
    flex: 1,
    marginLeft: 12,
  },
  transactionRight: {
    alignItems: 'flex-end',
  },
  accountCard: {
    marginRight: 12,
  },
  balanceCard: {
    marginHorizontal: 16,
    marginVertical: 8,
  },
  budgetContainer: {
    padding: 16,
    borderRadius: borderRadius.xl,
    marginVertical: 6,
  },
  budgetHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  budgetStats: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 14,
  },
  groupContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderRadius: borderRadius.xl,
    marginVertical: 6,
  },
  dashboardContainer: {
    padding: 16,
  },
  quickActionsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginVertical: 16,
  },
  quickActionItem: {
    alignItems: 'center',
    flex: 1,
  },
});
