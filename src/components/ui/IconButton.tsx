import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { Pressable, PressableProps, StyleSheet, ViewStyle } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';
import { useTheme } from '@/theme';
import { triggerLightHaptic } from '@/utils';

export type IconButtonVariant = 'surface' | 'soft' | 'teal' | 'lavender' | 'ghost';
export type IconButtonSize = 'sm' | 'md' | 'lg';

export interface IconButtonProps extends Omit<PressableProps, 'style'> {
  icon: keyof typeof Ionicons.glyphMap;
  variant?: IconButtonVariant;
  size?: IconButtonSize;
  iconColor?: string;
  accessibilityLabel: string;
  style?: ViewStyle;
}

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

export function IconButton({
  icon,
  variant = 'surface',
  size = 'md',
  iconColor,
  accessibilityLabel,
  onPress,
  style,
  ...rest
}: IconButtonProps) {
  const { colors, components, shadows } = useTheme();
  const scale = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const dim = components.iconButton.size[size];
  const iconSize = size === 'sm' ? 18 : size === 'lg' ? 24 : 21;

  const variantMap: Record<
    IconButtonVariant,
    { bg: string; fg: string; border?: string; shadow?: ViewStyle }
  > = {
    surface: {
      bg: colors.surface,
      fg: colors.textPrimary,
      border: colors.borderSubtle,
      shadow: shadows.xs,
    },
    soft: {
      bg: colors.surfaceMuted,
      fg: colors.textPrimary,
    },
    teal: {
      bg: colors.primarySoft,
      fg: colors.primary,
    },
    lavender: {
      bg: colors.lavenderSoft,
      fg: colors.lavender,
    },
    ghost: {
      bg: colors.transparent,
      fg: colors.textPrimary,
    },
  };

  const current = variantMap[variant];

  return (
    <AnimatedPressable
      {...rest}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      onPressIn={() => {
        scale.value = withSpring(0.92, { damping: 18, stiffness: 320 });
      }}
      onPressOut={() => {
        scale.value = withSpring(1, { damping: 16, stiffness: 280 });
      }}
      onPress={(event) => {
        triggerLightHaptic();
        onPress?.(event);
      }}
      style={[
        styles.base,
        {
          width: dim,
          height: dim,
          borderRadius: components.iconButton.radius,
          backgroundColor: current.bg,
          borderColor: current.border ?? 'transparent',
          borderWidth: current.border ? 1 : 0,
        },
        current.shadow,
        animatedStyle,
        style,
      ]}
    >
      <Ionicons name={icon} size={iconSize} color={iconColor ?? current.fg} />
    </AnimatedPressable>
  );
}

const styles = StyleSheet.create({
  base: {
    alignItems: 'center',
    justifyContent: 'center',
  },
});
