import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import React, { type ComponentRef, useEffect, useRef, useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  TextInput,
  View,
} from 'react-native';
import Animated, {
  Easing,
  FadeInDown,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { AppText, Badge, Button, IconButton } from '@/components';
import { SUGGESTED_QUESTIONS, useAppState } from '@/features/finance';
import { NemoCharacter } from '@/features/nemo';
import { useTheme } from '@/theme';
import { formatINR, triggerLightHaptic } from '@/utils';

function TypingDot({ delay }: { delay: number }) {
  const { colors } = useTheme();
  const y = useSharedValue(0);

  useEffect(() => {
    y.value = withDelay(
      delay,
      withRepeat(
        withSequence(
          withTiming(-5, { duration: 300, easing: Easing.out(Easing.quad) }),
          withTiming(0, { duration: 300, easing: Easing.in(Easing.quad) })
        ),
        -1,
        true
      )
    );
  }, [delay, y]);

  const anim = useAnimatedStyle(() => ({
    transform: [{ translateY: y.value }],
  }));

  return (
    <Animated.View
      style={[
        styles.typingDot,
        { backgroundColor: colors.primary },
        anim,
      ]}
    />
  );
}

export default function NemoChatScreen() {
  const { colors, layout, radii, shadows, spacing, typography } = useTheme();
  const insets = useSafeAreaInsets();
  const {
    conversations,
    activeConversationId,
    startNewConversation,
    sendMessage,
    confirmBudgetAction,
    cancelBudgetAction,
    isNemoTyping,
    liveGreetingMessage,
  } = useAppState();

  const [draft, setDraft] = useState('');
  const [voiceActive, setVoiceActive] = useState(false);
  const scrollRef = useRef<ComponentRef<typeof ScrollView>>(null);

  const activeConv =
    conversations.find((c) => c.id === activeConversationId) ?? conversations[0];
  const lastNemo = [...activeConv.messages].reverse().find((m) => m.role === 'nemo');
  const headerState = voiceActive
    ? 'speaking'
    : isNemoTyping
      ? 'thinking'
      : lastNemo?.nemoState ?? 'happy';

  useEffect(() => {
    const t = setTimeout(() => {
      scrollRef.current?.scrollToEnd({ animated: true });
    }, 100);
    return () => clearTimeout(t);
  }, [activeConv.messages.length, isNemoTyping]);

  const handleSend = (text?: string) => {
    const content = (text ?? draft).trim();
    if (!content) return;
    triggerLightHaptic();
    sendMessage(content);
    setDraft('');
    setVoiceActive(false);
  };

  const tabClearance =
    layout.tabBarHeight + layout.tabBarBottomOffset + Math.max(insets.bottom, spacing.sm) + 8;

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]} edges={['top']}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <View style={[styles.maxCol, { paddingBottom: tabClearance }]}>
          {/* Chat Header */}
          <View
            style={[
              styles.header,
              {
                backgroundColor: colors.surface,
                borderBottomColor: colors.borderSubtle,
              },
              shadows.xs,
            ]}
          >
            <View style={styles.headerLeft}>
              <NemoCharacter state={headerState} size={46} showBackdrop />
              <View style={{ flex: 1 }}>
                <AppText variant="title" color="navy" numberOfLines={1}>
                  Nemo AI
                </AppText>
                <View style={styles.statusLine}>
                  <View
                    style={[
                      styles.onlineDot,
                      {
                        backgroundColor: voiceActive
                          ? colors.lavender
                          : isNemoTyping
                            ? colors.warning
                            : colors.mint,
                      },
                    ]}
                  />
                  <AppText variant="caption" color="textMuted" numberOfLines={1}>
                    {voiceActive
                      ? 'Listening (voice demo)...'
                      : isNemoTyping
                        ? 'Analyzing your numbers...'
                        : 'Personal Financial Companion'}
                  </AppText>
                </View>
              </View>
            </View>
            <View style={styles.headerActions}>
              <IconButton
                icon="time-outline"
                variant="soft"
                size="sm"
                accessibilityLabel="Conversation history"
                onPress={() => router.push('/chat-history')}
              />
              <IconButton
                icon="create-outline"
                variant="teal"
                size="sm"
                accessibilityLabel="New conversation"
                onPress={() => {
                  triggerLightHaptic();
                  startNewConversation();
                }}
              />
            </View>
          </View>

          {/* Status Notice */}
          <View style={styles.noticeWrap}>
            <Badge
              label="Gemini AI • Budget changes require your confirmation"
              variant="teal"
            />
          </View>

          {/* Messages */}
          <ScrollView
            ref={scrollRef}
            style={styles.flex}
            contentContainerStyle={{
              paddingHorizontal: 16,
              paddingTop: 10,
              paddingBottom: 14,
              gap: 12,
            }}
            showsVerticalScrollIndicator={false}
          >
            {activeConv.messages.map((msg) => {
              const isUser = msg.role === 'user';
              const isInitialSeed = msg.id === 'm-1';
              const displayText = isInitialSeed ? liveGreetingMessage.text : msg.text;
              const displayNote = isInitialSeed
                ? liveGreetingMessage.sourceNote
                : msg.sourceNote;
              const displayState = isInitialSeed
                ? liveGreetingMessage.nemoState
                : msg.nemoState;
              return (
                <Animated.View
                  key={msg.id}
                  entering={FadeInDown.duration(260)}
                  style={[
                    styles.bubbleRow,
                    isUser ? styles.bubbleRowUser : styles.bubbleRowNemo,
                  ]}
                >
                  {!isUser ? (
                    <View style={styles.miniAvatar}>
                      <NemoCharacter state={displayState ?? 'happy'} size={32} />
                    </View>
                  ) : null}

                  <View
                    style={[
                      styles.bubble,
                      isUser
                        ? {
                            backgroundColor: colors.navy,
                            borderBottomRightRadius: 6,
                          }
                        : {
                            backgroundColor: colors.surface,
                            borderColor: colors.borderSubtle,
                            borderWidth: 1,
                            borderBottomLeftRadius: 6,
                          },
                      !isUser && shadows.xs,
                    ]}
                  >
                    <AppText
                      variant="body"
                      color={isUser ? 'textInverse' : 'textPrimary'}
                      style={{ lineHeight: 21 }}
                    >
                      {displayText}
                    </AppText>

                    {!isUser && msg.proposedAction ? (
                      <View
                        style={[
                          styles.actionBox,
                          {
                            backgroundColor: colors.primarySoft,
                            borderColor: colors.primaryMuted,
                          },
                        ]}
                      >
                        <View style={styles.actionHeader}>
                          <AppText variant="captionMedium" color="primaryPressed">
                            {msg.proposedAction.category} Budget
                          </AppText>
                          {msg.proposedAction.status !== 'pending' ? (
                            <Badge
                              label={
                                msg.proposedAction.status === 'confirmed'
                                  ? 'Updated'
                                  : 'Cancelled'
                              }
                              variant={
                                msg.proposedAction.status === 'confirmed'
                                  ? 'success'
                                  : 'neutral'
                              }
                            />
                          ) : null}
                        </View>
                        <AppText variant="bodySemiBold" color="navy" style={{ marginTop: 2 }}>
                          {formatINR(msg.proposedAction.currentLimit)} →{' '}
                          {formatINR(msg.proposedAction.newLimit)}
                        </AppText>
                        {msg.proposedAction.status === 'pending' ? (
                          <View style={styles.actionButtons}>
                            <Button
                              title="Confirm"
                              variant="primary"
                              size="sm"
                              style={{ flex: 1 }}
                              onPress={() => {
                                triggerLightHaptic();
                                confirmBudgetAction(msg.id);
                              }}
                            />
                            <Button
                              title="Cancel"
                              variant="outline"
                              size="sm"
                              style={{ flex: 1 }}
                              onPress={() => {
                                triggerLightHaptic();
                                cancelBudgetAction(msg.id);
                              }}
                            />
                          </View>
                        ) : null}
                      </View>
                    ) : null}

                    <View style={styles.bubbleMeta}>
                      {displayNote ? (
                        <AppText
                          variant="caption"
                          color={isUser ? 'textInverseMuted' : 'textMuted'}
                          style={{ fontSize: 10, flexShrink: 1 }}
                        >
                          {displayNote}
                        </AppText>
                      ) : null}
                      <AppText
                        variant="caption"
                        color={isUser ? 'textInverseMuted' : 'textMuted'}
                        style={{ fontSize: 10 }}
                      >
                        {msg.timestamp}
                      </AppText>
                    </View>
                  </View>
                </Animated.View>
              );
            })}

            {isNemoTyping ? (
              <View style={[styles.bubbleRow, styles.bubbleRowNemo]}>
                <View style={styles.miniAvatar}>
                  <NemoCharacter state="thinking" size={32} />
                </View>
                <View
                  style={[
                    styles.typingBubble,
                    {
                      backgroundColor: colors.surface,
                      borderColor: colors.borderSubtle,
                    },
                  ]}
                >
                  <TypingDot delay={0} />
                  <TypingDot delay={150} />
                  <TypingDot delay={300} />
                </View>
              </View>
            ) : null}
          </ScrollView>

          {/* Suggested Questions */}
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            style={{ flexGrow: 0 }}
            contentContainerStyle={{
              paddingHorizontal: 16,
              paddingBottom: 10,
              gap: 8,
            }}
          >
            {SUGGESTED_QUESTIONS.map((q) => (
              <Pressable
                key={q}
                onPress={() => handleSend(q)}
                style={[
                  styles.suggestionPill,
                  {
                    backgroundColor: colors.primarySoft,
                    borderColor: colors.primaryMuted,
                    borderRadius: radii.pill,
                  },
                ]}
              >
                <AppText variant="captionMedium" color="primaryPressed">
                  {q}
                </AppText>
              </Pressable>
            ))}
          </ScrollView>

          {/* Composer */}
          <View style={[styles.composerWrap, { paddingHorizontal: 16 }]}>
            <View
              style={[
                styles.composerBar,
                {
                  backgroundColor: colors.surface,
                  borderColor: voiceActive ? colors.lavender : colors.border,
                  borderRadius: radii.pill,
                },
                shadows.sm,
              ]}
            >
              <Pressable
                onPress={() => {
                  triggerLightHaptic();
                  setVoiceActive((p) => !p);
                }}
                style={[
                  styles.micBtn,
                  {
                    backgroundColor: voiceActive
                      ? colors.lavender
                      : colors.surfaceMuted,
                  },
                ]}
                accessibilityRole="button"
                accessibilityLabel="Toggle voice input"
              >
                <Ionicons
                  name={voiceActive ? 'mic' : 'mic-outline'}
                  size={19}
                  color={voiceActive ? colors.white : colors.textSecondary}
                />
              </Pressable>

              <TextInput
                value={draft}
                onChangeText={setDraft}
                placeholder="Ask Nemo about your money..."
                placeholderTextColor={colors.textMuted}
                style={[styles.input, typography.body, { color: colors.textPrimary }]}
                onSubmitEditing={() => handleSend()}
                returnKeyType="send"
              />

              <Pressable
                onPress={() => handleSend()}
                disabled={!draft.trim()}
                style={[
                  styles.sendBtn,
                  {
                    backgroundColor: draft.trim() ? colors.primary : colors.surfaceMuted,
                  },
                ]}
                accessibilityRole="button"
                accessibilityLabel="Send message"
              >
                <Ionicons
                  name="arrow-up"
                  size={19}
                  color={draft.trim() ? colors.white : colors.textMuted}
                />
              </Pressable>
            </View>
          </View>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  flex: { flex: 1 },
  maxCol: {
    flex: 1,
    width: '100%',
    maxWidth: 520,
    alignSelf: 'center',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderBottomWidth: 1,
  },
  headerLeft: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  statusLine: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    marginTop: 1,
  },
  onlineDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  noticeWrap: {
    alignItems: 'center',
    paddingTop: 10,
  },
  bubbleRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 8,
  },
  bubbleRowUser: {
    justifyContent: 'flex-end',
  },
  bubbleRowNemo: {
    justifyContent: 'flex-start',
  },
  miniAvatar: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: '#ECFBF6',
    alignItems: 'center',
    justifyContent: 'center',
  },
  bubble: {
    maxWidth: '80%',
    borderRadius: 18,
    paddingHorizontal: 14,
    paddingVertical: 11,
  },
  bubbleMeta: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 10,
    marginTop: 6,
  },
  actionBox: {
    marginTop: 10,
    padding: 10,
    borderRadius: 12,
    borderWidth: 1,
  },
  actionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  actionButtons: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 10,
  },
  typingBubble: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderRadius: 18,
    borderBottomLeftRadius: 6,
    borderWidth: 1,
  },
  typingDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
  },
  suggestionPill: {
    paddingHorizontal: 13,
    paddingVertical: 8,
    borderWidth: 1,
  },
  composerWrap: {
    paddingBottom: 6,
  },
  composerBar: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 6,
    borderWidth: 1.5,
    gap: 8,
  },
  micBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: 'center',
    justifyContent: 'center',
  },
  input: {
    flex: 1,
    paddingVertical: 6,
    minHeight: 36,
  },
  sendBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
