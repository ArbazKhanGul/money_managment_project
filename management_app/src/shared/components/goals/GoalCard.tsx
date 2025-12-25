// Goal Card Component - Savings goal progress display
import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { LinearGradient } from 'react-native-linear-gradient';
import { colors, borderRadius, typography, shadows } from '@core/theme/colors';
import { useTheme } from '@core/theme/ThemeProvider';
import { formatCurrency } from '@core/utils/currencyUtils';
import { formatRelativeDate } from '@core/utils/dateUtils';

interface GoalCardProps {
  id: string;
  name: string;
  description?: string;
  icon?: string;
  currentAmount: number;
  targetAmount: number;
  targetDate?: string;
  color?: string;
  onPress?: () => void;
  onContribute?: () => void;
}

export const GoalCard: React.FC<GoalCardProps> = ({
  id,
  name,
  description,
  icon,
  currentAmount,
  targetAmount,
  targetDate,
  color,
  onPress,
  onContribute,
}) => {
  const { theme, isDark } = useTheme();

  const percentage = Math.min((currentAmount / targetAmount) * 100, 100);
  const remaining = Math.max(targetAmount - currentAmount, 0);
  const isCompleted = currentAmount >= targetAmount;

  const goalColor = color || colors.accent[500];

  const goalIcons: Record<string, string> = {
    travel: '✈️',
    car: '🚗',
    house: '🏠',
    education: '🎓',
    wedding: '💒',
    emergency: '🏥',
    gadget: '📱',
    vacation: '🏖️',
    retirement: '🏝️',
    default: '🎯',
  };

  const getGradientColors = () => {
    if (isCompleted) return colors.gradients.success;
    return [goalColor, goalColor];
  };

  return (
    <TouchableOpacity
      onPress={onPress}
      activeOpacity={0.9}
      style={[
        styles.container,
        { backgroundColor: isDark ? colors.neutral[800] : colors.neutral[0] },
      ]}
    >
      {/* Progress ring - simplified as a bar for now */}
      <View style={styles.content}>
        <View style={styles.header}>
          <View
            style={[
              styles.iconContainer,
              { backgroundColor: `${goalColor}20` },
            ]}
          >
            <Text style={styles.icon}>{icon || goalIcons.default}</Text>
            {isCompleted && (
              <View style={styles.completedBadge}>
                <Text style={styles.completedIcon}>✓</Text>
              </View>
            )}
          </View>

          <View style={styles.headerInfo}>
            <Text
              style={[styles.name, { color: theme.custom.textPrimary }]}
              numberOfLines={1}
            >
              {name}
            </Text>
            {description && (
              <Text
                style={[
                  styles.description,
                  { color: theme.custom.textTertiary },
                ]}
                numberOfLines={1}
              >
                {description}
              </Text>
            )}
          </View>

          <View
            style={[
              styles.percentageBadge,
              {
                backgroundColor: isCompleted
                  ? `${colors.income}20`
                  : `${goalColor}20`,
              },
            ]}
          >
            <Text
              style={[
                styles.percentageText,
                { color: isCompleted ? colors.income : goalColor },
              ]}
            >
              {percentage.toFixed(0)}%
            </Text>
          </View>
        </View>

        {/* Progress bar */}
        <View style={styles.progressSection}>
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
            <LinearGradient
              colors={getGradientColors()}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={[styles.progressFill, { width: `${percentage}%` }]}
            />
          </View>
        </View>

        {/* Amounts */}
        <View style={styles.amountsRow}>
          <View>
            <Text
              style={[styles.amountLabel, { color: theme.custom.textTertiary }]}
            >
              Saved
            </Text>
            <Text style={[styles.savedAmount, { color: goalColor }]}>
              ₹{formatCurrency(currentAmount, { decimals: 0 })}
            </Text>
          </View>

          <View style={styles.amountRight}>
            <Text
              style={[styles.amountLabel, { color: theme.custom.textTertiary }]}
            >
              Target
            </Text>
            <Text
              style={[styles.targetAmount, { color: theme.custom.textPrimary }]}
            >
              ₹{formatCurrency(targetAmount, { decimals: 0 })}
            </Text>
          </View>
        </View>

        {/* Target date & Action */}
        <View style={styles.footer}>
          {targetDate && (
            <View style={styles.dateContainer}>
              <Text
                style={[styles.dateLabel, { color: theme.custom.textTertiary }]}
              >
                🗓️ Target: {formatRelativeDate(targetDate)}
              </Text>
            </View>
          )}

          {!isCompleted && onContribute && (
            <TouchableOpacity
              onPress={onContribute}
              style={[styles.contributeButton, { backgroundColor: goalColor }]}
            >
              <Text style={styles.contributeText}>+ Add Money</Text>
            </TouchableOpacity>
          )}

          {isCompleted && (
            <View
              style={[
                styles.completedTag,
                { backgroundColor: `${colors.income}20` },
              ]}
            >
              <Text style={[styles.completedTagText, { color: colors.income }]}>
                🎉 Goal Achieved!
              </Text>
            </View>
          )}
        </View>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    borderRadius: borderRadius.xl,
    marginVertical: 6,
    ...shadows.md,
    overflow: 'hidden',
  },
  content: {
    padding: 16,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  iconContainer: {
    width: 52,
    height: 52,
    borderRadius: borderRadius.xl,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  icon: {
    fontSize: 26,
  },
  completedBadge: {
    position: 'absolute',
    bottom: -2,
    right: -2,
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: colors.income,
    justifyContent: 'center',
    alignItems: 'center',
  },
  completedIcon: {
    color: colors.neutral[0],
    fontSize: 12,
    fontWeight: '700',
  },
  headerInfo: {
    flex: 1,
  },
  name: {
    fontSize: typography.fontSize.lg,
    fontWeight: '700',
  },
  description: {
    fontSize: typography.fontSize.sm,
    marginTop: 2,
  },
  percentageBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: borderRadius.full,
  },
  percentageText: {
    fontSize: typography.fontSize.sm,
    fontWeight: '700',
  },
  progressSection: {
    marginBottom: 14,
  },
  progressTrack: {
    height: 12,
    borderRadius: 6,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 6,
  },
  amountsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 14,
  },
  amountLabel: {
    fontSize: typography.fontSize.xs,
    marginBottom: 2,
  },
  savedAmount: {
    fontSize: typography.fontSize.xl,
    fontWeight: '700',
  },
  amountRight: {
    alignItems: 'flex-end',
  },
  targetAmount: {
    fontSize: typography.fontSize.lg,
    fontWeight: '600',
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  dateContainer: {
    flex: 1,
  },
  dateLabel: {
    fontSize: typography.fontSize.sm,
  },
  contributeButton: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: borderRadius.lg,
  },
  contributeText: {
    color: colors.neutral[0],
    fontSize: typography.fontSize.sm,
    fontWeight: '600',
  },
  completedTag: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: borderRadius.lg,
  },
  completedTagText: {
    fontSize: typography.fontSize.sm,
    fontWeight: '600',
  },
});
