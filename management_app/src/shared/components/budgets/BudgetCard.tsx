// Budget Card Component - Beautiful budget progress display
import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { colors, borderRadius, typography, shadows } from '@core/theme/colors';
import { useTheme } from '@core/theme/ThemeProvider';
import { formatCurrency } from '@core/utils/currencyUtils';

interface BudgetCardProps {
  id: string;
  name: string;
  category?: string;
  categoryIcon?: string;
  spent: number;
  limit: number;
  period?: string;
  daysRemaining?: number;
  onPress?: () => void;
}

export const BudgetCard: React.FC<BudgetCardProps> = ({
  id,
  name,
  category,
  categoryIcon,
  spent,
  limit,
  period = 'monthly',
  daysRemaining,
  onPress,
}) => {
  const { theme, isDark } = useTheme();

  const percentage = Math.min((spent / limit) * 100, 100);
  const remaining = Math.max(limit - spent, 0);
  const isOverBudget = spent > limit;
  const isWarning = percentage >= 80 && !isOverBudget;

  const getProgressColor = () => {
    if (isOverBudget) return colors.expense;
    if (isWarning) return colors.warning.DEFAULT;
    return colors.primary[500];
  };

  const getBackgroundColor = () => {
    if (isOverBudget) return `${colors.expense}15`;
    if (isWarning) return `${colors.warning.DEFAULT}15`;
    return `${colors.primary[500]}15`;
  };

  const getCategoryColor = (cat?: string): string => {
    const categoryColors: Record<string, string> = {
      food: colors.categories.food,
      transport: colors.categories.transport,
      shopping: colors.categories.shopping,
      entertainment: colors.categories.entertainment,
      utilities: colors.categories.utilities,
      rent: colors.categories.rent,
      health: colors.categories.health,
    };
    return categoryColors[cat?.toLowerCase() || ''] || colors.neutral[500];
  };

  return (
    <TouchableOpacity
      onPress={onPress}
      activeOpacity={0.8}
      style={[
        styles.container,
        { backgroundColor: isDark ? colors.neutral[800] : colors.neutral[0] },
      ]}
    >
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          {categoryIcon ? (
            <View
              style={[
                styles.iconContainer,
                { backgroundColor: `${getCategoryColor(category)}20` },
              ]}
            >
              <Text style={styles.icon}>{categoryIcon}</Text>
            </View>
          ) : null}
          <View style={styles.titleContainer}>
            <Text
              style={[styles.name, { color: theme.custom.textPrimary }]}
              numberOfLines={1}
            >
              {name}
            </Text>
            {category && (
              <Text
                style={[styles.category, { color: theme.custom.textTertiary }]}
              >
                {category} • {period}
              </Text>
            )}
          </View>
        </View>

        {/* Percentage badge */}
        <View
          style={[
            styles.percentageBadge,
            { backgroundColor: getBackgroundColor() },
          ]}
        >
          <Text style={[styles.percentageText, { color: getProgressColor() }]}>
            {percentage.toFixed(0)}%
          </Text>
        </View>
      </View>

      {/* Progress bar */}
      <View style={styles.progressContainer}>
        <View
          style={[
            styles.progressTrack,
            {
              backgroundColor: isDark
                ? colors.neutral[700]
                : colors.neutral[100],
            },
          ]}
        >
          <View
            style={[
              styles.progressFill,
              {
                width: `${percentage}%`,
                backgroundColor: getProgressColor(),
              },
            ]}
          />
        </View>
      </View>

      {/* Stats */}
      <View style={styles.statsRow}>
        <View style={styles.statItem}>
          <Text
            style={[styles.statLabel, { color: theme.custom.textTertiary }]}
          >
            Spent
          </Text>
          <Text
            style={[
              styles.statValue,
              {
                color: isOverBudget ? colors.expense : theme.custom.textPrimary,
              },
            ]}
          >
            ₹{formatCurrency(spent, { decimals: 0 })}
          </Text>
        </View>

        <View style={styles.statItem}>
          <Text
            style={[styles.statLabel, { color: theme.custom.textTertiary }]}
          >
            Remaining
          </Text>
          <Text
            style={[
              styles.statValue,
              { color: remaining > 0 ? colors.income : colors.expense },
            ]}
          >
            ₹{formatCurrency(remaining, { decimals: 0 })}
          </Text>
        </View>

        <View style={styles.statItem}>
          <Text
            style={[styles.statLabel, { color: theme.custom.textTertiary }]}
          >
            Limit
          </Text>
          <Text style={[styles.statValue, { color: theme.custom.textPrimary }]}>
            ₹{formatCurrency(limit, { decimals: 0 })}
          </Text>
        </View>
      </View>

      {/* Warning message */}
      {isOverBudget && (
        <View
          style={[
            styles.warningBanner,
            { backgroundColor: `${colors.expense}15` },
          ]}
        >
          <Text style={[styles.warningText, { color: colors.expense }]}>
            ⚠️ Over budget by ₹{formatCurrency(spent - limit, { decimals: 0 })}
          </Text>
        </View>
      )}

      {isWarning && !isOverBudget && (
        <View
          style={[
            styles.warningBanner,
            { backgroundColor: `${colors.warning.DEFAULT}15` },
          ]}
        >
          <Text style={[styles.warningText, { color: colors.warning.dark }]}>
            ⚡{' '}
            {daysRemaining
              ? `${daysRemaining} days left`
              : 'Budget nearly exhausted'}
          </Text>
        </View>
      )}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    padding: 16,
    borderRadius: borderRadius.xl,
    marginVertical: 6,
    ...shadows.sm,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 14,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  iconContainer: {
    width: 44,
    height: 44,
    borderRadius: borderRadius.lg,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  icon: {
    fontSize: 22,
  },
  titleContainer: {
    flex: 1,
  },
  name: {
    fontSize: typography.fontSize.md,
    fontWeight: '600',
  },
  category: {
    fontSize: typography.fontSize.sm,
    marginTop: 2,
  },
  percentageBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: borderRadius.full,
  },
  percentageText: {
    fontSize: typography.fontSize.sm,
    fontWeight: '700',
  },
  progressContainer: {
    marginBottom: 14,
  },
  progressTrack: {
    height: 10,
    borderRadius: 5,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 5,
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  statItem: {
    alignItems: 'center',
  },
  statLabel: {
    fontSize: typography.fontSize.xs,
    marginBottom: 4,
  },
  statValue: {
    fontSize: typography.fontSize.base,
    fontWeight: '700',
  },
  warningBanner: {
    marginTop: 12,
    padding: 10,
    borderRadius: borderRadius.lg,
    alignItems: 'center',
  },
  warningText: {
    fontSize: typography.fontSize.sm,
    fontWeight: '600',
  },
});
