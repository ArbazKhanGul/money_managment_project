// Spending Chart Component - Beautiful category breakdown
import React from 'react';
import { View, Text, StyleSheet, Dimensions } from 'react-native';
import { colors, borderRadius, typography } from '@core/theme/colors';
import { useTheme } from '@core/theme/ThemeProvider';
import { formatCurrency } from '@core/utils/currencyUtils';

interface CategoryData {
  name: string;
  amount: number;
  percentage: number;
  color: string;
  icon?: string;
}

interface SpendingChartProps {
  data: CategoryData[];
  total: number;
  title?: string;
}

const { width } = Dimensions.get('window');

export const SpendingChart: React.FC<SpendingChartProps> = ({
  data,
  total,
  title = 'Spending by Category',
}) => {
  const { theme, isDark } = useTheme();

  // Calculate ring segments
  const createRingPath = (startAngle: number, endAngle: number) => {
    const radius = 60;
    const cx = 70;
    const cy = 70;

    const startRad = (startAngle - 90) * (Math.PI / 180);
    const endRad = (endAngle - 90) * (Math.PI / 180);

    const x1 = cx + radius * Math.cos(startRad);
    const y1 = cy + radius * Math.sin(startRad);
    const x2 = cx + radius * Math.cos(endRad);
    const y2 = cy + radius * Math.sin(endRad);

    const largeArc = endAngle - startAngle > 180 ? 1 : 0;

    return `M ${x1} ${y1} A ${radius} ${radius} 0 ${largeArc} 1 ${x2} ${y2}`;
  };

  // Horizontal bar chart (simpler and works without SVG)
  return (
    <View
      style={[
        styles.container,
        { backgroundColor: isDark ? colors.neutral[800] : colors.neutral[0] },
      ]}
    >
      <Text style={[styles.title, { color: theme.custom.textPrimary }]}>
        {title}
      </Text>

      {/* Progress bars */}
      <View style={styles.barsContainer}>
        {data.slice(0, 5).map((item, index) => (
          <View key={index} style={styles.barItem}>
            <View style={styles.barHeader}>
              <View style={styles.barLabel}>
                <Text style={styles.barIcon}>{item.icon || '📊'}</Text>
                <Text
                  style={[styles.barName, { color: theme.custom.textPrimary }]}
                >
                  {item.name}
                </Text>
              </View>
              <Text
                style={[
                  styles.barAmount,
                  { color: theme.custom.textSecondary },
                ]}
              >
                ₹{formatCurrency(item.amount, { decimals: 0 })}
              </Text>
            </View>
            <View
              style={[
                styles.barTrack,
                {
                  backgroundColor: isDark
                    ? colors.neutral[700]
                    : colors.neutral[100],
                },
              ]}
            >
              <View
                style={[
                  styles.barFill,
                  {
                    width: `${Math.min(item.percentage, 100)}%`,
                    backgroundColor: item.color,
                  },
                ]}
              />
            </View>
            <Text style={[styles.barPercentage, { color: item.color }]}>
              {item.percentage.toFixed(1)}%
            </Text>
          </View>
        ))}
      </View>

      {/* Total */}
      <View
        style={[
          styles.totalRow,
          {
            borderTopColor: isDark ? colors.neutral[700] : colors.neutral[200],
          },
        ]}
      >
        <Text
          style={[styles.totalLabel, { color: theme.custom.textSecondary }]}
        >
          Total Spending
        </Text>
        <Text style={[styles.totalAmount, { color: theme.custom.textPrimary }]}>
          ₹{formatCurrency(total, { decimals: 0 })}
        </Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginHorizontal: 16,
    marginVertical: 8,
    padding: 16,
    borderRadius: borderRadius.xl,
  },
  title: {
    fontSize: typography.fontSize.md,
    fontWeight: '600',
    marginBottom: 16,
  },
  barsContainer: {
    gap: 12,
  },
  barItem: {
    marginBottom: 4,
  },
  barHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  barLabel: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  barIcon: {
    fontSize: 18,
  },
  barName: {
    fontSize: typography.fontSize.sm,
    fontWeight: '500',
  },
  barAmount: {
    fontSize: typography.fontSize.sm,
    fontWeight: '600',
  },
  barTrack: {
    height: 8,
    borderRadius: 4,
    overflow: 'hidden',
  },
  barFill: {
    height: '100%',
    borderRadius: 4,
  },
  barPercentage: {
    fontSize: typography.fontSize.xs,
    fontWeight: '600',
    marginTop: 4,
    textAlign: 'right',
  },
  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 16,
    paddingTop: 12,
    borderTopWidth: 1,
  },
  totalLabel: {
    fontSize: typography.fontSize.sm,
    fontWeight: '500',
  },
  totalAmount: {
    fontSize: typography.fontSize.lg,
    fontWeight: '700',
  },
});
