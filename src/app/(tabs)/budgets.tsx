import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import React, { useState } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import {
  AppText,
  Badge,
  Button,
  Card,
  ConfirmDialog,
  Header,
  IconButton,
  Input,
  Screen,
} from '@/components';
import { ProgressBar } from '@/components/charts';
import { ExpenseCategory, SavingsGoal, useAppState } from '@/features/finance';
import { NemoCharacter } from '@/features/nemo';
import { useTheme } from '@/theme';
import { formatINR, triggerLightHaptic } from '@/utils';

const ALL_EXPENSE_CATEGORIES: ExpenseCategory[] = [
  'Housing',
  'Food & Dining',
  'Transport',
  'Utilities',
  'Shopping',
  'Health',
  'Entertainment',
  'Subscriptions',
];

const GOAL_ICON_OPTIONS: Array<{
  icon: SavingsGoal['icon'];
  color: string;
  softColor: string;
}> = [
  { icon: 'shield-checkmark-outline', color: '#0D9488', softColor: '#ECFBF6' },
  { icon: 'airplane-outline', color: '#7364E6', softColor: '#F5F3FE' },
  { icon: 'laptop-outline', color: '#0F1F3D', softColor: '#EAEEF5' },
  { icon: 'home-outline', color: '#059669', softColor: '#ECFDF5' },
  { icon: 'car-outline', color: '#2563EB', softColor: '#EFF6FF' },
];

export default function BudgetsAndGoalsScreen() {
  const { colors, spacing, radii } = useTheme();
  const {
    summary,
    goals,
    upsertBudget,
    addSavingsContribution,
    addGoal,
    updateGoal,
    deleteGoal,
  } = useAppState();

  const [section, setSection] = useState<'budgets' | 'goals'>('budgets');
  const [celebrateBanner, setCelebrateBanner] = useState<string | null>(null);

  // Budget Modal
  const [budgetModal, setBudgetModal] = useState(false);
  const [budgetCategory, setBudgetCategory] = useState<ExpenseCategory>('Food & Dining');
  const [budgetLimit, setBudgetLimit] = useState('');
  const [budgetError, setBudgetError] = useState<string | null>(null);

  // Add Money Modal
  const [depositGoal, setDepositGoal] = useState<SavingsGoal | null>(null);
  const [depositAmount, setDepositAmount] = useState('2500');
  const [depositError, setDepositError] = useState<string | null>(null);

  // Confirm delete goal
  const [confirmDeleteGoalOpen, setConfirmDeleteGoalOpen] = useState(false);

  // Create / Edit Goal Modal
  const [goalModal, setGoalModal] = useState(false);
  const [editingGoal, setEditingGoal] = useState<SavingsGoal | null>(null);
  const [goalTitle, setGoalTitle] = useState('');
  const [goalTarget, setGoalTarget] = useState('');
  const [goalSaved, setGoalSaved] = useState('0');
  const [goalMonthly, setGoalMonthly] = useState('3000');
  const [goalDate, setGoalDate] = useState('Dec 2027');
  const [goalIconIdx, setGoalIconIdx] = useState(0);
  const [goalError, setGoalError] = useState<string | null>(null);

  const openEditBudget = (category: ExpenseCategory, currentLimit: number) => {
    setBudgetCategory(category);
    setBudgetLimit(String(currentLimit));
    setBudgetError(null);
    setBudgetModal(true);
  };

  const handleSaveBudget = () => {
    const val = Number(budgetLimit);
    if (!budgetLimit || Number.isNaN(val) || val <= 0) {
      setBudgetError('Enter a valid monthly limit greater than ₹0.');
      return;
    }
    upsertBudget({ category: budgetCategory, limit: val });
    setBudgetModal(false);
  };

  const openCreateGoal = () => {
    setEditingGoal(null);
    setGoalTitle('');
    setGoalTarget('');
    setGoalSaved('0');
    setGoalMonthly('3000');
    setGoalDate('Dec 2027');
    setGoalIconIdx(0);
    setGoalError(null);
    setGoalModal(true);
  };

  const openEditGoal = (g: SavingsGoal) => {
    setEditingGoal(g);
    setGoalTitle(g.title);
    setGoalTarget(String(g.targetAmount));
    setGoalSaved(String(g.savedAmount));
    setGoalMonthly(String(g.monthlyContribution));
    setGoalDate(g.targetDate);
    setGoalError(null);
    setGoalModal(true);
  };

  const handleSaveGoal = () => {
    const target = Number(goalTarget);
    const saved = Number(goalSaved) || 0;
    const monthly = Number(goalMonthly) || 0;
    if (goalTitle.trim().length < 2) {
      setGoalError('Enter a goal name.');
      return;
    }
    if (!goalTarget || Number.isNaN(target) || target <= 0) {
      setGoalError('Enter a valid target amount.');
      return;
    }
    const chosen = GOAL_ICON_OPTIONS[goalIconIdx] ?? GOAL_ICON_OPTIONS[0];
    if (editingGoal) {
      updateGoal(editingGoal.id, {
        title: goalTitle.trim(),
        targetAmount: target,
        savedAmount: saved,
        monthlyContribution: monthly,
        targetDate: goalDate.trim() || 'Dec 2027',
      });
    } else {
      addGoal({
        title: goalTitle.trim(),
        targetAmount: target,
        savedAmount: saved,
        monthlyContribution: monthly,
        targetDate: goalDate.trim() || 'Dec 2027',
        icon: chosen.icon,
        color: chosen.color,
        softColor: chosen.softColor,
      });
    }
    setGoalModal(false);
  };

  const handleAddMoney = () => {
    if (!depositGoal) return;
    const amount = Number(depositAmount);
    if (!amount || Number.isNaN(amount) || amount <= 0) {
      setDepositError('Enter a valid amount greater than ₹0.');
      return;
    }
    setDepositError(null);
    addSavingsContribution(depositGoal.id, amount);
    setCelebrateBanner(`Added ${formatINR(amount)} to ${depositGoal.title}! Keep going!`);
    setDepositGoal(null);
    setTimeout(() => setCelebrateBanner(null), 4000);
  };

  const overallRatio =
    summary.overallBudgetLimit > 0
      ? summary.totalExpenses / summary.overallBudgetLimit
      : 0;
  const totalSaved = goals.reduce((acc, g) => acc + g.savedAmount, 0);
  const totalTarget = goals.reduce((acc, g) => acc + g.targetAmount, 0);
  const overCount = summary.spendingByCategory.filter((c) => c.spent > c.limit).length;

  return (
    <Screen scroll withTabBarInset>
      <View style={styles.maxCol}>
        <Header
          subtitle="Plan & Save"
          title={section === 'budgets' ? 'Budgets' : 'Savings Goals'}
          right={
            <Button
              title={section === 'budgets' ? 'Edit Limit' : 'New Goal'}
              variant="primary"
              size="sm"
              leftIcon={<Ionicons name={section === 'budgets' ? 'create-outline' : 'add'} size={15} color={colors.white} />}
              onPress={() =>
                section === 'budgets'
                  ? openEditBudget('Food & Dining', 8000)
                  : openCreateGoal()
              }
            />
          }
        />

        {/* Segmented Toggle */}
        <View
          style={[
            styles.segRow,
            { backgroundColor: colors.surfaceMuted, borderRadius: radii.pill },
          ]}
        >
          <Pressable
            onPress={() => {
              triggerLightHaptic();
              setSection('budgets');
            }}
            style={[styles.segBtn, section === 'budgets' && { backgroundColor: colors.surface }]}
          >
            <AppText
              variant="label"
              color={section === 'budgets' ? 'textPrimary' : 'textMuted'}
            >
              Monthly Budgets
            </AppText>
          </Pressable>
          <Pressable
            onPress={() => {
              triggerLightHaptic();
              setSection('goals');
            }}
            style={[styles.segBtn, section === 'goals' && { backgroundColor: colors.surface }]}
          >
            <AppText
              variant="label"
              color={section === 'goals' ? 'textPrimary' : 'textMuted'}
            >
              Savings Goals ({goals.length})
            </AppText>
          </Pressable>
        </View>

        {celebrateBanner ? (
          <Card variant="teal" padding="sm" style={{ marginBottom: spacing.md }}>
            <View style={styles.celebrateRow}>
              <NemoCharacter state="celebrating" size={56} />
              <AppText variant="bodySemiBold" color="primaryPressed" style={{ flex: 1 }}>
                {celebrateBanner}
              </AppText>
            </View>
          </Card>
        ) : null}

        {section === 'budgets' ? (
          <Animated.View entering={FadeInDown.duration(360)}>
            {/* Overall Monthly Budget Card */}
            <LinearGradient
              colors={['#0F1F3D', '#18325B']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={[styles.heroCard, { borderRadius: radii.xxl, marginBottom: spacing.xl }]}
            >
              <View style={styles.heroTop}>
                <View style={{ flex: 1 }}>
                  <AppText variant="overline" color="mint">
                    Overall Monthly Budget
                  </AppText>
                  <AppText variant="amountLarge" color="textInverse" style={{ marginTop: 4 }}>
                    {formatINR(summary.totalExpenses)}
                    <AppText variant="body" color="textInverseMuted">
                      {' '}
                      / {formatINR(summary.overallBudgetLimit)}
                    </AppText>
                  </AppText>
                </View>
                <Badge
                  label={
                    overCount > 0 ? `${overCount} Over` : 'Healthy'
                  }
                  variant={overCount > 0 ? 'warning' : 'mint'}
                />
              </View>

              <View style={{ marginVertical: spacing.md }}>
                <ProgressBar
                  value={overallRatio}
                  height={10}
                  trackColor="rgba(255,255,255,0.16)"
                  color={overallRatio > 1 ? colors.danger : colors.mint}
                />
              </View>

              <View style={styles.heroFooter}>
                <AppText variant="caption" color="textInverseMuted">
                  {Math.round(overallRatio * 100)}% of total budget used
                </AppText>
                <AppText variant="captionMedium" color={summary.budgetRemaining >= 0 ? 'mint' : '#FCA5A5'}>
                  {summary.budgetRemaining >= 0
                    ? `${formatINR(summary.budgetRemaining)} left`
                    : `${formatINR(Math.abs(summary.budgetRemaining))} over`}
                </AppText>
              </View>
            </LinearGradient>

            {/* Category Budgets */}
            <AppText variant="h3" color="navy" style={{ marginBottom: spacing.md }}>
              Category Budgets
            </AppText>
            <View style={{ gap: spacing.md }}>
              {summary.spendingByCategory.map((cat) => {
                const ratio = cat.limit > 0 ? cat.spent / cat.limit : 0;
                const isOver = cat.spent > cat.limit;
                const isNear = !isOver && ratio >= 0.85;
                return (
                  <Card
                    key={cat.category}
                    variant="elevated"
                    padding="md"
                    onPress={() => openEditBudget(cat.category, cat.limit)}
                  >
                    <View style={styles.catTop}>
                      <View style={styles.catTitleGroup}>
                        <View style={[styles.catIcon, { backgroundColor: cat.softColor }]}>
                          <Ionicons name={cat.icon} size={19} color={cat.color} />
                        </View>
                        <View>
                          <AppText variant="bodySemiBold" color="textPrimary">
                            {cat.category}
                          </AppText>
                          <AppText variant="caption" color="textMuted">
                            {isOver
                              ? `Exceeded by ${formatINR(cat.spent - cat.limit)}`
                              : `${formatINR(cat.limit - cat.spent)} remaining`}
                          </AppText>
                        </View>
                      </View>
                      {isOver ? (
                        <Badge label="Over" variant="danger" />
                      ) : isNear ? (
                        <Badge label="Near limit" variant="warning" />
                      ) : (
                        <Badge label={`${Math.round(ratio * 100)}%`} variant="neutral" />
                      )}
                    </View>
                    <View style={{ marginVertical: spacing.sm + 2 }}>
                      <ProgressBar
                        value={ratio}
                        color={isOver ? colors.danger : isNear ? colors.warning : cat.color}
                      />
                    </View>
                    <View style={styles.heroFooter}>
                      <AppText variant="captionMedium" color="textPrimary">
                        {formatINR(cat.spent)} spent
                      </AppText>
                      <AppText variant="caption" color="textMuted">
                        Limit: {formatINR(cat.limit)} • Tap to edit
                      </AppText>
                    </View>
                  </Card>
                );
              })}
            </View>
          </Animated.View>
        ) : (
          <Animated.View entering={FadeInDown.duration(360)}>
            {/* Goals Summary Banner */}
            <Card variant="teal" padding="md" style={{ marginBottom: spacing.xl }}>
              <View style={styles.celebrateRow}>
                <NemoCharacter
                  state="celebrating"
                  size={84}
                  showBackdrop
                  backdropColor="rgba(255,255,255,0.72)"
                />
                <View style={{ flex: 1 }}>
                  <AppText variant="overline" color="primaryPressed">
                    Total Saved Toward Goals
                  </AppText>
                  <AppText variant="amountLarge" color="navy" style={{ marginTop: 2 }}>
                    {formatINR(totalSaved)}
                  </AppText>
                  <AppText variant="caption" color="textSecondary" style={{ marginTop: 2 }}>
                    of {formatINR(totalTarget)} target •{' '}
                    {formatINR(summary.monthlySavingsAllocated)}/mo allocated
                  </AppText>
                </View>
              </View>
            </Card>

            {/* Goal Cards */}
            {goals.length === 0 ? (
              <Card variant="elevated" padding="lg" style={{ alignItems: 'center' }}>
                <NemoCharacter state="happy" size={104} showBackdrop />
                <AppText variant="h3" color="navy" style={{ marginTop: spacing.md }}>
                  No savings goals yet
                </AppText>
                <AppText
                  variant="body"
                  color="textSecondary"
                  align="center"
                  style={{ marginTop: 4, marginBottom: spacing.md }}
                >
                  Create your first goal and Nemo will track every milestone with you.
                </AppText>
                <Button title="Create Goal" variant="primary" size="sm" onPress={openCreateGoal} />
              </Card>
            ) : (
            <View style={{ gap: spacing.md }}>
              {goals.map((goal) => {
                const ratio = goal.targetAmount > 0 ? goal.savedAmount / goal.targetAmount : 0;
                const remaining = Math.max(0, goal.targetAmount - goal.savedAmount);
                return (
                  <Card key={goal.id} variant="elevated" padding="md">
                    <View style={styles.catTop}>
                      <View style={styles.catTitleGroup}>
                        <View style={[styles.catIcon, { backgroundColor: goal.softColor }]}>
                          <Ionicons name={goal.icon} size={20} color={goal.color} />
                        </View>
                        <View>
                          <AppText variant="title" color="textPrimary">
                            {goal.title}
                          </AppText>
                          <AppText variant="caption" color="textMuted">
                            Target: {goal.targetDate} • {formatINR(goal.monthlyContribution)}/mo
                          </AppText>
                        </View>
                      </View>
                      <IconButton
                        icon="create-outline"
                        variant="soft"
                        size="sm"
                        accessibilityLabel={`Edit ${goal.title}`}
                        onPress={() => openEditGoal(goal)}
                      />
                    </View>

                    <View style={{ marginVertical: spacing.md }}>
                      <View style={[styles.heroFooter, { marginBottom: 6 }]}>
                        <AppText variant="amountMedium" color="navy">
                          {formatINR(goal.savedAmount)}
                        </AppText>
                        <AppText variant="captionMedium" color="primaryPressed">
                          {Math.round(ratio * 100)}% of {formatINR(goal.targetAmount)}
                        </AppText>
                      </View>
                      <ProgressBar value={ratio} color={goal.color} height={10} />
                    </View>

                    <View style={styles.goalActions}>
                      <AppText variant="caption" color="textSecondary" style={{ flex: 1 }}>
                        {remaining === 0
                          ? 'Goal completed!'
                          : `${formatINR(remaining)} to go`}
                      </AppText>
                      <Button
                        title="+ Add Money"
                        variant="soft"
                        size="sm"
                        onPress={() => {
                          setDepositGoal(goal);
                          setDepositAmount('2500');
                          setDepositError(null);
                        }}
                      />
                    </View>
                  </Card>
                );
              })}
            </View>
            )}
          </Animated.View>
        )}
      </View>

      {/* Edit Budget Modal */}
      <Modal
        visible={budgetModal}
        animationType="slide"
        transparent
        onRequestClose={() => setBudgetModal(false)}
      >
        <View style={styles.modalBackdrop}>
          <View style={[styles.modalSheet, { backgroundColor: colors.background }]}>
            <View style={styles.modalHeader}>
              <AppText variant="h2" color="navy">
                Set Category Budget
              </AppText>
              <IconButton
                icon="close"
                variant="soft"
                size="sm"
                accessibilityLabel="Close"
                onPress={() => setBudgetModal(false)}
              />
            </View>
            <View style={{ gap: spacing.base, paddingBottom: 16 }}>
              <View style={styles.chipWrap}>
                {ALL_EXPENSE_CATEGORIES.map((cat) => (
                  <Pressable
                    key={cat}
                    onPress={() => setBudgetCategory(cat)}
                    style={[
                      styles.catChip,
                      {
                        backgroundColor:
                          budgetCategory === cat ? colors.primary : colors.surface,
                        borderColor:
                          budgetCategory === cat ? colors.primary : colors.border,
                        borderRadius: radii.pill,
                      },
                    ]}
                  >
                    <AppText
                      variant="captionMedium"
                      color={budgetCategory === cat ? 'white' : 'textPrimary'}
                    >
                      {cat}
                    </AppText>
                  </Pressable>
                ))}
              </View>
              <Input
                label="Monthly limit"
                prefixText="₹"
                keyboardType="numeric"
                value={budgetLimit}
                onChangeText={setBudgetLimit}
                placeholder="8000"
                error={budgetError ?? undefined}
              />
              <Button
                title="Save Budget"
                variant="primary"
                size="lg"
                fullWidth
                onPress={handleSaveBudget}
              />
            </View>
          </View>
        </View>
      </Modal>

      {/* Add Money to Goal Modal */}
      <Modal
        visible={Boolean(depositGoal)}
        animationType="fade"
        transparent
        onRequestClose={() => setDepositGoal(null)}
      >
        <View style={styles.modalBackdropCenter}>
          <Card variant="elevated" padding="lg" style={styles.dialogCard}>
            <View style={styles.modalHeader}>
              <AppText variant="h3" color="navy">
                Add to {depositGoal?.title}
              </AppText>
              <IconButton
                icon="close"
                variant="soft"
                size="sm"
                accessibilityLabel="Close"
                onPress={() => setDepositGoal(null)}
              />
            </View>
            <Input
              label="Contribution amount"
              prefixText="₹"
              keyboardType="numeric"
              value={depositAmount}
              onChangeText={(t) => {
                setDepositAmount(t);
                if (depositError) setDepositError(null);
              }}
              placeholder="2500"
              error={depositError ?? undefined}
            />
            <View style={[styles.chipWrap, { marginVertical: spacing.md }]}>
              {['1000', '2500', '5000', '10000'].map((preset) => (
                <Pressable
                  key={preset}
                  onPress={() => setDepositAmount(preset)}
                  style={[
                    styles.catChip,
                    {
                      backgroundColor:
                        depositAmount === preset ? colors.primarySoft : colors.surface,
                      borderColor:
                        depositAmount === preset ? colors.primary : colors.border,
                      borderRadius: radii.pill,
                    },
                  ]}
                >
                  <AppText variant="captionMedium" color="primaryPressed">
                    +{formatINR(Number(preset))}
                  </AppText>
                </Pressable>
              ))}
            </View>
            <Button
              title="Add Contribution"
              variant="primary"
              size="lg"
              fullWidth
              onPress={handleAddMoney}
            />
          </Card>
        </View>
      </Modal>

      {/* Create / Edit Goal Modal */}
      <Modal
        visible={goalModal}
        animationType="slide"
        transparent
        onRequestClose={() => setGoalModal(false)}
      >
        <View style={styles.modalBackdrop}>
          <View style={[styles.modalSheet, { backgroundColor: colors.background }]}>
            <View style={styles.modalHeader}>
              <AppText variant="h2" color="navy">
                {editingGoal ? 'Edit Goal' : 'New Savings Goal'}
              </AppText>
              <IconButton
                icon="close"
                variant="soft"
                size="sm"
                accessibilityLabel="Close"
                onPress={() => setGoalModal(false)}
              />
            </View>
            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ gap: spacing.base, paddingBottom: 16 }}>
              <Input
                label="Goal name"
                value={goalTitle}
                onChangeText={setGoalTitle}
                placeholder="e.g. Emergency Fund"
              />
              <Input
                label="Target amount"
                prefixText="₹"
                keyboardType="numeric"
                value={goalTarget}
                onChangeText={setGoalTarget}
                placeholder="100000"
              />
              <Input
                label="Saved so far"
                prefixText="₹"
                keyboardType="numeric"
                value={goalSaved}
                onChangeText={setGoalSaved}
                placeholder="0"
              />
              <Input
                label="Monthly contribution"
                prefixText="₹"
                keyboardType="numeric"
                value={goalMonthly}
                onChangeText={setGoalMonthly}
                placeholder="3000"
              />
              <Input
                label="Target date"
                leftIcon="calendar-outline"
                value={goalDate}
                onChangeText={setGoalDate}
                placeholder="Dec 2027"
              />
              {!editingGoal ? (
                <View style={{ flexDirection: 'row', gap: 10 }}>
                  {GOAL_ICON_OPTIONS.map((opt, idx) => (
                    <Pressable
                      key={opt.icon}
                      onPress={() => setGoalIconIdx(idx)}
                      style={[
                        styles.catIcon,
                        {
                          backgroundColor: opt.softColor,
                          borderWidth: 2,
                          borderColor: goalIconIdx === idx ? opt.color : 'transparent',
                        },
                      ]}
                    >
                      <Ionicons name={opt.icon} size={20} color={opt.color} />
                    </Pressable>
                  ))}
                </View>
              ) : null}
              {goalError ? (
                <AppText variant="captionMedium" color="danger">
                  {goalError}
                </AppText>
              ) : null}
              <Button
                title={editingGoal ? 'Save Goal' : 'Create Goal'}
                variant="primary"
                size="lg"
                fullWidth
                onPress={handleSaveGoal}
              />
              {editingGoal ? (
                <Button
                  title="Delete Goal"
                  variant="danger"
                  size="md"
                  fullWidth
                  onPress={() => setConfirmDeleteGoalOpen(true)}
                />
              ) : null}
            </ScrollView>
          </View>
        </View>
      </Modal>

      <ConfirmDialog
        visible={confirmDeleteGoalOpen}
        title="Delete savings goal?"
        message={`Remove "${editingGoal?.title ?? 'this goal'}" and its ${formatINR(
          editingGoal?.savedAmount ?? 0
        )} progress? Monthly savings allocation will recalculate immediately.`}
        confirmLabel="Delete Goal"
        destructive
        icon="trash-outline"
        onConfirm={() => {
          if (editingGoal) deleteGoal(editingGoal.id);
          setConfirmDeleteGoalOpen(false);
          setGoalModal(false);
        }}
        onCancel={() => setConfirmDeleteGoalOpen(false)}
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
  segRow: {
    flexDirection: 'row',
    padding: 4,
    marginBottom: 16,
  },
  segBtn: {
    flex: 1,
    height: 40,
    borderRadius: 999,
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroCard: {
    padding: 20,
  },
  heroTop: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 10,
  },
  heroFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  catTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  catTitleGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
  },
  catIcon: {
    width: 42,
    height: 42,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
  },
  celebrateRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  goalActions: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(10, 22, 43, 0.45)',
    justifyContent: 'flex-end',
  },
  modalBackdropCenter: {
    flex: 1,
    backgroundColor: 'rgba(10, 22, 43, 0.45)',
    justifyContent: 'center',
    paddingHorizontal: 20,
  },
  dialogCard: {
    width: '100%',
    maxWidth: 420,
    alignSelf: 'center',
  },
  modalSheet: {
    maxHeight: '86%',
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 12,
    maxWidth: 540,
    width: '100%',
    alignSelf: 'center',
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  chipWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  catChip: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderWidth: 1,
  },
});
