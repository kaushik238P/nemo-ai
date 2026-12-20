import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import React, { useState } from 'react';
import { Pressable, StyleSheet, Switch, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import {
  AppText,
  Badge,
  Button,
  Card,
  ConfirmDialog,
  Divider,
  Header,
  Screen,
} from '@/components';
import { useAppState } from '@/features/finance';
import { NemoCharacter } from '@/features/nemo';
import { useTheme } from '@/theme';
import { formatINR } from '@/utils';

function SettingToggleRow({
  icon,
  iconBg,
  iconColor,
  title,
  subtitle,
  value,
  onValueChange,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  iconBg: string;
  iconColor: string;
  title: string;
  subtitle: string;
  value: boolean;
  onValueChange: (v: boolean) => void;
}) {
  const { colors } = useTheme();
  return (
    <View style={styles.row}>
      <View style={[styles.rowIcon, { backgroundColor: iconBg }]}>
        <Ionicons name={icon} size={18} color={iconColor} />
      </View>
      <View style={{ flex: 1 }}>
        <AppText variant="bodySemiBold" color="textPrimary">
          {title}
        </AppText>
        <AppText variant="caption" color="textMuted">
          {subtitle}
        </AppText>
      </View>
      <Switch
        value={value}
        onValueChange={onValueChange}
        trackColor={{ false: colors.border, true: colors.primaryLight }}
        thumbColor={value ? colors.primary : colors.white}
      />
    </View>
  );
}

function SettingNavRow({
  icon,
  iconBg,
  iconColor,
  title,
  subtitle,
  badge,
  onPress,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  iconBg: string;
  iconColor: string;
  title: string;
  subtitle: string;
  badge?: string;
  onPress: () => void;
}) {
  const { colors } = useTheme();
  return (
    <Pressable onPress={onPress} style={styles.row}>
      <View style={[styles.rowIcon, { backgroundColor: iconBg }]}>
        <Ionicons name={icon} size={18} color={iconColor} />
      </View>
      <View style={{ flex: 1 }}>
        <AppText variant="bodySemiBold" color="textPrimary">
          {title}
        </AppText>
        <AppText variant="caption" color="textMuted">
          {subtitle}
        </AppText>
      </View>
      {badge ? <Badge label={badge} variant="lavender" /> : null}
      <Ionicons name="chevron-forward" size={18} color={colors.textMuted} />
    </Pressable>
  );
}

export default function ProfileScreen() {
  const { colors, spacing } = useTheme();
  const {
    user,
    updateUser,
    summary,
    conversations,
    logout,
    resetPrototypeData,
    storageError,
    dismissStorageError,
  } = useAppState();
  const [confirmLogout, setConfirmLogout] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);

  return (
    <Screen scroll withTabBarInset>
      <View style={styles.maxCol}>
        <Header subtitle="Account & Preferences" title="Profile" />

        {storageError ? (
          <Card
            variant="outlined"
            padding="sm"
            style={{ backgroundColor: colors.dangerBg, borderColor: colors.dangerSoft, marginBottom: spacing.md }}
          >
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
              <Ionicons name="alert-circle" size={18} color={colors.danger} />
              <AppText variant="captionMedium" color="danger" style={{ flex: 1 }}>
                {storageError}
              </AppText>
              <Pressable onPress={dismissStorageError} hitSlop={8}>
                <Ionicons name="close" size={16} color={colors.danger} />
              </Pressable>
            </View>
          </Card>
        ) : null}

        {/* Profile Hero Card */}
        <Animated.View entering={FadeInDown.duration(360)}>
          <Card variant="navy" padding="lg" style={{ marginBottom: spacing.xl }}>
            <View style={styles.profileHero}>
              <NemoCharacter
                state="happy"
                size={84}
                showBackdrop
                backdropColor="rgba(255,255,255,0.14)"
              />
              <View style={{ flex: 1 }}>
                <Badge label={`${user.employmentStatus} • ${user.ageRange}`} variant="teal" />
                <AppText variant="h2" color="textInverse" style={{ marginTop: 6 }}>
                  {user.name}
                </AppText>
                <AppText variant="caption" color="textInverseMuted">
                  {user.email}
                </AppText>
              </View>
            </View>
            <View style={styles.heroStats}>
              <View style={styles.statCell}>
                <AppText variant="caption" color="textInverseMuted">
                  Income / mo
                </AppText>
                <AppText variant="amountMedium" color="mint">
                  {formatINR(user.monthlyIncome)}
                </AppText>
              </View>
              <View style={styles.statDivider} />
              <View style={styles.statCell}>
                <AppText variant="caption" color="textInverseMuted">
                  Health Score
                </AppText>
                <AppText variant="amountMedium" color="textInverse">
                  {summary.healthScore} / 100
                </AppText>
              </View>
            </View>
          </Card>
        </Animated.View>

        {/* Financial Profile */}
        <AppText variant="overline" color="textMuted" style={{ marginBottom: spacing.sm }}>
          Financial Profile
        </AppText>
        <Card variant="elevated" padding="md" style={{ gap: spacing.md, marginBottom: spacing.xl }}>
          <View style={styles.kvGrid}>
            <View style={styles.kvItem}>
              <AppText variant="caption" color="textMuted">
                Income Source
              </AppText>
              <AppText variant="bodySemiBold" color="textPrimary">
                {user.incomeSource}
              </AppText>
            </View>
            <View style={styles.kvItem}>
              <AppText variant="caption" color="textMuted">
                Existing Debts
              </AppText>
              <AppText variant="bodySemiBold" color="textPrimary">
                {formatINR(user.existingDebts)}
              </AppText>
            </View>
          </View>
          <View style={styles.goalTags}>
            {user.goals.map((g) => (
              <Badge key={g} label={g} variant="teal" />
            ))}
          </View>
          <Button
            title="Update Financial Onboarding"
            variant="soft"
            size="sm"
            fullWidth
            leftIcon={<Ionicons name="create-outline" size={16} color={colors.primaryPressed} />}
            onPress={() => router.push('/onboarding')}
          />
        </Card>

        {/* Notifications */}
        <AppText variant="overline" color="textMuted" style={{ marginBottom: spacing.sm }}>
          Notifications
        </AppText>
        <Card variant="elevated" padding="none" style={{ marginBottom: spacing.xl }}>
          <SettingToggleRow
            icon="notifications-outline"
            iconBg={colors.primarySoft}
            iconColor={colors.primary}
            title="Push Notifications"
            subtitle="Daily check-ins and reminders"
            value={user.notificationsEnabled}
            onValueChange={(v) => updateUser({ notificationsEnabled: v })}
          />
          <Divider />
          <SettingToggleRow
            icon="alert-circle-outline"
            iconBg={colors.warningBg}
            iconColor={colors.warning}
            title="Budget Warnings"
            subtitle="Alert when a category passes 85%"
            value={user.budgetAlertsEnabled}
            onValueChange={(v) => updateUser({ budgetAlertsEnabled: v })}
          />
          <Divider />
          <SettingToggleRow
            icon="calendar-outline"
            iconBg={colors.lavenderSoft}
            iconColor={colors.lavender}
            title="Weekly Summary"
            subtitle="Sunday morning spending recap"
            value={user.weeklySummaryEnabled}
            onValueChange={(v) => updateUser({ weeklySummaryEnabled: v })}
          />
        </Card>

        {/* Privacy & Security */}
        <AppText variant="overline" color="textMuted" style={{ marginBottom: spacing.sm }}>
          Privacy & Security
        </AppText>
        <Card variant="elevated" padding="none" style={{ marginBottom: spacing.xl }}>
          <SettingToggleRow
            icon="eye-off-outline"
            iconBg={colors.navySoft}
            iconColor={colors.navy}
            title="Hide Dashboard Balances"
            subtitle="Mask rupee figures in public"
            value={user.hideBalances}
            onValueChange={(v) => updateUser({ hideBalances: v })}
          />
          <Divider />
          <SettingToggleRow
            icon="finger-print-outline"
            iconBg={colors.mintSoft}
            iconColor={colors.success}
            title="App Lock (Biometrics)"
            subtitle="UI preference for mobile release"
            value={user.biometricLockEnabled}
            onValueChange={(v) => updateUser({ biometricLockEnabled: v })}
          />
        </Card>

        {/* Account Management */}
        <AppText variant="overline" color="textMuted" style={{ marginBottom: spacing.sm }}>
          Account & Tools
        </AppText>
        <Card variant="elevated" padding="none" style={{ marginBottom: spacing.xl }}>
          <SettingNavRow
            icon="chatbubbles-outline"
            iconBg={colors.lavenderSoft}
            iconColor={colors.lavender}
            title="Conversation History"
            subtitle={`${conversations.length} saved threads with Nemo`}
            onPress={() => router.push('/chat-history')}
          />
          <Divider />
          <SettingNavRow
            icon="document-text-outline"
            iconBg={colors.primarySoft}
            iconColor={colors.primary}
            title="Import Bank Statement (PDF)"
            subtitle="Automated extraction arrives in Phase 7"
            badge="Phase 7"
            onPress={() => router.navigate('/(tabs)/transactions')}
          />
        </Card>

        {/* Logout */}
        <Button
          title="Log Out"
          variant="outline"
          size="lg"
          fullWidth
          leftIcon={<Ionicons name="log-out-outline" size={18} color={colors.danger} />}
          onPress={() => setConfirmLogout(true)}
        />
        <Button
          title="Reset Prototype Data"
          variant="ghost"
          size="sm"
          fullWidth
          style={{ marginTop: spacing.xs }}
          onPress={() => setConfirmReset(true)}
        />
        <AppText
          variant="caption"
          color="textMuted"
          align="center"
          style={{ marginTop: spacing.sm }}
        >
          Nemo AI Prototype • Local Persistence Active (Phase 3)
        </AppText>
      </View>

      <ConfirmDialog
        visible={confirmLogout}
        title="Log out?"
        message="Your transactions, budgets, savings goals, and chat history will stay saved on this device for when you return."
        confirmLabel="Log Out"
        destructive
        icon="log-out-outline"
        onConfirm={() => {
          setConfirmLogout(false);
          logout();
          router.replace('/welcome');
        }}
        onCancel={() => setConfirmLogout(false)}
      />

      <ConfirmDialog
        visible={confirmReset}
        title="Reset all local data?"
        message="This clears all saved transactions, budgets, savings goals, and chat threads from this device and restores the default sample data."
        confirmLabel="Reset Data"
        destructive
        icon="refresh-outline"
        onConfirm={() => {
          setConfirmReset(false);
          void resetPrototypeData().then(() => {
            router.replace('/welcome');
          });
        }}
        onCancel={() => setConfirmReset(false)}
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
  profileHero: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  heroStats: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 16,
    paddingTop: 14,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.12)',
  },
  statCell: {
    flex: 1,
    alignItems: 'center',
  },
  statDivider: {
    width: 1,
    height: 30,
    backgroundColor: 'rgba(255,255,255,0.16)',
  },
  kvGrid: {
    flexDirection: 'row',
    gap: 12,
  },
  kvItem: {
    flex: 1,
  },
  goalTags: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  rowIcon: {
    width: 38,
    height: 38,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
