import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { Modal, Pressable, StyleSheet, View } from 'react-native';
import { useTheme } from '@/theme';
import { AppText } from './AppText';
import { Button } from './Button';

export interface ConfirmDialogProps {
  visible: boolean;
  title: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  destructive?: boolean;
  icon?: keyof typeof Ionicons.glyphMap;
  onConfirm: () => void;
  onCancel: () => void;
}

/**
 * Cross-platform themed confirmation modal (works consistently on Android, iOS, and Web).
 */
export function ConfirmDialog({
  visible,
  title,
  message,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  destructive = false,
  icon = destructive ? 'warning-outline' : 'help-circle-outline',
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  const { colors, radii, shadows, spacing } = useTheme();

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onCancel}
    >
      <Pressable style={styles.backdrop} onPress={onCancel}>
        <Pressable
          style={[
            styles.dialog,
            {
              backgroundColor: colors.surface,
              borderRadius: radii.xxl,
              padding: spacing.xl,
            },
            shadows.lg,
          ]}
          onPress={(e) => e.stopPropagation()}
        >
          <View
            style={[
              styles.iconCircle,
              {
                backgroundColor: destructive ? colors.dangerBg : colors.primarySoft,
              },
            ]}
          >
            <Ionicons
              name={icon}
              size={26}
              color={destructive ? colors.danger : colors.primary}
            />
          </View>

          <AppText variant="h3" color="navy" align="center" style={{ marginTop: spacing.md }}>
            {title}
          </AppText>
          <AppText
            variant="body"
            color="textSecondary"
            align="center"
            style={{ marginTop: spacing.xs, marginBottom: spacing.xl }}
          >
            {message}
          </AppText>

          <View style={styles.actions}>
            <Button
              title={cancelLabel}
              variant="outline"
              size="md"
              onPress={onCancel}
              style={{ flex: 1 }}
            />
            <Button
              title={confirmLabel}
              variant={destructive ? 'danger' : 'primary'}
              size="md"
              onPress={onConfirm}
              style={{ flex: 1 }}
            />
          </View>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(10, 22, 43, 0.48)',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
  },
  dialog: {
    width: '100%',
    maxWidth: 380,
    alignItems: 'center',
  },
  iconCircle: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
  },
  actions: {
    flexDirection: 'row',
    gap: 12,
    width: '100%',
  },
});
