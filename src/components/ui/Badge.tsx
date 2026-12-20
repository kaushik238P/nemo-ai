import React from 'react';
import { StyleSheet, View, ViewStyle } from 'react-native';
import { useTheme } from '@/theme';
import { AppText } from './AppText';

export type BadgeVariant =
  | 'teal'
  | 'mint'
  | 'lavender'
  | 'navy'
  | 'neutral'
  | 'success'
  | 'warning'
  | 'danger';

export interface BadgeProps {
  label: string;
  variant?: BadgeVariant;
  leftIcon?: React.ReactNode;
  style?: ViewStyle;
}

export function Badge({
  label,
  variant = 'neutral',
  leftIcon,
  style,
}: BadgeProps) {
  const { colors, components } = useTheme();

  const variantMap: Record<BadgeVariant, { bg: string; text: string }> = {
    teal: { bg: colors.primaryMuted, text: colors.primaryPressed },
    mint: { bg: colors.mintSoft, text: colors.success },
    lavender: { bg: colors.lavenderMuted, text: colors.lavender },
    navy: { bg: colors.navy, text: colors.textInverse },
    neutral: { bg: colors.surfaceMuted, text: colors.textSecondary },
    success: { bg: colors.successSoft, text: colors.success },
    warning: { bg: colors.warningSoft, text: colors.warning },
    danger: { bg: colors.dangerSoft, text: colors.danger },
  };

  const current = variantMap[variant];

  return (
    <View
      style={[
        styles.base,
        {
          backgroundColor: current.bg,
          paddingHorizontal: components.badge.paddingX,
          paddingVertical: components.badge.paddingY,
          borderRadius: components.badge.radius,
        },
        style,
      ]}
    >
      {leftIcon}
      <AppText variant="captionMedium" color={current.text}>
        {label}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  base: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: 5,
  },
});
