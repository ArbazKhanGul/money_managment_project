// Premium Transaction Item Component
import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { colors, shadows, borderRadius, typography } from '@core/theme/colors';
import { useTheme } from '@core/theme/ThemeProvider';
import { formatCurrency } from '@core/utils/currencyUtils';
import { formatRelativeDate } from '@core/utils/dateUtils';

interface TransactionItemProps {
  id: string;
  type: 'income' | 'expense' | 'transfer';
  amount: number;
  description: string;
  category?: string;
  categoryIcon?: string;
  date: string;
  account?: string;
  onPress?: () => void;
}

export const TransactionItem: React.FC<TransactionItemProps> = ({
  id,
  type,
  amount,
  description,
  category,
  categoryIcon,
  date,
  account,
  onPress,
}) => {
  const { theme, isDark } = useTheme();

  const getCategoryColor = (cat?: string): string => {
    const categoryColors: Record<string, string> = {
      food: colors.categories.food,
      transport: colors.categories.transport,
      shopping: colors.categories.shopping,
      entertainment: colors.categories.entertainment,
      utilities: colors.categories.utilities,
      rent: colors.categories.rent,
      health: colors.categories.health,
      education: colors.categories.education,
      travel: colors.categories.travel,
      groceries: colors.categories.groceries,
      salary: colors.categories.salary,
      freelance: colors.categories.freelance,
      investment: colors.categories.investment,
    };
    return categoryColors[cat?.toLowerCase() || ''] || colors.neutral[500];
  };

  const getAmountColor = () => {
    switch (type) {
      case 'income':
        return colors.income;
      case 'expense':
        return colors.expense;
      case 'transfer':
        return colors.transfer;
      default:
        return theme.custom.textPrimary;
    }
  };

  const getAmountPrefix = () => {
    switch (type) {
      case 'income':
        return '+';
      case 'expense':
        return '-';
      default:
        return '';
    }
  };

  const categoryColor = getCategoryColor(category);

  return (
    <TouchableOpacity
      onPress={onPress}
      activeOpacity={0.7}
      style={[
        styles.container,
        {
          backgroundColor: isDark ? colors.neutral[800] : colors.neutral[0],
        },
      ]}
    >
      {/* Category Icon */}
      <View
        style={[
          styles.iconContainer,
          { backgroundColor: `${categoryColor}15` },
        ]}
      >
        <Text style={styles.icon}>
          {categoryIcon ||
            (type === 'income' ? '💰' : type === 'transfer' ? '↔️' : '💸')}
        </Text>
      </View>

      {/* Details */}
      <View style={styles.details}>
        <Text
          style={[styles.description, { color: theme.custom.textPrimary }]}
          numberOfLines={1}
        >
          {description}
        </Text>
        <View style={styles.metaRow}>
          {category && (
            <View
              style={[
                styles.categoryBadge,
                { backgroundColor: `${categoryColor}20` },
              ]}
            >
              <Text style={[styles.categoryText, { color: categoryColor }]}>
                {category}
              </Text>
            </View>
          )}
          <Text style={[styles.date, { color: theme.custom.textTertiary }]}>
            {formatRelativeDate(date)}
          </Text>
        </View>
      </View>

      {/* Amount */}
      <View style={styles.amountContainer}>
        <Text style={[styles.amount, { color: getAmountColor() }]}>
          {getAmountPrefix()}
          {formatCurrency(amount)}
        </Text>
        {account && (
          <Text style={[styles.account, { color: theme.custom.textTertiary }]}>
            {account}
          </Text>
        )}
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    borderRadius: borderRadius.xl,
    marginVertical: 4,
    ...shadows.sm,
  },
  iconContainer: {
    width: 48,
    height: 48,
    borderRadius: borderRadius.lg,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  icon: {
    fontSize: 22,
  },
  details: {
    flex: 1,
    marginRight: 12,
  },
  description: {
    fontSize: typography.fontSize.base,
    fontWeight: '600',
    marginBottom: 4,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  categoryBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: borderRadius.md,
  },
  categoryText: {
    fontSize: typography.fontSize.xs,
    fontWeight: '500',
  },
  date: {
    fontSize: typography.fontSize.sm,
  },
  amountContainer: {
    alignItems: 'flex-end',
  },
  amount: {
    fontSize: typography.fontSize.md,
    fontWeight: '700',
  },
  account: {
    fontSize: typography.fontSize.xs,
    marginTop: 2,
  },
});
