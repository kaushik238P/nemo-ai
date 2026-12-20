import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { AppText, Badge, Button, Card, IconButton, Screen } from '@/components';
import {
  CategoryDonutChart,
  HealthScoreGauge,
  MonthlySpendingChart,
  ProgressBar,
} from '@/components/charts';
import {
  CATEGORY_META,
  MONTHLY_TREND_DATA,
  useAppState,
} from '@/features/finance';
import { NemoCharacter } from '@/features/nemo';
import { useTheme } from '@/theme';
import { formatINR } from '@/utils';

function formatMoney(amount: number, hidden: boolean): string {
  return hidden ? '₹ •••••' : formatINR(amount);
}

function getGreeting(): string {
  const hr = new Date().getHours();
  if (hr < 12) return 'Good morning';
  if (hr < 17) return 'Good afternoon';
  return 'Good evening';
}

export default function DashboardScreen() {
  const { colors, spacing, radii, shadows } = useTheme();
  const {
    user,
    updateUser,
    transactions,
    goals,
    summary,
    storageError,
    dismissStorageError,
  } = useAppState();
  const [notifOpen, setNotifOpen] = useState(false);

  const firstName = user.name.split(' ')[0] || 'Friend';
  const todayLabel = new Date().toLocaleDateString('en-IN', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });

  const overBudgetCats = summary.spendingByCategory.filter((c) => c.spent > c.limit);
  const topExpenseCat = summary.spendingByCategory[0];
  const nemoState = overBudgetCats.length > 0 ? 'concerned' : 'celebrating';

  const nemoMessage =
    overBudgetCats.length > 0
      ? `${overBudgetCats[0].category} is ${formatINR(
          overBudgetCats[0].spent - overBudgetCats[0].limit
        )} over budget. Want a quick plan to stay under your monthly cap?`
      : `Awesome pace! You've set aside ${formatINR(
          summary.monthlySavingsAllocated
        )} for savings and kept ${formatINR(summary.unallocatedAmount)} unallocated.`;

  const donutSlices = summary.spendingByCategory.map((c) => ({
    label: c.category,
    value: c.spent,
    color: c.color,
  }));

  const recentTxs = transactions.slice(0, 4);
  const insights = [
    {
      icon: 'trending-up-outline' as const,
      color: colors.success,
      bg: colors.mintSoft,
      tag: 'Calculated',
      title: `Savings rate: ${Math.round(summary.savingsRate)}%`,
      body: `You're allocating ${formatMoney(
        summary.monthlySavingsAllocated,
        user.hideBalances
      )}/mo across ${goals.length} goals. Reaching 25% would boost your health score.`,
    },
    {
      icon: overBudgetCats.length > 0 ? ('alert-circle-outline' as const) : ('checkmark-circle-outline' as const),
      color: overBudgetCats.length > 0 ? colors.warning : colors.primary,
      bg: overBudgetCats.length > 0 ? colors.warningBg : colors.primarySoft,
      tag: overBudgetCats.length > 0 ? 'Action' : 'On Track',
      title:
        overBudgetCats.length > 0
          ? `${overBudgetCats[0].category} budget alert`
          : 'All categories within budget',
      body:
        overBudgetCats.length > 0
          ? `Currently ${Math.round(overBudgetCats[0].percentOfBudget)}% of limit (${formatINR(
              overBudgetCats[0].spent
            )} / ${formatINR(overBudgetCats[0].limit)}).`
          : `Largest category is ${topExpenseCat?.category ?? 'Housing'} at ${Math.round(
              topExpenseCat?.percentOfSpend ?? 0
            )}% of spend.`,
    },
  ];

  return (
    <Screen scroll withTabBarInset>
      <View style={styles.maxCol}>
        {/* Top Greeting Header */}
        <Animated.View entering={FadeInDown.duration(360)} style={styles.headerRow}>
          <View style={{ flex: 1 }}>
            <AppText variant="captionMedium" color="textMuted">
              {todayLabel}
            </AppText>
            <AppText variant="h2" color="navy" numberOfLines={1} style={{ marginTop: 1 }}>
              {getGreeting()}, {firstName}
            </AppText>
          </View>
          <View style={styles.headerActions}>
            <IconButton
              icon={user.hideBalances ? 'eye-off-outline' : 'eye-outline'}
              accessibilityLabel={user.hideBalances ? 'Show balances' : 'Hide balances'}
              onPress={() => updateUser({ hideBalances: !user.hideBalances })}
            />
            <View>
              <IconButton
                icon="notifications-outline"
                accessibilityLabel="Notifications"
                onPress={() => setNotifOpen((p) => !p)}
              />
              {overBudgetCats.length > 0 ? (
                <View style={[styles.notifDot, { backgroundColor: colors.danger }]} />
              ) : null}
            </View>
          </View>
        </Animated.View>

        {notifOpen ? (
          <Card variant="soft" padding="sm" style={{ marginBottom: spacing.md }}>
            <View style={styles.notifBanner}>
              <Ionicons name="notifications" size={18} color={colors.primary} />
              <AppText variant="captionMedium" color="textPrimary" style={{ flex: 1 }}>
                {overBudgetCats.length > 0
                  ? `${overBudgetCats.length} budget alert: ${overBudgetCats[0].category} crossed its monthly limit.`
                  : 'All caught up! Your budgets are looking healthy.'}
              </AppText>
              <Pressable onPress={() => setNotifOpen(false)} hitSlop={8}>
                <Ionicons name="close" size={18} color={colors.textMuted} />
              </Pressable>
            </View>
          </Card>
        ) : null}

        {storageError ? (
          <Card
            variant="outlined"
            padding="sm"
            style={{ backgroundColor: colors.dangerBg, borderColor: colors.dangerSoft, marginBottom: spacing.md }}
          >
            <View style={styles.notifBanner}>
              <Ionicons name="alert-circle" size={18} color={colors.danger} />
              <AppText variant="captionMedium" color="danger" style={{ flex: 1 }}>
                {storageError}
              </AppText>
              <Pressable onPress={dismissStorageError} hitSlop={8}>
                <Ionicons name="close" size={18} color={colors.danger} />
              </Pressable>
            </View>
          </Card>
        ) : null}

        {/* Data clarity strip */}
        <View style={[styles.clarityRow, { marginBottom: spacing.md }]}>
          <Badge label="Sample Figures" variant="neutral" />
          <Badge label="Calculated Live" variant="teal" />
          <Badge label="Dec 2026" variant="lavender" />
        </View>

        {/* Hero Balance & Financial Health Card */}
        <Animated.View entering={FadeInDown.delay(60).duration(420)}>
          <LinearGradient
            colors={['#0F1F3D', '#162C52', '#103B44']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={[styles.heroCard, { borderRadius: radii.xxl }, shadows.md]}
          >
            <View style={styles.heroTopRow}>
              <View style={{ flex: 1 }}>
                <AppText variant="overline" color="mint">
                  Available Balance
                </AppText>
                <AppText
                  variant="amountHero"
                  color="textInverse"
                  style={{ marginTop: 4 }}
                >
                  {formatMoney(summary.availableBalance, user.hideBalances)}
                </AppText>
                <AppText variant="caption" color="textInverseMuted" style={{ marginTop: 2 }}>
                  Income minus expenses (calculated)
                </AppText>
              </View>
              <HealthScoreGauge score={summary.healthScore} size={98} />
            </View>

            <View style={styles.heroDivider} />

            {/* 4 Key Metrics Grid */}
            <View style={styles.metricsGrid}>
              <View style={styles.metricCell}>
                <AppText variant="caption" color="textInverseMuted">
                  Monthly Income
                </AppText>
                <AppText variant="amountMedium" color="mint" style={{ marginTop: 2 }}>
                  {formatMoney(summary.totalIncome, user.hideBalances)}
                </AppText>
              </View>
              <View style={styles.metricCell}>
                <AppText variant="caption" color="textInverseMuted">
                  Monthly Expenses
                </AppText>
                <AppText variant="amountMedium" color="textInverse" style={{ marginTop: 2 }}>
                  {formatMoney(summary.totalExpenses, user.hideBalances)}
                </AppText>
              </View>
              <View style={styles.metricCell}>
                <AppText variant="caption" color="textInverseMuted">
                  Savings Allocated
                </AppText>
                <AppText variant="amountMedium" color="#A5F3FC" style={{ marginTop: 2 }}>
                  {formatMoney(summary.monthlySavingsAllocated, user.hideBalances)}
                </AppText>
              </View>
              <View style={styles.metricCell}>
                <AppText variant="caption" color="textInverseMuted">
                  Unallocated
                </AppText>
                <AppText
                  variant="amountMedium"
                  color={summary.unallocatedAmount >= 0 ? '#DDD6FE' : '#FCA5A5'}
                  style={{ marginTop: 2 }}
                >
                  {formatMoney(summary.unallocatedAmount, user.hideBalances)}
                </AppText>
              </View>
            </View>
          </LinearGradient>
        </Animated.View>

        {/* Nemo Greeting & Insight Companion Card */}
        <Animated.View
          entering={FadeInDown.delay(120).duration(420)}
          style={{ marginTop: spacing.base }}
        >
          <Card
            variant={overBudgetCats.length > 0 ? 'outlined' : 'teal'}
            padding="md"
            style={
              overBudgetCats.length > 0
                ? { backgroundColor: colors.warningBg, borderColor: '#FDE68A' }
                : undefined
            }
          >
            <View style={styles.nemoRow}>
              <NemoCharacter
                state={nemoState}
                size={84}
                showBackdrop
                backdropColor="rgba(255,255,255,0.75)"
              />
              <View style={{ flex: 1 }}>
                <Badge
                  label={overBudgetCats.length > 0 ? 'Nemo Alert' : 'Nemo Insight'}
                  variant={overBudgetCats.length > 0 ? 'warning' : 'mint'}
                />
                <AppText
                  variant="bodyMedium"
                  color="textPrimary"
                  style={{ marginTop: 6 }}
                >
                  {nemoMessage}
                </AppText>
                <View style={{ marginTop: spacing.sm }}>
                  <Button
                    title="Ask Nemo"
                    variant={overBudgetCats.length > 0 ? 'secondary' : 'primary'}
                    size="sm"
                    rightIcon={<Ionicons name="sparkles" size={14} color={colors.white} />}
                    onPress={() => router.navigate('/(tabs)/nemo')}
                  />
                </View>
              </View>
            </View>
          </Card>
        </Animated.View>

        {/* Monthly Spending Chart */}
        <Animated.View
          entering={FadeInDown.delay(170).duration(420)}
          style={{ marginTop: spacing.xl }}
        >
          <View style={styles.sectionHeader}>
            <AppText variant="h3" color="navy">
              Monthly Cash Flow
            </AppText>
            <AppText variant="caption" color="textMuted">
              Tap a month
            </AppText>
          </View>
          <Card variant="elevated" padding="md">
            <MonthlySpendingChart
              data={MONTHLY_TREND_DATA.map((pt, i) =>
                i === MONTHLY_TREND_DATA.length - 1
                  ? {
                      ...pt,
                      income: summary.totalIncome,
                      expenses: summary.totalExpenses,
                      savings: summary.monthlySavingsAllocated,
                    }
                  : pt
              )}
            />
          </Card>
        </Animated.View>

        {/* Expense Category Breakdown */}
        <Animated.View
          entering={FadeInDown.delay(220).duration(420)}
          style={{ marginTop: spacing.xl }}
        >
          <View style={styles.sectionHeader}>
            <AppText variant="h3" color="navy">
              Expense Breakdown
            </AppText>
            <Pressable onPress={() => router.navigate('/(tabs)/budgets')}>
              <AppText variant="captionMedium" color="primary">
                Manage Budgets
              </AppText>
            </Pressable>
          </View>
          <Card variant="elevated" padding="md">
            <CategoryDonutChart slices={donutSlices} total={summary.totalExpenses} />
          </Card>
        </Animated.View>

        {/* Budget Progress Preview */}
        <Animated.View
          entering={FadeInDown.delay(260).duration(420)}
          style={{ marginTop: spacing.xl }}
        >
          <View style={styles.sectionHeader}>
            <AppText variant="h3" color="navy">
              Budget Progress
            </AppText>
            <Pressable onPress={() => router.navigate('/(tabs)/budgets')}>
              <AppText variant="captionMedium" color="primary">
                See all
              </AppText>
            </Pressable>
          </View>
          <Card variant="elevated" padding="md" style={{ gap: spacing.base }}>
            {summary.spendingByCategory.slice(0, 3).map((cat) => {
              const ratio = cat.limit > 0 ? cat.spent / cat.limit : 0;
              const isOver = cat.spent > cat.limit;
              return (
                <View key={cat.category} style={{ gap: 6 }}>
                  <View style={styles.budgetRow}>
                    <View style={styles.budgetTitleGroup}>
                      <View style={[styles.catIconSm, { backgroundColor: cat.softColor }]}>
                        <Ionicons name={cat.icon} size={15} color={cat.color} />
                      </View>
                      <AppText variant="bodySemiBold" color="textPrimary">
                        {cat.category}
                      </AppText>
                    </View>
                    <AppText
                      variant="captionMedium"
                      color={isOver ? 'danger' : 'textSecondary'}
                    >
                      {formatINR(cat.spent)} / {formatINR(cat.limit)}
                    </AppText>
                  </View>
                  <ProgressBar
                    value={ratio}
                    color={isOver ? colors.danger : ratio > 0.85 ? colors.warning : cat.color}
                  />
                </View>
              );
            })}
          </Card>
        </Animated.View>

        {/* Savings Goals Horizontal Cards */}
        <Animated.View
          entering={FadeInDown.delay(300).duration(420)}
          style={{ marginTop: spacing.xl }}
        >
          <View style={styles.sectionHeader}>
            <AppText variant="h3" color="navy">
              Savings Goals
            </AppText>
            <Pressable onPress={() => router.navigate('/(tabs)/budgets')}>
              <AppText variant="captionMedium" color="primary">
                Add money
              </AppText>
            </Pressable>
          </View>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{ gap: spacing.md, paddingRight: 4 }}
          >
            {goals.map((goal) => {
              const pct = goal.targetAmount > 0 ? goal.savedAmount / goal.targetAmount : 0;
              return (
                <Card
                  key={goal.id}
                  variant="elevated"
                  padding="md"
                  style={styles.goalCard}
                  onPress={() => router.navigate('/(tabs)/budgets')}
                >
                  <View style={styles.goalTop}>
                    <View style={[styles.catIconMd, { backgroundColor: goal.softColor }]}>
                      <Ionicons name={goal.icon} size={18} color={goal.color} />
                    </View>
                    <Badge label={`${Math.round(pct * 100)}%`} variant="mint" />
                  </View>
                  <AppText
                    variant="title"
                    color="textPrimary"
                    numberOfLines={1}
                    style={{ marginTop: spacing.md }}
                  >
                    {goal.title}
                  </AppText>
                  <AppText variant="caption" color="textMuted" style={{ marginTop: 2 }}>
                    Target by {goal.targetDate}
                  </AppText>
                  <View style={{ marginVertical: spacing.sm }}>
                    <ProgressBar value={pct} color={goal.color} />
                  </View>
                  <AppText variant="captionMedium" color="textSecondary">
                    {formatMoney(goal.savedAmount, user.hideBalances)} of{' '}
                    {formatMoney(goal.targetAmount, user.hideBalances)}
                  </AppText>
                </Card>
              );
            })}
          </ScrollView>
        </Animated.View>

        {/* Personalized Insights */}
        <Animated.View
          entering={FadeInDown.delay(340).duration(420)}
          style={{ marginTop: spacing.xl }}
        >
          <AppText variant="h3" color="navy" style={{ marginBottom: spacing.md }}>
            Personalized Insights
          </AppText>
          <View style={{ gap: spacing.sm + 2 }}>
            {insights.map((ins) => (
              <Card key={ins.title} variant="elevated" padding="md">
                <View style={styles.insightRow}>
                  <View style={[styles.catIconMd, { backgroundColor: ins.bg }]}>
                    <Ionicons name={ins.icon} size={20} color={ins.color} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <View style={styles.insightHeader}>
                      <AppText variant="bodySemiBold" color="textPrimary" style={{ flex: 1 }}>
                        {ins.title}
                      </AppText>
                      <Badge label={ins.tag} variant="neutral" />
                    </View>
                    <AppText variant="caption" color="textSecondary" style={{ marginTop: 3 }}>
                      {ins.body}
                    </AppText>
                  </View>
                </View>
              </Card>
            ))}
          </View>
        </Animated.View>

        {/* Recent Transactions */}
        <Animated.View
          entering={FadeInDown.delay(380).duration(420)}
          style={{ marginTop: spacing.xl }}
        >
          <View style={styles.sectionHeader}>
            <AppText variant="h3" color="navy">
              Recent Transactions
            </AppText>
            <Pressable onPress={() => router.navigate('/(tabs)/transactions')}>
              <AppText variant="captionMedium" color="primary">
                View all
              </AppText>
            </Pressable>
          </View>
          <Card variant="elevated" padding="none">
            {recentTxs.map((tx, idx) => {
              const meta = CATEGORY_META[tx.category];
              const isIncome = tx.type === 'income';
              return (
                <Pressable
                  key={tx.id}
                  onPress={() => router.navigate('/(tabs)/transactions')}
                  style={[
                    styles.txRow,
                    idx < recentTxs.length - 1 && {
                      borderBottomWidth: 1,
                      borderBottomColor: colors.borderSubtle,
                    },
                  ]}
                >
                  <View style={[styles.catIconMd, { backgroundColor: meta.softColor }]}>
                    <Ionicons name={meta.icon} size={18} color={meta.color} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <AppText variant="bodySemiBold" color="textPrimary" numberOfLines={1}>
                      {tx.title}
                    </AppText>
                    <View style={styles.txSubRow}>
                      <AppText variant="caption" color="textMuted" numberOfLines={1}>
                        {tx.category} • {tx.date.slice(5)}
                      </AppText>
                      {tx.source !== 'actual' ? (
                        <AppText variant="caption" color="textMuted" style={{ fontSize: 10 }}>
                          • {tx.source}
                        </AppText>
                      ) : null}
                    </View>
                  </View>
                  <AppText
                    variant="amountMedium"
                    color={isIncome ? 'success' : 'textPrimary'}
                  >
                    {user.hideBalances
                      ? '••••'
                      : `${isIncome ? '+' : '-'}${formatINR(tx.amount)}`}
                  </AppText>
                </Pressable>
              );
            })}
          </Card>
        </Animated.View>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  maxCol: {
    width: '100%',
    maxWidth: 520,
    alignSelf: 'center',
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
    gap: 10,
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  notifDot: {
    position: 'absolute',
    top: 8,
    right: 9,
    width: 8,
    height: 8,
    borderRadius: 4,
    borderWidth: 1.5,
    borderColor: '#FFFFFF',
  },
  notifBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  clarityRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  heroCard: {
    padding: 20,
  },
  heroTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  heroDivider: {
    height: 1,
    backgroundColor: 'rgba(255,255,255,0.12)',
    marginVertical: 16,
  },
  metricsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    rowGap: 12,
  },
  metricCell: {
    width: '50%',
  },
  nemoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  budgetRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  budgetTitleGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  catIconSm: {
    width: 28,
    height: 28,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
  },
  catIconMd: {
    width: 40,
    height: 40,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
  },
  goalCard: {
    width: 210,
  },
  goalTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  insightRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
  },
  insightHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  txRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 16,
    paddingVertical: 13,
  },
  txSubRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 2,
  },
});
