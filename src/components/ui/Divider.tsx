import React from 'react';
import { StyleSheet, View, ViewStyle } from 'react-native';
import { useTheme } from '@/theme';
import { AppText } from './AppText';

export interface DividerProps {
  label?: string;
  style?: ViewStyle;
}

export function Divider({ label, style }: DividerProps) {
  const { colors, spacing } = useTheme();

  if (!label) {
    return (
      <View
        style={[
          styles.line,
          { backgroundColor: colors.borderSubtle },
          style,
        ]}
      />
    );
  }

  return (
    <View style={[styles.row, { gap: spacing.md }, style]}>
      <View style={[styles.flexLine, { backgroundColor: colors.borderSubtle }]} />
      <AppText variant="captionMedium" color="textMuted">
        {label}
      </AppText>
      <View style={[styles.flexLine, { backgroundColor: colors.borderSubtle }]} />
    </View>
  );
}

const styles = StyleSheet.create({
  line: {
    height: 1,
    width: '100%',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '100%',
  },
  flexLine: {
    flex: 1,
    height: 1,
  },
});
