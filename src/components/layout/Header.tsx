import React from 'react';
import { StyleSheet, View, ViewStyle } from 'react-native';
import { router } from 'expo-router';
import { useTheme } from '@/theme';
import { AppText, IconButton } from '@/components/ui';

export interface HeaderProps {
  title: string;
  subtitle?: string;
  showBack?: boolean;
  onBack?: () => void;
  left?: React.ReactNode;
  right?: React.ReactNode;
  style?: ViewStyle;
}

export function Header({
  title,
  subtitle,
  showBack = false,
  onBack,
  left,
  right,
  style,
}: HeaderProps) {
  const { spacing } = useTheme();

  return (
    <View
      style={[
        styles.container,
        { marginBottom: spacing.lg, gap: spacing.md },
        style,
      ]}
    >
      <View style={[styles.leftGroup, { gap: spacing.md }]}>
        {showBack ? (
          <IconButton
            icon="chevron-back"
            accessibilityLabel="Go back"
            variant="surface"
            size="md"
            onPress={() => (onBack ? onBack() : router.back())}
          />
        ) : (
          left
        )}
        <View style={styles.titleBlock}>
          {subtitle ? (
            <AppText variant="captionMedium" color="textMuted" numberOfLines={1}>
              {subtitle}
            </AppText>
          ) : null}
          <AppText variant="h2" color="textPrimary" numberOfLines={1}>
            {title}
          </AppText>
        </View>
      </View>

      {right ? <View style={styles.rightGroup}>{right}</View> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    minHeight: 48,
  },
  leftGroup: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
  },
  titleBlock: {
    flex: 1,
  },
  rightGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
});
