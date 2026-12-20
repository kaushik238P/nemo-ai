import React, { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Svg, {
  Circle,
  Defs,
  G,
  LinearGradient as SvgGradient,
  Rect,
  Stop,
} from 'react-native-svg';
import { AppText, Badge } from '@/components/ui';
import { MonthlyTrendPoint } from '@/features/finance';
import { useTheme } from '@/theme';
import { formatINR } from '@/utils';

/* -------------------------------------------------------------------------- */
/* Progress Bar                                                               */
/* -------------------------------------------------------------------------- */

export interface ProgressBarProps {
  value: number; // 0 to 1 (can exceed 1 to trigger over-budget styling)
  color?: string;
  trackColor?: string;
  height?: number;
}

export function ProgressBar({
  value,
  color,
  trackColor,
  height = 8,
}: ProgressBarProps) {
  const { colors, radii } = useTheme();
  const clamped = Math.max(0, Math.min(1, value));
  const resolvedColor =
    color ??
    (value > 1
      ? colors.danger
      : value > 0.85
        ? colors.warning
        : colors.primary);

  return (
    <View
      style={[
        styles.progressTrack,
        {
          height,
          borderRadius: radii.pill,
          backgroundColor: trackColor ?? colors.surfaceMuted,
        },
      ]}
    >
      <View
        style={{
          height: '100%',
          width: `${Math.round(clamped * 100)}%`,
          borderRadius: radii.pill,
          backgroundColor: resolvedColor,
        }}
      />
    </View>
  );
}

/* -------------------------------------------------------------------------- */
/* Financial Health Score Gauge (Circular Ring)                               */
/* -------------------------------------------------------------------------- */

export interface HealthScoreGaugeProps {
  score: number; // 0 - 100
  size?: number;
}

export function HealthScoreGauge({ score, size = 104 }: HealthScoreGaugeProps) {
  const { colors } = useTheme();
  const clamped = Math.max(0, Math.min(100, score));
  const strokeWidth = 10;
  const r = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * r;
  const arcFraction = 0.75; // 270 deg open bottom gauge
  const dashLength = circumference * arcFraction;
  const dashOffset = dashLength * (1 - clamped / 100);

  const tone =
    clamped >= 78 ? colors.mint : clamped >= 55 ? colors.warning : colors.danger;

  return (
    <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
      <Svg width={size} height={size}>
        <G transform={`rotate(135 ${size / 2} ${size / 2})`}>
          <Circle
            cx={size / 2}
            cy={size / 2}
            r={r}
            stroke="rgba(255,255,255,0.14)"
            strokeWidth={strokeWidth}
            strokeDasharray={`${dashLength} ${circumference}`}
            strokeLinecap="round"
            fill="none"
          />
          <Circle
            cx={size / 2}
            cy={size / 2}
            r={r}
            stroke={tone}
            strokeWidth={strokeWidth}
            strokeDasharray={`${dashLength} ${circumference}`}
            strokeDashoffset={dashOffset}
            strokeLinecap="round"
            fill="none"
          />
        </G>
      </Svg>
      <View style={styles.gaugeCenter}>
        <AppText variant="amountLarge" color="textInverse" style={{ fontSize: 26, lineHeight: 30 }}>
          {clamped}
        </AppText>
        <AppText variant="caption" color="textInverseMuted" style={{ fontSize: 10 }}>
          / 100
        </AppText>
      </View>
    </View>
  );
}

/* -------------------------------------------------------------------------- */
/* Monthly Spending vs Income Bar Chart (Interactive)                         */
/* -------------------------------------------------------------------------- */

export interface MonthlySpendingChartProps {
  data: MonthlyTrendPoint[];
}

export function MonthlySpendingChart({ data }: MonthlySpendingChartProps) {
  const { colors, spacing, radii } = useTheme();
  const [selectedIndex, setSelectedIndex] = useState(data.length - 1);

  const maxValue = Math.max(
    ...data.flatMap((d) => [d.income, d.expenses]),
    1000
  );
  const chartHeight = 148;
  const barWidth = 11;
  const active = data[selectedIndex] ?? data[data.length - 1];

  return (
    <View>
      {/* Selected month summary */}
      <View style={styles.chartHeader}>
        <View>
          <AppText variant="captionMedium" color="textMuted">
            {active.month} 2026 Overview
          </AppText>
          <View style={styles.inlineValues}>
            <View style={styles.legendItem}>
              <View style={[styles.legendDot, { backgroundColor: colors.primary }]} />
              <AppText variant="bodySemiBold" color="textPrimary">
                {formatINR(active.income)}
              </AppText>
            </View>
            <View style={styles.legendItem}>
              <View style={[styles.legendDot, { backgroundColor: colors.lavender }]} />
              <AppText variant="bodySemiBold" color="textPrimary">
                {formatINR(active.expenses)}
              </AppText>
            </View>
          </View>
        </View>
        <Badge
          label={active.tag === 'sample' ? 'Sample' : 'Estimated'}
          variant={active.tag === 'sample' ? 'teal' : 'neutral'}
        />
      </View>

      {/* Bars */}
      <View style={[styles.barsRow, { marginTop: spacing.base }]}>
        {data.map((point, idx) => {
          const isSelected = idx === selectedIndex;
          const incH = Math.max(8, Math.round((point.income / maxValue) * (chartHeight - 28)));
          const expH = Math.max(8, Math.round((point.expenses / maxValue) * (chartHeight - 28)));

          return (
            <Pressable
              key={point.month}
              onPress={() => setSelectedIndex(idx)}
              style={[
                styles.barColumn,
                isSelected && {
                  backgroundColor: colors.primarySoft,
                  borderRadius: radii.md,
                },
              ]}
              accessibilityRole="button"
              accessibilityLabel={`${point.month}: Income ${formatINR(point.income)}, Expenses ${formatINR(point.expenses)}`}
            >
              <Svg width={barWidth * 2 + 6} height={chartHeight - 22}>
                <Defs>
                  <SvgGradient id={`inc-${idx}`} x1="0" y1="0" x2="0" y2="1">
                    <Stop offset="0" stopColor={isSelected ? colors.primary : '#94DDD3'} />
                    <Stop offset="1" stopColor={isSelected ? colors.primaryPressed : '#C5EEE9'} />
                  </SvgGradient>
                  <SvgGradient id={`exp-${idx}`} x1="0" y1="0" x2="0" y2="1">
                    <Stop offset="0" stopColor={isSelected ? colors.lavender : '#C4BCF9'} />
                    <Stop offset="1" stopColor={isSelected ? '#5E4FD4' : '#E2DDFC'} />
                  </SvgGradient>
                </Defs>
                <Rect
                  x={1}
                  y={chartHeight - 22 - incH}
                  width={barWidth}
                  height={incH}
                  rx={5}
                  fill={`url(#inc-${idx})`}
                />
                <Rect
                  x={barWidth + 5}
                  y={chartHeight - 22 - expH}
                  width={barWidth}
                  height={expH}
                  rx={5}
                  fill={`url(#exp-${idx})`}
                />
              </Svg>
              <AppText
                variant="captionMedium"
                color={isSelected ? 'primaryPressed' : 'textMuted'}
                style={{ marginTop: 4 }}
              >
                {point.month}
              </AppText>
            </Pressable>
          );
        })}
      </View>

      {/* Legend */}
      <View style={[styles.legendRow, { marginTop: spacing.md }]}>
        <View style={styles.legendItem}>
          <View style={[styles.legendDot, { backgroundColor: colors.primary }]} />
          <AppText variant="caption" color="textSecondary">
            Income
          </AppText>
        </View>
        <View style={styles.legendItem}>
          <View style={[styles.legendDot, { backgroundColor: colors.lavender }]} />
          <AppText variant="caption" color="textSecondary">
            Expenses
          </AppText>
        </View>
        <View style={styles.legendItem}>
          <View style={[styles.legendDot, { backgroundColor: colors.mint }]} />
          <AppText variant="caption" color="textSecondary">
            Saved: {formatINR(active.savings)}
          </AppText>
        </View>
      </View>
    </View>
  );
}

/* -------------------------------------------------------------------------- */
/* Category Breakdown Donut Chart                                             */
/* -------------------------------------------------------------------------- */

export interface CategorySlice {
  label: string;
  value: number;
  color: string;
}

export interface CategoryDonutChartProps {
  slices: CategorySlice[];
  total: number;
  size?: number;
}

export function CategoryDonutChart({
  slices,
  total,
  size = 148,
}: CategoryDonutChartProps) {
  const { colors, spacing } = useTheme();
  const strokeWidth = 20;
  const r = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * r;
  const validSlices = slices.filter((s) => s.value > 0);
  const gapPx = validSlices.length > 1 ? 4 : 0;

  let accumulated = 0;

  return (
    <View style={[styles.donutWrap, { gap: spacing.lg }]}>
      <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
        <Svg width={size} height={size}>
          <Circle
            cx={size / 2}
            cy={size / 2}
            r={r}
            stroke={colors.surfaceMuted}
            strokeWidth={strokeWidth}
            fill="none"
          />
          <G transform={`rotate(-90 ${size / 2} ${size / 2})`}>
            {validSlices.map((slice) => {
              const frac = total > 0 ? slice.value / total : 0;
              const segLen = Math.max(2, frac * circumference - gapPx);
              const offset = -accumulated;
              accumulated += frac * circumference;
              return (
                <Circle
                  key={slice.label}
                  cx={size / 2}
                  cy={size / 2}
                  r={r}
                  stroke={slice.color}
                  strokeWidth={strokeWidth}
                  strokeDasharray={`${segLen} ${circumference}`}
                  strokeDashoffset={offset}
                  strokeLinecap="butt"
                  fill="none"
                />
              );
            })}
          </G>
        </Svg>
        <View style={styles.gaugeCenter}>
          <AppText variant="caption" color="textMuted">
            Spent
          </AppText>
          <AppText variant="amountMedium" color="navy" style={{ fontSize: 17 }}>
            {formatINR(total)}
          </AppText>
        </View>
      </View>

      <View style={{ flex: 1, gap: spacing.sm }}>
        {validSlices.slice(0, 5).map((slice) => {
          const pct = total > 0 ? Math.round((slice.value / total) * 100) : 0;
          return (
            <View key={slice.label} style={styles.sliceRow}>
              <View style={styles.sliceLabelGroup}>
                <View style={[styles.legendDot, { backgroundColor: slice.color }]} />
                <AppText variant="captionMedium" color="textPrimary" numberOfLines={1}>
                  {slice.label}
                </AppText>
              </View>
              <AppText variant="captionMedium" color="textSecondary">
                {pct}%
              </AppText>
            </View>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  progressTrack: {
    width: '100%',
    overflow: 'hidden',
  },
  gaugeCenter: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
  },
  chartHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 8,
  },
  inlineValues: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    marginTop: 4,
  },
  barsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
  },
  barColumn: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 8,
  },
  legendRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 14,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  legendDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  donutWrap: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  sliceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 6,
  },
  sliceLabelGroup: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
});
