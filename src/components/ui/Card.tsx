import React from 'react';
import {
  Pressable,
  PressableProps,
  StyleProp,
  StyleSheet,
  View,
  ViewStyle,
} from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';
import { useTheme } from '@/theme';
import { triggerLightHaptic } from '@/utils';

export type CardVariant =
  | 'elevated'
  | 'soft'
  | 'outlined'
  | 'navy'
  | 'teal'
  | 'lavender';

export type CardPadding = 'none' | 'sm' | 'md' | 'lg';

export interface CardProps {
  children: React.ReactNode;
  variant?: CardVariant;
  padding?: CardPadding;
  style?: StyleProp<ViewStyle>;
  onPress?: PressableProps['onPress'];
  accessibilityLabel?: string;
}

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

export function Card({
  children,
  variant = 'elevated',
  padding = 'md',
  style,
  onPress,
  accessibilityLabel,
}: CardProps) {
  const { colors, components, shadows } = useTheme();
  const scale = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const variantStyles: Record<CardVariant, ViewStyle> = {
    elevated: {
      backgroundColor: colors.surface,
      borderColor: colors.borderSubtle,
      borderWidth: components.card.borderWidth,
      ...shadows.sm,
    },
    soft: {
      backgroundColor: colors.surfaceMuted,
      borderColor: 'transparent',
      borderWidth: 0,
    },
    outlined: {
      backgroundColor: colors.surface,
      borderColor: colors.border,
      borderWidth: components.card.borderWidth,
    },
    navy: {
      backgroundColor: colors.surfaceNavy,
      borderColor: 'transparent',
      borderWidth: 0,
      ...shadows.md,
    },
    teal: {
      backgroundColor: colors.surfaceTeal,
      borderColor: colors.primaryMuted,
      borderWidth: components.card.borderWidth,
    },
    lavender: {
      backgroundColor: colors.surfaceLavender,
      borderColor: colors.lavenderMuted,
      borderWidth: components.card.borderWidth,
    },
  };

  const baseStyle: ViewStyle = {
    borderRadius: components.card.radius,
    padding: components.card.padding[padding],
    ...variantStyles[variant],
  };

  if (onPress) {
    return (
      <AnimatedPressable
        accessibilityRole="button"
        accessibilityLabel={accessibilityLabel}
        onPressIn={() => {
          scale.value = withSpring(0.985, { damping: 20, stiffness: 320 });
        }}
        onPressOut={() => {
          scale.value = withSpring(1, { damping: 18, stiffness: 280 });
        }}
        onPress={(event) => {
          triggerLightHaptic();
          onPress(event);
        }}
        style={[styles.base, baseStyle, animatedStyle, style]}
      >
        {children}
      </AnimatedPressable>
    );
  }

  return <View style={[styles.base, baseStyle, style]}>{children}</View>;
}

const styles = StyleSheet.create({
  base: {
    overflow: 'hidden',
  },
});
