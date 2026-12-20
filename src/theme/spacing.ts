/**
 * Nemo AI — Spacing, Radii & Layout Metrics
 * Base 4pt grid for crisp alignment across Android & iOS screens.
 */

export const spacing = {
  xxs: 2,
  xs: 4,
  sm: 8,
  md: 12,
  base: 16,
  lg: 20,
  xl: 24,
  xxl: 32,
  xxxl: 40,
  huge: 48,
  massive: 64,
} as const;

export const radii = {
  xs: 6,
  sm: 10,
  md: 14,
  lg: 18,
  xl: 22,
  xxl: 28,
  pill: 999,
} as const;

export const layout = {
  screenPaddingX: spacing.lg,
  screenPaddingTop: spacing.md,
  cardGap: spacing.md,
  sectionGap: spacing.xl,
  minTouchTarget: 44,
  tabBarHeight: 68,
  tabBarBottomOffset: 12,
  maxContentWidth: 520,
} as const;

export type Spacing = typeof spacing;
export type Radii = typeof radii;
export type Layout = typeof layout;
