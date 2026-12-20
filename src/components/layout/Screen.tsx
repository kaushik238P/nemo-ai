import React from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  ScrollViewProps,
  StyleSheet,
  View,
  ViewStyle,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '@/theme';

export interface ScreenProps {
  children: React.ReactNode;
  scroll?: boolean;
  padded?: boolean;
  keyboardAvoiding?: boolean;
  /** Adds extra bottom padding so content clears the floating tab bar. */
  withTabBarInset?: boolean;
  backgroundColor?: string;
  contentContainerStyle?: ViewStyle;
  scrollProps?: Omit<ScrollViewProps, 'contentContainerStyle'>;
  edges?: Array<'top' | 'bottom' | 'left' | 'right'>;
}

export function Screen({
  children,
  scroll = false,
  padded = true,
  keyboardAvoiding = false,
  withTabBarInset = false,
  backgroundColor,
  contentContainerStyle,
  scrollProps,
  edges = ['top'],
}: ScreenProps) {
  const { colors, layout, spacing } = useTheme();
  const insets = useSafeAreaInsets();
  const bg = backgroundColor ?? colors.background;

  const bottomPadding = withTabBarInset
    ? layout.tabBarHeight + layout.tabBarBottomOffset + Math.max(insets.bottom, spacing.sm) + spacing.xl
    : spacing.xl;

  const horizontalPadding = padded ? layout.screenPaddingX : 0;

  const inner = scroll ? (
    <ScrollView
      showsVerticalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
      contentContainerStyle={[
        styles.scrollContent,
        {
          paddingHorizontal: horizontalPadding,
          paddingTop: layout.screenPaddingTop,
          paddingBottom: bottomPadding,
        },
        contentContainerStyle,
      ]}
      {...scrollProps}
    >
      {children}
    </ScrollView>
  ) : (
    <View
      style={[
        styles.flex,
        {
          paddingHorizontal: horizontalPadding,
          paddingTop: layout.screenPaddingTop,
          paddingBottom: withTabBarInset ? bottomPadding : 0,
        },
        contentContainerStyle,
      ]}
    >
      {children}
    </View>
  );

  const body = keyboardAvoiding ? (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      {inner}
    </KeyboardAvoidingView>
  ) : (
    inner
  );

  return (
    <SafeAreaView style={[styles.flex, { backgroundColor: bg }]} edges={edges}>
      {body}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
  },
});
