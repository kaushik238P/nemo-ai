import { Platform, ViewStyle } from 'react-native';

/**
 * Nemo AI — Subtle Cross-Platform Shadows
 * Warm deep-navy tinted shadows for soft fintech depth.
 */

export const shadows: Record<'none' | 'xs' | 'sm' | 'md' | 'lg' | 'glowTeal', ViewStyle> = {
  none: {
    shadowColor: 'transparent',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0,
    shadowRadius: 0,
    elevation: 0,
  },
  xs: Platform.select({
    ios: {
      shadowColor: '#0F1F3D',
      shadowOffset: { width: 0, height: 1 },
      shadowOpacity: 0.04,
      shadowRadius: 3,
    },
    android: {
      elevation: 1,
    },
    default: {
      shadowColor: '#0F1F3D',
      shadowOffset: { width: 0, height: 1 },
      shadowOpacity: 0.05,
      shadowRadius: 3,
    },
  }) as ViewStyle,
  sm: Platform.select({
    ios: {
      shadowColor: '#0F1F3D',
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.06,
      shadowRadius: 10,
    },
    android: {
      elevation: 2,
    },
    default: {
      shadowColor: '#0F1F3D',
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.06,
      shadowRadius: 12,
    },
  }) as ViewStyle,
  md: Platform.select({
    ios: {
      shadowColor: '#0F1F3D',
      shadowOffset: { width: 0, height: 8 },
      shadowOpacity: 0.08,
      shadowRadius: 20,
    },
    android: {
      elevation: 4,
    },
    default: {
      shadowColor: '#0F1F3D',
      shadowOffset: { width: 0, height: 8 },
      shadowOpacity: 0.08,
      shadowRadius: 20,
    },
  }) as ViewStyle,
  lg: Platform.select({
    ios: {
      shadowColor: '#0F1F3D',
      shadowOffset: { width: 0, height: 14 },
      shadowOpacity: 0.12,
      shadowRadius: 28,
    },
    android: {
      elevation: 8,
    },
    default: {
      shadowColor: '#0F1F3D',
      shadowOffset: { width: 0, height: 14 },
      shadowOpacity: 0.12,
      shadowRadius: 28,
    },
  }) as ViewStyle,
  glowTeal: Platform.select({
    ios: {
      shadowColor: '#0D9488',
      shadowOffset: { width: 0, height: 8 },
      shadowOpacity: 0.28,
      shadowRadius: 16,
    },
    android: {
      elevation: 6,
    },
    default: {
      shadowColor: '#0D9488',
      shadowOffset: { width: 0, height: 8 },
      shadowOpacity: 0.28,
      shadowRadius: 16,
    },
  }) as ViewStyle,
};

export type Shadows = typeof shadows;
