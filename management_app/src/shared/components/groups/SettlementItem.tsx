// Settlement Item Component
import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { colors, borderRadius, typography, shadows } from '@core/theme/colors';
import { useTheme } from '@core/theme/ThemeProvider';
import { formatCurrency } from '@core/utils/currencyUtils';

interface SettlementItemProps {
  fromUser: {
    id: string;
    name: string;
    avatar?: string;
  };
  toUser: {
    id: string;
    name: string;
    avatar?: string;
  };
  amount: number;
  isYou?: 'from' | 'to' | null;
  onSettle?: () => void;
  onRemind?: () => void;
}

export const SettlementItem: React.FC<SettlementItemProps> = ({
  fromUser,
  toUser,
  amount,
  isYou,
  onSettle,
  onRemind,
}) => {
  const { theme, isDark } = useTheme();

  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map(n => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  const isYouOwe = isYou === 'from';
  const isYouOwed = isYou === 'to';

  return (
    <View
      style={[
        styles.container,
        { backgroundColor: isDark ? colors.neutral[800] : colors.neutral[0] },
      ]}
    >
      <View style={styles.usersRow}>
        {/* From User */}
        <View style={styles.userItem}>
          <View
            style={[
              styles.avatar,
              {
                backgroundColor: isYouOwe
                  ? `${colors.expense}20`
                  : colors.primary[100],
              },
            ]}
          >
            <Text
              style={[
                styles.avatarText,
                { color: isYouOwe ? colors.expense : colors.primary[600] },
              ]}
            >
              {isYouOwe ? 'You' : getInitials(fromUser.name)}
            </Text>
          </View>
          <Text
            style={[styles.userName, { color: theme.custom.textPrimary }]}
            numberOfLines={1}
          >
            {isYouOwe ? 'You' : fromUser.name.split(' ')[0]}
          </Text>
        </View>

        {/* Arrow with amount */}
        <View style={styles.arrowContainer}>
          <View style={styles.arrowLine} />
          <View
            style={[
              styles.amountBadge,
              {
                backgroundColor: isYouOwe
                  ? `${colors.expense}15`
                  : isYouOwed
                  ? `${colors.income}15`
                  : `${colors.neutral[500]}15`,
              },
            ]}
          >
            <Text
              style={[
                styles.amount,
                {
                  color: isYouOwe
                    ? colors.expense
                    : isYouOwed
                    ? colors.income
                    : theme.custom.textSecondary,
                },
              ]}
            >
              ₹{formatCurrency(amount, { decimals: 0 })}
            </Text>
          </View>
          <View style={styles.arrowLine} />
          <Text style={styles.arrowIcon}>→</Text>
        </View>

        {/* To User */}
        <View style={styles.userItem}>
          <View
            style={[
              styles.avatar,
              {
                backgroundColor: isYouOwed
                  ? `${colors.income}20`
                  : colors.secondary[100],
              },
            ]}
          >
            <Text
              style={[
                styles.avatarText,
                { color: isYouOwed ? colors.income : colors.secondary[600] },
              ]}
            >
              {isYouOwed ? 'You' : getInitials(toUser.name)}
            </Text>
          </View>
          <Text
            style={[styles.userName, { color: theme.custom.textPrimary }]}
            numberOfLines={1}
          >
            {isYouOwed ? 'You' : toUser.name.split(' ')[0]}
          </Text>
        </View>
      </View>

      {/* Actions */}
      {(isYouOwe || isYouOwed) && (
        <View style={styles.actionsRow}>
          {isYouOwe && onSettle && (
            <TouchableOpacity
              style={[
                styles.actionButton,
                { backgroundColor: colors.primary[500] },
              ]}
              onPress={onSettle}
            >
              <Text style={styles.actionButtonText}>Settle Up</Text>
            </TouchableOpacity>
          )}
          {isYouOwed && onRemind && (
            <TouchableOpacity
              style={[
                styles.actionButton,
                { backgroundColor: colors.secondary[500] },
              ]}
              onPress={onRemind}
            >
              <Text style={styles.actionButtonText}>Remind</Text>
            </TouchableOpacity>
          )}
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    padding: 16,
    borderRadius: borderRadius.xl,
    marginVertical: 6,
    ...shadows.sm,
  },
  usersRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  userItem: {
    alignItems: 'center',
    width: 70,
  },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 6,
  },
  avatarText: {
    fontSize: typography.fontSize.sm,
    fontWeight: '700',
  },
  userName: {
    fontSize: typography.fontSize.sm,
    fontWeight: '500',
    textAlign: 'center',
  },
  arrowContainer: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginHorizontal: 8,
  },
  arrowLine: {
    flex: 1,
    height: 2,
    backgroundColor: colors.neutral[200],
  },
  amountBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: borderRadius.full,
    marginHorizontal: 4,
  },
  amount: {
    fontSize: typography.fontSize.sm,
    fontWeight: '700',
  },
  arrowIcon: {
    fontSize: 16,
    color: colors.neutral[400],
    marginLeft: -4,
  },
  actionsRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: 14,
    gap: 12,
  },
  actionButton: {
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: borderRadius.lg,
  },
  actionButtonText: {
    color: colors.neutral[0],
    fontSize: typography.fontSize.sm,
    fontWeight: '600',
  },
});
