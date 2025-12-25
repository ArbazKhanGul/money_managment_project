// Group Balance Card - Shows who owes whom in a group
import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { LinearGradient } from 'react-native-linear-gradient';
import { colors, borderRadius, typography, shadows } from '@core/theme/colors';
import { useTheme } from '@core/theme/ThemeProvider';
import { formatCurrency } from '@core/utils/currencyUtils';

interface GroupBalanceCardProps {
  groupName: string;
  groupType?: string;
  memberCount: number;
  totalExpense: number;
  yourShare: number;
  youOwe: number;
  youAreOwed: number;
  onPress?: () => void;
}

export const GroupBalanceCard: React.FC<GroupBalanceCardProps> = ({
  groupName,
  groupType,
  memberCount,
  totalExpense,
  yourShare,
  youOwe,
  youAreOwed,
  onPress,
}) => {
  const { theme, isDark } = useTheme();

  const netBalance = youAreOwed - youOwe;
  const isPositive = netBalance >= 0;

  const groupIcons: Record<string, string> = {
    trip: '✈️',
    home: '🏠',
    couple: '❤️',
    friends: '👥',
    family: '👨‍👩‍👧‍👦',
    work: '💼',
    other: '📋',
  };

  return (
    <TouchableOpacity
      onPress={onPress}
      activeOpacity={0.9}
      style={styles.container}
    >
      <LinearGradient
        colors={isPositive ? colors.gradients.success : colors.gradients.sunset}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.gradient}
      >
        {/* Decorative */}
        <View style={styles.decorCircle1} />
        <View style={styles.decorCircle2} />

        {/* Header */}
        <View style={styles.header}>
          <View style={styles.iconContainer}>
            <Text style={styles.icon}>
              {groupIcons[groupType?.toLowerCase() || 'other'] || '👥'}
            </Text>
          </View>
          <View style={styles.headerInfo}>
            <Text style={styles.groupName} numberOfLines={1}>
              {groupName}
            </Text>
            <Text style={styles.memberCount}>
              {memberCount} member{memberCount !== 1 ? 's' : ''}
            </Text>
          </View>
        </View>

        {/* Stats */}
        <View style={styles.statsRow}>
          <View style={styles.statItem}>
            <Text style={styles.statLabel}>Total</Text>
            <Text style={styles.statValue}>
              ₹{formatCurrency(totalExpense, { decimals: 0 })}
            </Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statItem}>
            <Text style={styles.statLabel}>Your Share</Text>
            <Text style={styles.statValue}>
              ₹{formatCurrency(yourShare, { decimals: 0 })}
            </Text>
          </View>
        </View>

        {/* Balance */}
        <View style={styles.balanceContainer}>
          <Text style={styles.balanceLabel}>
            {isPositive ? 'You are owed' : 'You owe'}
          </Text>
          <Text style={styles.balanceAmount}>
            ₹{formatCurrency(Math.abs(netBalance), { decimals: 0 })}
          </Text>
        </View>
      </LinearGradient>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    marginHorizontal: 16,
    marginVertical: 8,
    borderRadius: borderRadius['2xl'],
    ...shadows.lg,
  },
  gradient: {
    padding: 20,
    borderRadius: borderRadius['2xl'],
    overflow: 'hidden',
  },
  decorCircle1: {
    position: 'absolute',
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    top: -30,
    right: -20,
  },
  decorCircle2: {
    position: 'absolute',
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    bottom: -20,
    left: -10,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
  },
  iconContainer: {
    width: 48,
    height: 48,
    borderRadius: borderRadius.xl,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  icon: {
    fontSize: 24,
  },
  headerInfo: {
    flex: 1,
  },
  groupName: {
    color: colors.neutral[0],
    fontSize: typography.fontSize.xl,
    fontWeight: '700',
  },
  memberCount: {
    color: 'rgba(255, 255, 255, 0.8)',
    fontSize: typography.fontSize.sm,
    marginTop: 2,
  },
  statsRow: {
    flexDirection: 'row',
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
    borderRadius: borderRadius.xl,
    padding: 14,
    marginBottom: 16,
  },
  statItem: {
    flex: 1,
    alignItems: 'center',
  },
  statDivider: {
    width: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.3)',
    marginHorizontal: 12,
  },
  statLabel: {
    color: 'rgba(255, 255, 255, 0.8)',
    fontSize: typography.fontSize.sm,
    marginBottom: 4,
  },
  statValue: {
    color: colors.neutral[0],
    fontSize: typography.fontSize.lg,
    fontWeight: '700',
  },
  balanceContainer: {
    alignItems: 'center',
  },
  balanceLabel: {
    color: 'rgba(255, 255, 255, 0.9)',
    fontSize: typography.fontSize.sm,
    fontWeight: '500',
  },
  balanceAmount: {
    color: colors.neutral[0],
    fontSize: typography.fontSize['3xl'],
    fontWeight: '700',
    marginTop: 4,
  },
});
