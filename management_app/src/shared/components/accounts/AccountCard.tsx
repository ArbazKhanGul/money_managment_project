// Account Card Component - Beautiful account display
import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { LinearGradient } from 'react-native-linear-gradient';
import { colors, borderRadius, typography, shadows } from '@core/theme/colors';
import { useTheme } from '@core/theme/ThemeProvider';
import { formatCurrency } from '@core/utils/currencyUtils';

interface AccountCardProps {
  id: string;
  name: string;
  type:
    | 'bank'
    | 'cash'
    | 'credit'
    | 'investment'
    | 'wallet'
    | 'savings'
    | 'loan';
  balance: number;
  institution?: string;
  accountNumber?: string;
  isNegative?: boolean;
  onPress?: () => void;
  compact?: boolean;
}

export const AccountCard: React.FC<AccountCardProps> = ({
  id,
  name,
  type,
  balance,
  institution,
  accountNumber,
  isNegative,
  onPress,
  compact = false,
}) => {
  const { theme, isDark } = useTheme();

  const accountConfig = {
    bank: {
      icon: '🏦',
      gradient: ['#3B82F6', '#1D4ED8'],
      label: 'Bank Account',
    },
    cash: {
      icon: '💵',
      gradient: ['#10B981', '#059669'],
      label: 'Cash',
    },
    credit: {
      icon: '💳',
      gradient: ['#EF4444', '#B91C1C'],
      label: 'Credit Card',
    },
    investment: {
      icon: '📈',
      gradient: ['#8B5CF6', '#6D28D9'],
      label: 'Investment',
    },
    wallet: {
      icon: '👛',
      gradient: ['#F59E0B', '#D97706'],
      label: 'Wallet',
    },
    savings: {
      icon: '🐷',
      gradient: ['#14B8A6', '#0D9488'],
      label: 'Savings',
    },
    loan: {
      icon: '📋',
      gradient: ['#EC4899', '#BE185D'],
      label: 'Loan',
    },
  };

  const config = accountConfig[type] || accountConfig.bank;

  if (compact) {
    return (
      <TouchableOpacity
        onPress={onPress}
        activeOpacity={0.8}
        style={[
          styles.compactContainer,
          { backgroundColor: isDark ? colors.neutral[800] : colors.neutral[0] },
        ]}
      >
        <View
          style={[
            styles.compactIcon,
            { backgroundColor: `${config.gradient[0]}20` },
          ]}
        >
          <Text style={styles.iconText}>{config.icon}</Text>
        </View>
        <View style={styles.compactInfo}>
          <Text
            style={[styles.compactName, { color: theme.custom.textPrimary }]}
            numberOfLines={1}
          >
            {name}
          </Text>
          <Text
            style={[styles.compactType, { color: theme.custom.textTertiary }]}
          >
            {config.label}
          </Text>
        </View>
        <Text
          style={[
            styles.compactBalance,
            {
              color:
                isNegative || balance < 0
                  ? colors.expense
                  : theme.custom.textPrimary,
            },
          ]}
        >
          ₹{formatCurrency(Math.abs(balance), { decimals: 0 })}
        </Text>
      </TouchableOpacity>
    );
  }

  return (
    <TouchableOpacity onPress={onPress} activeOpacity={0.9}>
      <LinearGradient
        colors={config.gradient}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.container}
      >
        {/* Decorative elements */}
        <View style={styles.decorCircle1} />
        <View style={styles.decorCircle2} />

        {/* Header */}
        <View style={styles.header}>
          <View style={styles.iconContainer}>
            <Text style={styles.iconText}>{config.icon}</Text>
          </View>
          <Text style={styles.typeLabel}>{config.label}</Text>
        </View>

        {/* Name */}
        <Text style={styles.name} numberOfLines={1}>
          {name}
        </Text>

        {institution && <Text style={styles.institution}>{institution}</Text>}

        {/* Balance */}
        <View style={styles.balanceContainer}>
          <Text style={styles.balanceLabel}>Balance</Text>
          <Text style={styles.balance}>
            {balance < 0 ? '-' : ''}₹
            {formatCurrency(Math.abs(balance), { decimals: 2 })}
          </Text>
        </View>

        {/* Account number (masked) */}
        {accountNumber && (
          <Text style={styles.accountNumber}>
            •••• {accountNumber.slice(-4)}
          </Text>
        )}
      </LinearGradient>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    width: 280,
    padding: 20,
    borderRadius: borderRadius['2xl'],
    marginRight: 12,
    overflow: 'hidden',
    ...shadows.lg,
  },
  decorCircle1: {
    position: 'absolute',
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    top: -40,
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
    marginBottom: 16,
  },
  iconContainer: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 10,
  },
  iconText: {
    fontSize: 18,
  },
  typeLabel: {
    color: 'rgba(255, 255, 255, 0.9)',
    fontSize: typography.fontSize.sm,
    fontWeight: '500',
  },
  name: {
    color: colors.neutral[0],
    fontSize: typography.fontSize.xl,
    fontWeight: '700',
    marginBottom: 4,
  },
  institution: {
    color: 'rgba(255, 255, 255, 0.7)',
    fontSize: typography.fontSize.sm,
    marginBottom: 16,
  },
  balanceContainer: {
    marginTop: 8,
  },
  balanceLabel: {
    color: 'rgba(255, 255, 255, 0.8)',
    fontSize: typography.fontSize.sm,
    fontWeight: '500',
  },
  balance: {
    color: colors.neutral[0],
    fontSize: typography.fontSize['2xl'],
    fontWeight: '700',
    marginTop: 2,
  },
  accountNumber: {
    color: 'rgba(255, 255, 255, 0.6)',
    fontSize: typography.fontSize.sm,
    marginTop: 12,
    letterSpacing: 2,
  },
  // Compact styles
  compactContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    borderRadius: borderRadius.xl,
    marginVertical: 4,
    ...shadows.sm,
  },
  compactIcon: {
    width: 44,
    height: 44,
    borderRadius: borderRadius.lg,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  compactInfo: {
    flex: 1,
  },
  compactName: {
    fontSize: typography.fontSize.base,
    fontWeight: '600',
    marginBottom: 2,
  },
  compactType: {
    fontSize: typography.fontSize.sm,
  },
  compactBalance: {
    fontSize: typography.fontSize.md,
    fontWeight: '700',
  },
});
