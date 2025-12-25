// Quick Actions Component - Floating action buttons
import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { LinearGradient } from 'react-native-linear-gradient';
import { colors, borderRadius, typography, shadows } from '@core/theme/colors';
import { useTheme } from '@core/theme/ThemeProvider';

interface QuickAction {
  id: string;
  label: string;
  icon: string;
  color: string;
  gradient?: string[];
  onPress: () => void;
}

interface QuickActionsProps {
  actions?: QuickAction[];
  onAddExpense?: () => void;
  onAddIncome?: () => void;
  onAddTransfer?: () => void;
  onSplitExpense?: () => void;
}

export const QuickActions: React.FC<QuickActionsProps> = ({
  actions,
  onAddExpense,
  onAddIncome,
  onAddTransfer,
  onSplitExpense,
}) => {
  const { theme, isDark } = useTheme();

  const defaultActions: QuickAction[] = [
    {
      id: 'expense',
      label: 'Expense',
      icon: '💸',
      color: colors.expense,
      gradient: colors.gradients.error,
      onPress: onAddExpense || (() => {}),
    },
    {
      id: 'income',
      label: 'Income',
      icon: '💰',
      color: colors.income,
      gradient: colors.gradients.success,
      onPress: onAddIncome || (() => {}),
    },
    {
      id: 'transfer',
      label: 'Transfer',
      icon: '↔️',
      color: colors.transfer,
      gradient: colors.gradients.secondary,
      onPress: onAddTransfer || (() => {}),
    },
    {
      id: 'split',
      label: 'Split',
      icon: '👥',
      color: colors.accent[500],
      gradient: colors.gradients.accent,
      onPress: onSplitExpense || (() => {}),
    },
  ];

  const displayActions = actions || defaultActions;

  return (
    <View style={styles.container}>
      <Text style={[styles.title, { color: theme.custom.textPrimary }]}>
        Quick Actions
      </Text>
      <View style={styles.actionsRow}>
        {displayActions.map(action => (
          <TouchableOpacity
            key={action.id}
            onPress={action.onPress}
            activeOpacity={0.8}
            style={styles.actionButton}
          >
            <LinearGradient
              colors={action.gradient || [action.color, action.color]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.actionGradient}
            >
              <Text style={styles.actionIcon}>{action.icon}</Text>
            </LinearGradient>
            <Text
              style={[
                styles.actionLabel,
                { color: theme.custom.textSecondary },
              ]}
            >
              {action.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  title: {
    fontSize: typography.fontSize.md,
    fontWeight: '600',
    marginBottom: 12,
  },
  actionsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  actionButton: {
    alignItems: 'center',
    flex: 1,
  },
  actionGradient: {
    width: 56,
    height: 56,
    borderRadius: borderRadius.xl,
    justifyContent: 'center',
    alignItems: 'center',
    ...shadows.md,
  },
  actionIcon: {
    fontSize: 24,
  },
  actionLabel: {
    fontSize: typography.fontSize.sm,
    fontWeight: '500',
    marginTop: 8,
  },
});
