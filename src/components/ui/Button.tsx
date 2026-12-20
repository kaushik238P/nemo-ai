import React from 'react';
import {
  ActivityIndicator,
  Pressable,
  PressableProps,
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
import { AppText } from './AppText';

export type ButtonVariant =
  | 'primary'
  | 'secondary'
  | 'soft'
  | 'lavender'
  | 'outline'
  | 'ghost'
  | 'danger';

export type ButtonSize = 'sm' | 'md' | 'lg';

export interface ButtonProps extends Omit<PressableProps, 'style'> {
  title: string;
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
  fullWidth?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  haptic?: boolean;
  style?: ViewStyle;
}

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

export function Button({
  title,
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled = false,
  fullWidth = false,
  leftIcon,
  rightIcon,
  haptic = true,
  onPress,
  style,
  ...rest
}: ButtonProps) {
  const { colors, components, shadows, spacing } = useTheme();
  const scale = useSharedValue(1);
  const isDisabled = disabled || loading;

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const variantStyles: Record<
    ButtonVariant,
    { bg: string; text: string; border?: string; shadow?: ViewStyle }
  > = {
    primary: {
      bg: colors.primary,
      text: colors.textInverse,
      shadow: shadows.glowTeal,
    },
    secondary: {
      bg: colors.navy,
      text: colors.textInverse,
      shadow: shadows.sm,
    },
    soft: {
      bg: colors.primarySoft,
      text: colors.primaryPressed,
      border: colors.primaryMuted,
    },
    lavender: {
      bg: colors.lavenderSoft,
      text: colors.lavender,
      border: colors.lavenderMuted,
    },
    outline: {
      bg: colors.surface,
      text: colors.textPrimary,
      border: colors.border,
    },
    ghost: {
      bg: colors.transparent,
      text: colors.primary,
    },
    danger: {
      bg: colors.danger,
      text: colors.textInverse,
      shadow: shadows.sm,
    },
  };

  const current = variantStyles[variant];
  const height = components.button.height[size];
  const paddingX = components.button.paddingX[size];

  const handlePressIn: PressableProps['onPressIn'] = (event) => {
    if (!isDisabled) {
      scale.value = withSpring(0.97, { damping: 18, stiffness: 320 });
    }
    rest.onPressIn?.(event);
  };

  const handlePressOut: PressableProps['onPressOut'] = (event) => {
    scale.value = withSpring(1, { damping: 16, stiffness: 280 });
    rest.onPressOut?.(event);
  };

  const handlePress: PressableProps['onPress'] = (event) => {
    if (isDisabled) return;
    if (haptic) triggerLightHaptic();
    onPress?.(event);
  };

  return (
    <AnimatedPressable
      {...rest}
      disabled={isDisabled}
      accessibilityRole="button"
      accessibilityState={{ disabled: isDisabled, busy: loading }}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      onPress={handlePress}
      style={[
        styles.base,
        {
          height,
          paddingHorizontal: paddingX,
          borderRadius: components.button.radius,
          backgroundColor: current.bg,
          borderColor: current.border ?? 'transparent',
          borderWidth: current.border ? 1 : 0,
          opacity: isDisabled ? 0.55 : 1,
          alignSelf: fullWidth ? 'stretch' : 'flex-start',
        },
        !isDisabled && current.shadow,
        animatedStyle,
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator size="small" color={current.text} />
      ) : (
        <View style={[styles.content, { gap: spacing.sm }]}>
          {leftIcon}
          <AppText
            variant="button"
            color={current.text}
            numberOfLines={1}
            style={size === 'sm' ? styles.smText : undefined}
          >
            {title}
          </AppText>
          {rightIcon}
        </View>
      )}
    </AnimatedPressable>
  );
}

const styles = StyleSheet.create({
  base: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  smText: {
    fontSize: 13.5,
  },
});
