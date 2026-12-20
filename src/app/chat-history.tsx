import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import React, { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import {
  AppText,
  Badge,
  Button,
  Card,
  ConfirmDialog,
  Header,
  IconButton,
  Screen,
} from '@/components';
import { useAppState } from '@/features/finance';
import { useTheme } from '@/theme';
import { triggerLightHaptic } from '@/utils';

export default function ChatHistoryScreen() {
  const { colors, spacing, radii } = useTheme();
  const {
    conversations,
    activeConversationId,
    selectConversation,
    startNewConversation,
    deleteConversation,
  } = useAppState();
  const [deleteTarget, setDeleteTarget] = useState<{ id: string; title: string } | null>(null);

  return (
    <Screen scroll edges={['top', 'bottom']}>
      <View style={styles.maxCol}>
        <Header
          subtitle="Nemo AI"
          title="Conversation History"
          showBack
          right={
            <Button
              title="New"
              variant="primary"
              size="sm"
              leftIcon={<Ionicons name="add" size={16} color={colors.white} />}
              onPress={() => {
                startNewConversation();
                router.back();
              }}
            />
          }
        />

        <View style={{ gap: spacing.sm + 2 }}>
          {conversations.map((conv) => {
            const active = conv.id === activeConversationId;
            const lastMsg = conv.messages[conv.messages.length - 1];
            return (
              <Card
                key={conv.id}
                variant={active ? 'teal' : 'elevated'}
                padding="md"
                onPress={() => {
                  triggerLightHaptic();
                  selectConversation(conv.id);
                  router.back();
                }}
              >
                <View style={styles.row}>
                  <View
                    style={[
                      styles.iconWrap,
                      {
                        backgroundColor: active ? colors.primaryMuted : colors.surfaceMuted,
                        borderRadius: radii.md,
                      },
                    ]}
                  >
                    <Ionicons
                      name="chatbubble-ellipses-outline"
                      size={20}
                      color={active ? colors.primaryPressed : colors.textSecondary}
                    />
                  </View>
                  <View style={{ flex: 1 }}>
                    <View style={styles.titleRow}>
                      <AppText variant="bodySemiBold" color="navy" numberOfLines={1} style={{ flex: 1 }}>
                        {conv.title}
                      </AppText>
                      {active ? <Badge label="Active" variant="mint" /> : null}
                      <IconButton
                        icon="trash-outline"
                        variant="ghost"
                        size="sm"
                        iconColor={colors.textMuted}
                        accessibilityLabel={`Delete ${conv.title}`}
                        onPress={() => setDeleteTarget({ id: conv.id, title: conv.title })}
                      />
                    </View>
                    <AppText
                      variant="caption"
                      color="textSecondary"
                      numberOfLines={2}
                      style={{ marginTop: 2 }}
                    >
                      {lastMsg?.text}
                    </AppText>
                    <AppText variant="caption" color="textMuted" style={{ marginTop: 6 }}>
                      {conv.updatedAt} • {conv.messages.length} messages
                    </AppText>
                  </View>
                </View>
              </Card>
            );
          })}
        </View>
      </View>

      <ConfirmDialog
        visible={Boolean(deleteTarget)}
        title="Delete conversation?"
        message={`This removes "${deleteTarget?.title ?? 'this conversation'}" from your local chat history.`}
        confirmLabel="Delete"
        destructive
        icon="trash-outline"
        onConfirm={() => {
          if (deleteTarget) deleteConversation(deleteTarget.id);
          setDeleteTarget(null);
        }}
        onCancel={() => setDeleteTarget(null)}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  maxCol: {
    width: '100%',
    maxWidth: 520,
    alignSelf: 'center',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
  },
  iconWrap: {
    width: 42,
    height: 42,
    alignItems: 'center',
    justifyContent: 'center',
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
});
