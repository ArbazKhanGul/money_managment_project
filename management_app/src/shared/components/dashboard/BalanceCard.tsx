// Premium Balance Card Component
import React from 'react';
import { View, Text, StyleSheet, Dimensions } from 'react-native';
import { LinearGradient } from 'react-native-linear-gradient';
import { colors, borderRadius, typography, shadows } from '@core/theme/colors';
import { useTheme } from '@core/theme/ThemeProvider';
import { formatCurrency } from '@core/utils/currencyUtils';

interface BalanceCardProps {
  totalBalance: number;
  income: number;
  expense: number;
  period?: string;
  currency?: string;
}

const { width } = Dimensions.get('window');

export const BalanceCard: React.FC<BalanceCardProps> = ({
  totalBalance,
  income,
  expense,
  period = 'This Month',
  currency = '₹',
}) => {
  const { isDark } = useTheme();

  return (
    <LinearGradient
      colors={colors.gradients.primary}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={styles.container}
    >
      {/* Decorative circles */}
      <View style={[styles.circle, styles.circle1]} />
      <View style={[styles.circle, styles.circle2]} />

      {/* Period label */}
      <Text style={styles.periodLabel}>{period}</Text>

      {/* Total Balance */}
      <Text style={styles.balanceLabel}>Total Balance</Text>
      <Text style={styles.balanceAmount}>
        {currency}
        {formatCurrency(totalBalance, { decimals: 2 })}
      </Text>

      {/* Income & Expense Row */}
      <View style={styles.statsRow}>
        {/* Income */}
        <View style={styles.statItem}>
          <View style={styles.statIconContainer}>
            <View
              style={[
                styles.statIcon,
                { backgroundColor: 'rgba(255,255,255,0.25)' },
              ]}
            >
              <Text style={styles.statIconText}>↓</Text>
            </View>
            <Text style={styles.statLabel}>Income</Text>
          </View>
          <Text style={styles.statAmount}>
            +{currency}
            {formatCurrency(income, { decimals: 0 })}
          </Text>
        </View>

        {/* Divider */}
        <View style={styles.divider} />

        {/* Expense */}
        <View style={styles.statItem}>
          <View style={styles.statIconContainer}>
            <View
              style={[
                styles.statIcon,
                { backgroundColor: 'rgba(255,255,255,0.25)' },
              ]}
            >
              <Text style={styles.statIconText}>↑</Text>
            </View>
            <Text style={styles.statLabel}>Expense</Text>
          </View>
          <Text style={styles.statAmount}>
            -{currency}
            {formatCurrency(expense, { decimals: 0 })}
          </Text>
        </View>
      </View>
    </LinearGradient>
  );
};

const styles = StyleSheet.create({
  container: {
    marginHorizontal: 16,
    marginVertical: 8,
    padding: 20,
    borderRadius: borderRadius['2xl'],
    overflow: 'hidden',
    ...shadows.xl,
  },
  circle: {
    position: 'absolute',
    borderRadius: 999,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
  },
  circle1: {
    width: 150,
    height: 150,
    top: -50,
    right: -30,
  },
  circle2: {
    width: 100,
    height: 100,
    bottom: -30,
    left: -20,
  },
  periodLabel: {
    color: 'rgba(255, 255, 255, 0.8)',
    fontSize: typography.fontSize.sm,
    fontWeight: '500',
    marginBottom: 8,
  },
  balanceLabel: {
    color: 'rgba(255, 255, 255, 0.9)',
    fontSize: typography.fontSize.sm,
    fontWeight: '500',
  },
  balanceAmount: {
    color: colors.neutral[0],
    fontSize: typography.fontSize['4xl'],
    fontWeight: '700',
    marginTop: 4,
    marginBottom: 20,
    letterSpacing: -1,
  },
  statsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
    borderRadius: borderRadius.xl,
    padding: 14,
  },
  statItem: {
    flex: 1,
    alignItems: 'center',
  },
  statIconContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 6,
  },
  statIcon: {
    width: 24,
    height: 24,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 6,
  },
  statIconText: {
    color: colors.neutral[0],
    fontSize: 14,
    fontWeight: '700',
  },
  statLabel: {
    color: 'rgba(255, 255, 255, 0.9)',
    fontSize: typography.fontSize.sm,
    fontWeight: '500',
  },
  statAmount: {
    color: colors.neutral[0],
    fontSize: typography.fontSize.lg,
    fontWeight: '700',
  },
  divider: {
    width: 1,
    height: 40,
    backgroundColor: 'rgba(255, 255, 255, 0.3)',
    marginHorizontal: 16,
  },
});
