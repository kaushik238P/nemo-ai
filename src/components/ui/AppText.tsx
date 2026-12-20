import React from 'react';
import { Text, TextProps, TextStyle } from 'react-native';
import { Colors, TypographyVariant, useTheme } from '@/theme';

export interface AppTextProps extends TextProps {
  variant?: TypographyVariant;
  color?: keyof Colors | (string & {});
  align?: TextStyle['textAlign'];
}

export function AppText({
  variant = 'body',
  color = 'textPrimary',
  align,
  style,
  children,
  ...rest
}: AppTextProps) {
  const { typography, colors } = useTheme();
  const resolvedColor =
    color in colors ? colors[color as keyof Colors] : color;

  return (
    <Text
      style={[
        typography[variant],
        { color: resolvedColor },
        align ? { textAlign: align } : null,
        style,
      ]}
      {...rest}
    >
      {children}
    </Text>
  );
}
