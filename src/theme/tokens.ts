import { colors } from './colors';
import { radii, spacing } from './spacing';

/**
 * Nemo AI — Component-Level Design Tokens
 * Centralizes heights, paddings, and radii for core primitives.
 */

export const componentTokens = {
  button: {
    height: {
      sm: 38,
      md: 48,
      lg: 54,
    },
    paddingX: {
      sm: spacing.md,
      md: spacing.lg,
      lg: spacing.xl,
    },
    radius: radii.lg,
  },
  card: {
    padding: {
      none: 0,
      sm: spacing.md,
      md: spacing.lg,
      lg: spacing.xl,
    },
    radius: radii.xl,
    borderWidth: 1,
  },
  input: {
    height: 52,
    paddingX: spacing.base,
    radius: radii.md,
    borderWidth: 1.5,
  },
  badge: {
    paddingX: 10,
    paddingY: 4,
    radius: radii.pill,
  },
  iconButton: {
    size: {
      sm: 36,
      md: 44,
      lg: 52,
    },
    radius: radii.pill,
  },
  tabBar: {
    height: 68,
    radius: radii.xxl,
    borderColor: colors.borderSubtle,
    centerButtonSize: 54,
  },
} as const;

export type ComponentTokens = typeof componentTokens;
