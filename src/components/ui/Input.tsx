import { Ionicons } from '@expo/vector-icons';
import React, { useState } from 'react';
import {
  Pressable,
  StyleSheet,
  TextInput,
  TextInputProps,
  View,
  ViewStyle,
} from 'react-native';
import Animated, {
  useAnimatedStyle,
  withTiming,
} from 'react-native-reanimated';
import { useTheme } from '@/theme';
import { AppText } from './AppText';

export interface InputProps extends TextInputProps {
  label?: string;
  helperText?: string;
  error?: string;
  prefixText?: string;
  leftIcon?: keyof typeof Ionicons.glyphMap;
  rightIcon?: keyof typeof Ionicons.glyphMap;
  onRightIconPress?: () => void;
  isPassword?: boolean;
  containerStyle?: ViewStyle;
}

export function Input({
  label,
  helperText,
  error,
  prefixText,
  leftIcon,
  rightIcon,
  onRightIconPress,
  isPassword = false,
  containerStyle,
  style,
  onFocus,
  onBlur,
  editable = true,
  ...rest
}: InputProps) {
  const { colors, components, spacing, typography } = useTheme();
  const [isFocused, setIsFocused] = useState(false);
  const [hidden, setHidden] = useState(isPassword);

  const borderColor = error
    ? colors.borderDanger
    : isFocused
      ? colors.borderFocus
      : colors.border;

  const animatedContainerStyle = useAnimatedStyle(() => ({
    borderColor: withTiming(borderColor, { duration: 160 }),
    backgroundColor: withTiming(
      !editable
        ? colors.surfaceMuted
        : isFocused
          ? colors.surface
          : colors.surface,
      { duration: 160 }
    ),
  }));

  const showPasswordToggle = isPassword;
  const resolvedRightIcon = showPasswordToggle
    ? hidden
      ? 'eye-outline'
      : 'eye-off-outline'
    : rightIcon;

  const handleRightPress = () => {
    if (showPasswordToggle) {
      setHidden((prev) => !prev);
      return;
    }
    onRightIconPress?.();
  };

  return (
    <View style={[styles.wrapper, containerStyle]}>
      {label ? (
        <AppText
          variant="label"
          color={error ? 'danger' : 'textPrimary'}
          style={{ marginBottom: spacing.xs + 2 }}
        >
          {label}
        </AppText>
      ) : null}

      <Animated.View
        style={[
          styles.field,
          {
            height: components.input.height,
            borderRadius: components.input.radius,
            borderWidth: components.input.borderWidth,
            paddingHorizontal: components.input.paddingX,
            gap: spacing.sm,
          },
          animatedContainerStyle,
        ]}
      >
        {leftIcon ? (
          <Ionicons
            name={leftIcon}
            size={19}
            color={
              error
                ? colors.danger
                : isFocused
                  ? colors.primary
                  : colors.textMuted
            }
          />
        ) : null}

        {prefixText ? (
          <AppText variant="bodySemiBold" color="textSecondary">
            {prefixText}
          </AppText>
        ) : null}

        <TextInput
          {...rest}
          editable={editable}
          secureTextEntry={showPasswordToggle ? hidden : rest.secureTextEntry}
          placeholderTextColor={colors.textMuted}
          onFocus={(event) => {
            setIsFocused(true);
            onFocus?.(event);
          }}
          onBlur={(event) => {
            setIsFocused(false);
            onBlur?.(event);
          }}
          style={[
            styles.input,
            typography.bodyMedium,
            { color: colors.textPrimary },
            style,
          ]}
        />

        {resolvedRightIcon ? (
          <Pressable
            onPress={handleRightPress}
            hitSlop={10}
            accessibilityRole="button"
            accessibilityLabel={
              showPasswordToggle
                ? hidden
                  ? 'Show password'
                  : 'Hide password'
                : 'Input action'
            }
          >
            <Ionicons
              name={resolvedRightIcon}
              size={20}
              color={colors.textMuted}
            />
          </Pressable>
        ) : null}
      </Animated.View>

      {error ? (
        <View style={[styles.messageRow, { marginTop: spacing.xs }]}>
          <Ionicons name="alert-circle" size={13} color={colors.danger} />
          <AppText variant="captionMedium" color="danger">
            {error}
          </AppText>
        </View>
      ) : helperText ? (
        <AppText
          variant="caption"
          color="textMuted"
          style={{ marginTop: spacing.xs }}
        >
          {helperText}
        </AppText>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    width: '100%',
  },
  field: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  input: {
    flex: 1,
    paddingVertical: 0,
    minHeight: 24,
  },
  messageRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
});
