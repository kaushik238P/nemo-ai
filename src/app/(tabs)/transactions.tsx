import { Ionicons } from '@expo/vector-icons';
import React, { useMemo, useState } from 'react';
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';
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
import {
  CATEGORY_META,
  ExpenseCategory,
  IncomeCategory,
  Transaction,
  TransactionCategory,
  TransactionType,
  useAppState,
} from '@/features/finance';
import { NemoCharacter } from '@/features/nemo';
import { useTheme } from '@/theme';
import { formatINR, triggerLightHaptic } from '@/utils';

const EXPENSE_CATS: ExpenseCategory[] = [
  'Housing',
  'Food & Dining',
  'Transport',
  'Utilities',
  'Shopping',
  'Health',
  'Entertainment',
  'Subscriptions',
];
const INCOME_CATS: IncomeCategory[] = ['Salary', 'Freelance', 'Dividends', 'Bonus', 'Other'];

const DATE_FILTERS = [
  { id: 'all', label: 'All Dec' },
  { id: 'recent', label: 'Last 7d' },
  { id: 'mid', label: 'Dec 8–14' },
  { id: 'early', label: 'Dec 1–7' },
] as const;

type DateFilterId = (typeof DATE_FILTERS)[number]['id'];

export default function TransactionsScreen() {
  const { colors, spacing, radii } = useTheme();
  const { transactions, summary, addTransaction, updateTransaction, deleteTransaction } =
    useAppState();

  const [tab, setTab] = useState<'all' | 'expense' | 'income'>('all');
  const [search, setSearch] = useState('');
  const [dateFilter, setDateFilter] = useState<DateFilterId>('all');

  // Add / Edit modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [editingTx, setEditingTx] = useState<Transaction | null>(null);
  const [formType, setFormType] = useState<TransactionType>('expense');
  const [formTitle, setFormTitle] = useState('');
  const [formMerchant, setFormMerchant] = useState('');
  const [formAmount, setFormAmount] = useState('');
  const [formCategory, setFormCategory] = useState<TransactionCategory>('Food & Dining');
  const [formDate, setFormDate] = useState('2026-12-19');
  const [formNote, setFormNote] = useState('');
  const [formError, setFormError] = useState<string | null>(null);
  const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false);

  const openAddModal = () => {
    setEditingTx(null);
    setFormType('expense');
    setFormTitle('');
    setFormMerchant('');
    setFormAmount('');
    setFormCategory('Food & Dining');
    setFormDate('2026-12-19');
    setFormNote('');
    setFormError(null);
    setModalOpen(true);
  };

  const openEditModal = (tx: Transaction) => {
    setEditingTx(tx);
    setFormType(tx.type);
    setFormTitle(tx.title);
    setFormMerchant(tx.merchant);
    setFormAmount(String(tx.amount));
    setFormCategory(tx.category);
    setFormDate(tx.date);
    setFormNote(tx.note ?? '');
    setFormError(null);
    setModalOpen(true);
  };

  const handleSave = () => {
    const parsedAmount = Number(formAmount);
    if (formTitle.trim().length < 2) {
      setFormError('Enter a short title (at least 2 characters).');
      return;
    }
    if (!formAmount || Number.isNaN(parsedAmount) || parsedAmount <= 0) {
      setFormError('Enter a valid amount greater than ₹0.');
      return;
    }
    if (editingTx) {
      updateTransaction(editingTx.id, {
        type: formType,
        title: formTitle.trim(),
        merchant: formMerchant.trim() || formTitle.trim(),
        amount: parsedAmount,
        category: formCategory,
        date: formDate.trim() || '2026-12-19',
        note: formNote.trim() || undefined,
      });
    } else {
      addTransaction({
        type: formType,
        title: formTitle.trim(),
        merchant: formMerchant.trim() || formTitle.trim(),
        amount: parsedAmount,
        category: formCategory,
        date: formDate.trim() || '2026-12-19',
        note: formNote.trim() || undefined,
        source: 'actual',
      });
    }
    setModalOpen(false);
  };

  const handleDelete = () => {
    if (!editingTx) return;
    setConfirmDeleteOpen(true);
  };

  const confirmDelete = () => {
    if (!editingTx) return;
    deleteTransaction(editingTx.id);
    setConfirmDeleteOpen(false);
    setModalOpen(false);
  };

  const filtered = useMemo(() => {
    return transactions
      .filter((tx) => {
        if (tab !== 'all' && tx.type !== tab) return false;
        const q = search.trim().toLowerCase();
        if (
          q &&
          !tx.title.toLowerCase().includes(q) &&
          !tx.merchant.toLowerCase().includes(q) &&
          !tx.category.toLowerCase().includes(q)
        ) {
          return false;
        }
        const day = Number(tx.date.slice(8, 10));
        if (dateFilter === 'recent' && day < 15) return false;
        if (dateFilter === 'mid' && (day < 8 || day > 14)) return false;
        if (dateFilter === 'early' && day > 7) return false;
        return true;
      })
      .sort((a, b) => b.date.localeCompare(a.date));
  }, [transactions, tab, search, dateFilter]);

  const categoriesForType: TransactionCategory[] =
    formType === 'expense' ? EXPENSE_CATS : INCOME_CATS;

  return (
    <Screen scroll withTabBarInset>
      <View style={styles.maxCol}>
        <Header
          subtitle="Income & Expenses"
          title="Transactions"
          right={
            <Button
              title="Add"
              variant="primary"
              size="sm"
              leftIcon={<Ionicons name="add" size={16} color={colors.white} />}
              onPress={openAddModal}
            />
          }
        />

        {/* Summary Strip */}
        <Animated.View entering={FadeInDown.duration(360)} style={styles.summaryRow}>
          <Card variant="teal" padding="sm" style={styles.summaryCard}>
            <AppText variant="caption" color="primaryPressed">
              Income
            </AppText>
            <AppText variant="amountMedium" color="success" style={{ marginTop: 2 }}>
              {formatINR(summary.totalIncome)}
            </AppText>
          </Card>
          <Card variant="elevated" padding="sm" style={styles.summaryCard}>
            <AppText variant="caption" color="textMuted">
              Expenses
            </AppText>
            <AppText variant="amountMedium" color="navy" style={{ marginTop: 2 }}>
              {formatINR(summary.totalExpenses)}
            </AppText>
          </Card>
        </Animated.View>

        {/* Segmented Tabs */}
        <View
          style={[
            styles.segRow,
            { backgroundColor: colors.surfaceMuted, borderRadius: radii.pill },
          ]}
        >
          {(['all', 'expense', 'income'] as const).map((item) => {
            const active = tab === item;
            return (
              <Pressable
                key={item}
                onPress={() => {
                  triggerLightHaptic();
                  setTab(item);
                }}
                style={[styles.segBtn, active && { backgroundColor: colors.surface }]}
              >
                <AppText
                  variant="label"
                  color={active ? 'textPrimary' : 'textMuted'}
                >
                  {item === 'all' ? 'All' : item === 'expense' ? 'Expenses' : 'Income'}
                </AppText>
              </Pressable>
            );
          })}
        </View>

        {/* Search */}
        <View style={{ marginBottom: spacing.sm }}>
          <Input
            leftIcon="search-outline"
            placeholder="Search merchant, title or category"
            value={search}
            onChangeText={setSearch}
            rightIcon={search ? 'close-circle' : undefined}
            onRightIconPress={() => setSearch('')}
          />
        </View>

        {/* Date Filter Pills */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ gap: 8, marginBottom: spacing.lg }}
        >
          {DATE_FILTERS.map((f) => {
            const active = dateFilter === f.id;
            return (
              <Pressable
                key={f.id}
                onPress={() => {
                  triggerLightHaptic();
                  setDateFilter(f.id);
                }}
                style={[
                  styles.filterPill,
                  {
                    backgroundColor: active ? colors.navy : colors.surface,
                    borderColor: active ? colors.navy : colors.border,
                    borderRadius: radii.pill,
                  },
                ]}
              >
                <AppText
                  variant="captionMedium"
                  color={active ? 'white' : 'textSecondary'}
                >
                  {f.label}
                </AppText>
              </Pressable>
            );
          })}
        </ScrollView>

        {/* List */}
        {filtered.length === 0 ? (
          <Card variant="elevated" padding="lg" style={styles.emptyCard}>
            <NemoCharacter state="thinking" size={112} showBackdrop />
            <AppText variant="h3" color="navy" style={{ marginTop: spacing.md }}>
              No matching transactions
            </AppText>
            <AppText
              variant="body"
              color="textSecondary"
              align="center"
              style={{ marginTop: 4, marginBottom: spacing.md }}
            >
              Try clearing your filters or log a new income or expense.
            </AppText>
            <Button
              title="Reset Filters"
              variant="soft"
              size="sm"
              onPress={() => {
                setSearch('');
                setDateFilter('all');
                setTab('all');
              }}
            />
          </Card>
        ) : (
          <Card variant="elevated" padding="none">
            {filtered.map((tx, idx) => {
              const meta = CATEGORY_META[tx.category];
              const isIncome = tx.type === 'income';
              return (
                <Pressable
                  key={tx.id}
                  onPress={() => openEditModal(tx)}
                  style={[
                    styles.txRow,
                    idx < filtered.length - 1 && {
                      borderBottomWidth: 1,
                      borderBottomColor: colors.borderSubtle,
                    },
                  ]}
                >
                  <View style={[styles.catIcon, { backgroundColor: meta.softColor }]}>
                    <Ionicons name={meta.icon} size={19} color={meta.color} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <AppText variant="bodySemiBold" color="textPrimary" numberOfLines={1}>
                      {tx.title}
                    </AppText>
                    <View style={styles.metaLine}>
                      <AppText variant="caption" color="textMuted" numberOfLines={1}>
                        {tx.category} • {tx.date}
                      </AppText>
                      {tx.source === 'actual' ? (
                        <Badge label="Added" variant="teal" style={{ paddingVertical: 1, paddingHorizontal: 6 }} />
                      ) : null}
                    </View>
                  </View>
                  <View style={{ alignItems: 'flex-end' }}>
                    <AppText
                      variant="amountMedium"
                      color={isIncome ? 'success' : 'textPrimary'}
                    >
                      {isIncome ? '+' : '-'}
                      {formatINR(tx.amount)}
                    </AppText>
                    <AppText variant="caption" color="textMuted" style={{ fontSize: 10 }}>
                      Tap to edit
                    </AppText>
                  </View>
                </Pressable>
              );
            })}
          </Card>
        )}
      </View>

      {/* Add / Edit Transaction Modal */}
      <Modal
        visible={modalOpen}
        animationType="slide"
        transparent
        onRequestClose={() => setModalOpen(false)}
      >
        <View style={styles.modalBackdrop}>
          <View style={[styles.modalSheet, { backgroundColor: colors.background }]}>
            <View style={styles.modalHeader}>
              <AppText variant="h2" color="navy">
                {editingTx ? 'Edit Transaction' : 'New Transaction'}
              </AppText>
              <IconButton
                icon="close"
                variant="soft"
                size="sm"
                accessibilityLabel="Close"
                onPress={() => setModalOpen(false)}
              />
            </View>

            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ gap: spacing.base, paddingBottom: 20 }}>
              {/* Type Toggle */}
              <View
                style={[
                  styles.segRow,
                  { backgroundColor: colors.surfaceMuted, borderRadius: radii.pill, marginBottom: 0 },
                ]}
              >
                {(['expense', 'income'] as const).map((t) => {
                  const active = formType === t;
                  return (
                    <Pressable
                      key={t}
                      onPress={() => {
                        setFormType(t);
                        setFormCategory(t === 'expense' ? 'Food & Dining' : 'Salary');
                      }}
                      style={[styles.segBtn, active && { backgroundColor: colors.surface }]}
                    >
                      <AppText
                        variant="label"
                        color={active ? (t === 'income' ? 'success' : 'navy') : 'textMuted'}
                      >
                        {t === 'expense' ? 'Expense' : 'Income'}
                      </AppText>
                    </Pressable>
                  );
                })}
              </View>

              <Input
                label="Amount"
                prefixText="₹"
                keyboardType="numeric"
                value={formAmount}
                onChangeText={setFormAmount}
                placeholder="0"
              />

              <Input
                label="Title"
                value={formTitle}
                onChangeText={setFormTitle}
                placeholder={formType === 'expense' ? 'e.g. Coffee & Snacks' : 'e.g. Freelance Bonus'}
              />

              <Input
                label="Merchant / Source (optional)"
                value={formMerchant}
                onChangeText={setFormMerchant}
                placeholder="e.g. Swiggy, Infosys"
              />

              <View>
                <AppText variant="label" style={{ marginBottom: spacing.xs + 2 }}>
                  Category
                </AppText>
                <View style={styles.chipWrap}>
                  {categoriesForType.map((cat) => {
                    const active = formCategory === cat;
                    return (
                      <Pressable
                        key={cat}
                        onPress={() => setFormCategory(cat)}
                        style={[
                          styles.catChip,
                          {
                            backgroundColor: active ? colors.primary : colors.surface,
                            borderColor: active ? colors.primary : colors.border,
                            borderRadius: radii.pill,
                          },
                        ]}
                      >
                        <AppText
                          variant="captionMedium"
                          color={active ? 'white' : 'textPrimary'}
                        >
                          {cat}
                        </AppText>
                      </Pressable>
                    );
                  })}
                </View>
              </View>

              <Input
                label="Date (YYYY-MM-DD)"
                leftIcon="calendar-outline"
                value={formDate}
                onChangeText={setFormDate}
                placeholder="2026-12-19"
              />

              <Input
                label="Note (optional)"
                value={formNote}
                onChangeText={setFormNote}
                placeholder="Add any context"
              />

              {formError ? (
                <AppText variant="captionMedium" color="danger">
                  {formError}
                </AppText>
              ) : null}

              {editingTx ? (
                <Button
                  title="Delete Transaction"
                  variant="danger"
                  size="md"
                  fullWidth
                  leftIcon={<Ionicons name="trash-outline" size={17} color={colors.white} />}
                  onPress={handleDelete}
                />
              ) : null}
            </ScrollView>

            <View style={{ paddingTop: 12, paddingBottom: 8, borderTopWidth: 1, borderTopColor: colors.borderSubtle }}>
              <Button
                title={editingTx ? 'Save Changes' : 'Add Transaction'}
                variant="primary"
                size="lg"
                fullWidth
                onPress={handleSave}
              />
            </View>
          </View>
        </View>
      </Modal>

      <ConfirmDialog
        visible={confirmDeleteOpen}
        title="Delete transaction?"
        message={`This will remove "${editingTx?.title ?? 'this transaction'}" and recalculate your dashboard balances and budgets immediately.`}
        confirmLabel="Delete"
        destructive
        icon="trash-outline"
        onConfirm={confirmDelete}
        onCancel={() => setConfirmDeleteOpen(false)}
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
  summaryRow: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 14,
  },
  summaryCard: {
    flex: 1,
  },
  segRow: {
    flexDirection: 'row',
    padding: 4,
    marginBottom: 14,
  },
  segBtn: {
    flex: 1,
    height: 38,
    borderRadius: 999,
    alignItems: 'center',
    justifyContent: 'center',
  },
  filterPill: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderWidth: 1,
  },
  emptyCard: {
    alignItems: 'center',
  },
  txRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 16,
    paddingVertical: 13,
  },
  catIcon: {
    width: 42,
    height: 42,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
  },
  metaLine: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 2,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(10, 22, 43, 0.45)',
    justifyContent: 'flex-end',
  },
  modalSheet: {
    maxHeight: '88%',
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
