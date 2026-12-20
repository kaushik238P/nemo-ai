import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Animated, {
  Easing,
  FadeIn,
  FadeInRight,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import {
  AppText,
  Badge,
  Button,
  Card,
  IconButton,
  Input,
  Screen,
} from '@/components';
import { useAppState } from '@/features/finance';
import { NemoCharacter } from '@/features/nemo';
import { useTheme } from '@/theme';
import { formatINR, triggerLightHaptic } from '@/utils';

const AGE_RANGES = ['18–24', '25–30', '31–40', '41–50', '50+'];
const EMPLOYMENT_OPTIONS = ['Salaried', 'Self-Employed', 'Student', 'Freelancer', 'Business'];
const INCOME_SOURCES = ['Salary', 'Freelance', 'Business', 'Investments', 'Family Support'];
const GOAL_OPTIONS = [
  'Emergency Fund',
  'Home Down Payment',
  'Travel & Trips',
  'Debt Freedom',
  'Higher Education',
  'Investments / SIP',
  'Tech Upgrade',
  'Retirement',
];
const CHALLENGE_OPTIONS = [
  'Dining out impulses',
  'Weekend spending',
  'Tracking subscriptions',
  'Irregular income',
  'Credit card bills',
  'No clear budget',
  'Saving consistently',
];

const VOICE_PROMPTS = [
  {
    step: 'Intro',
    nemo: "Hi! Tell me your name and what kind of work you do.",
    transcript: '“I’m Aarav, 26, working as a software engineer.”',
    summary: 'Name: Aarav • Age: 25–30 • Salaried',
  },
  {
    step: 'Income & Spending',
    nemo: 'Great! Roughly how much do you earn and spend each month?',
    transcript: '“I earn about ₹65,000 a month and spend around ₹38,500.”',
    summary: 'Income: ₹65,000 • Expenses: ₹38,500',
  },
  {
    step: 'Savings & Goals',
    nemo: 'Nice balance! Any savings right now, and what goal excites you most?',
    transcript: '“I’m saving ₹15,000 a month for an emergency fund and a Ladakh trip.”',
    summary: 'Savings: ₹15,000 • Goals: Emergency Fund, Travel',
  },
];

const TOTAL_STEPS = 6;

function WaveBar({ index, active }: { index: number; active: boolean }) {
  const { colors } = useTheme();
  const h = useSharedValue(10);

  useEffect(() => {
    if (active) {
      const peak = 18 + ((index * 13) % 28);
      h.value = withRepeat(
        withSequence(
          withTiming(peak, {
            duration: 340 + (index % 4) * 90,
            easing: Easing.inOut(Easing.sin),
          }),
          withTiming(8, {
            duration: 340 + (index % 3) * 85,
            easing: Easing.inOut(Easing.sin),
          })
        ),
        -1,
        true
      );
    } else {
      h.value = withTiming(8, { duration: 220 });
    }
  }, [active, h, index]);

  const animStyle = useAnimatedStyle(() => ({
    height: h.value,
  }));

  return (
    <Animated.View
      style={[
        styles.waveBar,
        {
          backgroundColor: index % 2 === 0 ? colors.primary : colors.lavenderLight,
        },
        animStyle,
      ]}
    />
  );
}

export default function OnboardingScreen() {
  const { colors, spacing, radii } = useTheme();
  const { user, completeOnboarding } = useAppState();

  const [mode, setMode] = useState<'manual' | 'voice'>('manual');
  const [step, setStep] = useState(0);

  // Manual form fields
  const [name, setName] = useState(user.name);
  const [ageRange, setAgeRange] = useState(user.ageRange);
  const [employment, setEmployment] = useState(user.employmentStatus);
  const [monthlyIncome, setMonthlyIncome] = useState(String(user.monthlyIncome));
  const [incomeSource, setIncomeSource] = useState(user.incomeSource);
  const [monthlyExpenses, setMonthlyExpenses] = useState(String(user.monthlyExpensesEstimate));
  const [currentSavings, setCurrentSavings] = useState(String(user.currentSavings));
  const [existingDebts, setExistingDebts] = useState(String(user.existingDebts));
  const [selectedGoals, setSelectedGoals] = useState<string[]>(user.goals);
  const [selectedChallenges, setSelectedChallenges] = useState<string[]>(user.challenges);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Voice mode state
  const [isListening, setIsListening] = useState(true);
  const [voiceIndex, setVoiceIndex] = useState(0);

  const toggleItem = (list: string[], setList: (v: string[]) => void, value: string) => {
    triggerLightHaptic();
    if (list.includes(value)) {
      setList(list.filter((item) => item !== value));
    } else {
      setList([...list, value]);
    }
  };

  const handleNext = () => {
    setErrorMsg(null);
    if (step === 0 && name.trim().length < 2) {
      setErrorMsg('Please enter your name so Nemo can greet you properly.');
      return;
    }
    if (step === 1 && (!monthlyIncome || Number.isNaN(Number(monthlyIncome)) || Number(monthlyIncome) <= 0)) {
      setErrorMsg('Enter a valid monthly income greater than ₹0.');
      return;
    }
    if (
      step === 2 &&
      (Number.isNaN(Number(monthlyExpenses)) || Number.isNaN(Number(currentSavings)))
    ) {
      setErrorMsg('Please enter numeric values for expenses and savings.');
      return;
    }
    if (step < TOTAL_STEPS - 1) {
      setStep((s) => s + 1);
      return;
    }
    completeOnboarding({
      name: name.trim(),
      ageRange,
      employmentStatus: employment,
      monthlyIncome: Number(monthlyIncome) || 65000,
      incomeSource,
      monthlyExpensesEstimate: Number(monthlyExpenses) || 38500,
      currentSavings: Number(currentSavings) || 15000,
      existingDebts: Number(existingDebts) || 0,
      goals: selectedGoals.length ? selectedGoals : ['Emergency Fund'],
      challenges: selectedChallenges,
      onboardingMode: mode,
    });
    router.replace('/(tabs)/home');
  };

  const handleBack = () => {
    setErrorMsg(null);
    if (mode === 'voice' && voiceIndex > 0) {
      setVoiceIndex((i) => i - 1);
      return;
    }
    if (step > 0) {
      setStep((s) => s - 1);
    } else {
      router.back();
    }
  };

  const handleApplyVoice = () => {
    completeOnboarding({
      name: 'Aarav Sharma',
      ageRange: '25–30',
      employmentStatus: 'Salaried',
      monthlyIncome: 65000,
      incomeSource: 'Software Engineer Salary',
      monthlyExpensesEstimate: 38500,
      currentSavings: 15000,
      existingDebts: 85000,
      goals: ['Emergency Fund', 'Travel & Trips'],
      challenges: ['Dining out impulses'],
      onboardingMode: 'voice',
    });
    router.replace('/(tabs)/home');
  };

  const progressPct =
    mode === 'manual'
      ? Math.round(((step + 1) / TOTAL_STEPS) * 100)
      : Math.round(((voiceIndex + 1) / VOICE_PROMPTS.length) * 100);

  const stepNemoState =
    step === 5 ? 'celebrating' : step === 3 ? 'thinking' : errorMsg ? 'concerned' : 'happy';

  const currentVoice = VOICE_PROMPTS[voiceIndex];

  const renderChip = (
    label: string,
    selected: boolean,
    onPress: () => void,
    tone: 'teal' | 'lavender' = 'teal'
  ) => (
    <Pressable
      key={label}
      onPress={onPress}
      style={[
        styles.chip,
        {
          borderRadius: radii.pill,
          backgroundColor: selected
            ? tone === 'teal'
              ? colors.primary
              : colors.lavender
            : colors.surface,
          borderColor: selected
            ? tone === 'teal'
              ? colors.primary
              : colors.lavender
            : colors.border,
        },
      ]}
    >
      <AppText
        variant="bodyMedium"
        color={selected ? colors.white : colors.textPrimary}
        style={{ fontSize: 13.5 }}
      >
        {label}
      </AppText>
    </Pressable>
  );

  return (
    <Screen scroll keyboardAvoiding edges={['top', 'bottom']}>
      <View style={styles.maxCol}>
        {/* Top Nav + Progress */}
        <View style={styles.topRow}>
          <IconButton
            icon="chevron-back"
            accessibilityLabel="Previous step"
            onPress={handleBack}
          />
          <View style={{ flex: 1, alignItems: 'center' }}>
            <AppText variant="captionMedium" color="textMuted">
              {mode === 'manual'
                ? `Step ${step + 1} of ${TOTAL_STEPS}`
                : `Voice Setup • ${voiceIndex + 1}/${VOICE_PROMPTS.length}`}
            </AppText>
          </View>
          <Pressable
            onPress={() => {
              completeOnboarding({});
              router.replace('/(tabs)/home');
            }}
            hitSlop={8}
          >
            <AppText variant="captionMedium" color="primary">
              Skip
            </AppText>
          </Pressable>
        </View>

        <View style={[styles.progressTrack, { backgroundColor: colors.surfaceMuted }]}>
          <View
            style={[
              styles.progressFill,
              {
                width: `${progressPct}%`,
                backgroundColor: mode === 'voice' ? colors.lavender : colors.primary,
              },
            ]}
          />
        </View>

        {/* Mode Switcher */}
        <View
          style={[
            styles.modeToggle,
            { backgroundColor: colors.surfaceMuted, borderRadius: radii.pill },
          ]}
        >
          <Pressable
            onPress={() => {
              triggerLightHaptic();
              setMode('manual');
            }}
            style={[
              styles.modeBtn,
              mode === 'manual' && { backgroundColor: colors.surface },
            ]}
          >
            <Ionicons
              name="create-outline"
              size={16}
              color={mode === 'manual' ? colors.textPrimary : colors.textMuted}
            />
            <AppText
              variant="label"
              color={mode === 'manual' ? 'textPrimary' : 'textMuted'}
            >
              Manual Setup
            </AppText>
          </Pressable>
          <Pressable
            onPress={() => {
              triggerLightHaptic();
              setMode('voice');
              setIsListening(true);
            }}
            style={[
              styles.modeBtn,
              mode === 'voice' && { backgroundColor: colors.navy },
            ]}
          >
            <Ionicons
              name="mic"
              size={16}
              color={mode === 'voice' ? colors.mint : colors.textMuted}
            />
            <AppText
              variant="label"
              color={mode === 'voice' ? 'white' : 'textMuted'}
            >
              Voice Guided
            </AppText>
          </Pressable>
        </View>

        {mode === 'voice' ? (
          /* ================= VOICE-GUIDED ONBOARDING ================= */
          <Animated.View key={`voice-${voiceIndex}`} entering={FadeIn.duration(380)}>
            <LinearGradient
              colors={['#0F1F3D', '#162C52', '#12404A']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={[styles.voiceStage, { borderRadius: radii.xxl }]}
            >
              <Badge
                label={isListening ? 'Listening live (Demo)' : 'Mic paused'}
                variant="teal"
              />

              <View style={{ marginVertical: spacing.lg }}>
                <NemoCharacter
                  state={isListening ? 'speaking' : 'idle'}
                  size={152}
                  showBackdrop
                  backdropColor="rgba(255,255,255,0.12)"
                  showPulseRing={isListening}
                />
              </View>

              <AppText
                variant="h3"
                color="textInverse"
                align="center"
                style={{ paddingHorizontal: spacing.sm }}
              >
                {currentVoice.nemo}
              </AppText>

              {/* Animated Waveform */}
              <View style={styles.waveRow}>
                {Array.from({ length: 13 }).map((_, idx) => (
                  <WaveBar key={idx} index={idx} active={isListening} />
                ))}
              </View>

              {/* Captured Transcript Bubble */}
              <View style={styles.transcriptCard}>
                <AppText variant="captionMedium" color="mint">
                  CAPTURED SAMPLE RESPONSE
                </AppText>
                <AppText
                  variant="bodyMedium"
                  color="textInverse"
                  style={{ marginTop: 4 }}
                >
                  {currentVoice.transcript}
                </AppText>
                <AppText
                  variant="caption"
                  color="textInverseMuted"
                  style={{ marginTop: 6 }}
                >
                  ✓ {currentVoice.summary}
                </AppText>
              </View>

              {/* Mic Control */}
              <Pressable
                onPress={() => {
                  triggerLightHaptic();
                  setIsListening((prev) => !prev);
                }}
                style={[
                  styles.micFab,
                  {
                    backgroundColor: isListening ? colors.primary : colors.lavender,
                  },
                ]}
              >
                <Ionicons
                  name={isListening ? 'mic' : 'mic-off'}
                  size={28}
                  color={colors.white}
                />
              </Pressable>
            </LinearGradient>

            <View style={{ marginTop: spacing.lg, gap: spacing.sm }}>
              {voiceIndex < VOICE_PROMPTS.length - 1 ? (
                <Button
                  title="Next Question"
                  variant="primary"
                  size="lg"
                  fullWidth
                  rightIcon={<Ionicons name="arrow-forward" size={18} color={colors.white} />}
                  onPress={() => setVoiceIndex((i) => i + 1)}
                />
              ) : (
                <Button
                  title="Apply & Open Dashboard"
                  variant="primary"
                  size="lg"
                  fullWidth
                  rightIcon={<Ionicons name="sparkles" size={18} color={colors.white} />}
                  onPress={handleApplyVoice}
                />
              )}
              <Button
                title="Switch to Manual Inputs"
                variant="outline"
                size="md"
                fullWidth
                onPress={() => setMode('manual')}
              />
            </View>
          </Animated.View>
        ) : (
          /* ================= MANUAL MULTI-STEP ONBOARDING ================= */
          <Animated.View key={`manual-${step}`} entering={FadeInRight.duration(280)}>
            <View style={styles.nemoHeader}>
              <NemoCharacter state={stepNemoState} size={86} showBackdrop />
              <View style={{ flex: 1 }}>
                <AppText variant="h2" color="navy">
                  {step === 0 && 'Let’s get to know you'}
                  {step === 1 && 'Your monthly income'}
                  {step === 2 && 'Expenses & savings'}
                  {step === 3 && 'Any existing debts?'}
                  {step === 4 && 'Pick your goals'}
                  {step === 5 && 'Biggest challenges'}
                </AppText>
                <AppText variant="body" color="textSecondary" style={{ marginTop: 2 }}>
                  {step === 0 && 'Help Nemo personalize your daily greetings and advice.'}
                  {step === 1 && 'Rough numbers are great — you can update anytime.'}
                  {step === 2 && 'Helps calculate your unallocated buffer and health score.'}
                  {step === 3 && 'Optional — track EMIs or loans cleanly later.'}
                  {step === 4 && 'Select everything you’d love to save toward.'}
                  {step === 5 && 'So Nemo focuses on nudges that actually matter.'}
                </AppText>
              </View>
            </View>

            <Card variant="elevated" padding="lg" style={{ gap: spacing.lg }}>
              {step === 0 && (
                <>
                  <Input
                    label="What should Nemo call you?"
                    leftIcon="person-outline"
                    value={name}
                    onChangeText={setName}
                    placeholder="Your name"
                  />
                  <View>
                    <AppText variant="label" style={{ marginBottom: spacing.sm }}>
                      Age range
                    </AppText>
                    <View style={styles.chipWrap}>
                      {AGE_RANGES.map((a) =>
                        renderChip(a, ageRange === a, () => setAgeRange(a))
                      )}
                    </View>
                  </View>
                  <View>
                    <AppText variant="label" style={{ marginBottom: spacing.sm }}>
                      Employment status
                    </AppText>
                    <View style={styles.chipWrap}>
                      {EMPLOYMENT_OPTIONS.map((e) =>
                        renderChip(e, employment === e, () => setEmployment(e), 'lavender')
                      )}
                    </View>
                  </View>
                </>
              )}

              {step === 1 && (
                <>
                  <Input
                    label="Monthly take-home income"
                    prefixText="₹"
                    value={monthlyIncome}
                    onChangeText={setMonthlyIncome}
                    keyboardType="numeric"
                    placeholder="65000"
                    helperText="Example sample: ₹65,000 / month"
                  />
                  <View>
                    <AppText variant="label" style={{ marginBottom: spacing.sm }}>
                      Primary income source
                    </AppText>
                    <View style={styles.chipWrap}>
                      {INCOME_SOURCES.map((s) =>
                        renderChip(s, incomeSource === s, () => setIncomeSource(s))
                      )}
                    </View>
                  </View>
                </>
              )}

              {step === 2 && (
                <>
                  <Input
                    label="Estimated monthly expenses"
                    prefixText="₹"
                    value={monthlyExpenses}
                    onChangeText={setMonthlyExpenses}
                    keyboardType="numeric"
                    placeholder="38500"
                    helperText="Rent, food, transport, bills & lifestyle"
                  />
                  <Input
                    label="Current monthly savings"
                    prefixText="₹"
                    value={currentSavings}
                    onChangeText={setCurrentSavings}
                    keyboardType="numeric"
                    placeholder="15000"
                  />
                  <Card variant="teal" padding="sm">
                    <View style={styles.previewRow}>
                      <AppText variant="captionMedium" color="primaryPressed">
                        Estimated unallocated buffer
                      </AppText>
                      <AppText variant="amountMedium" color="primaryPressed">
                        {formatINR(
                          Math.max(
                            0,
                            (Number(monthlyIncome) || 0) -
                              (Number(monthlyExpenses) || 0) -
                              (Number(currentSavings) || 0)
                          )
                        )}
                      </AppText>
                    </View>
                  </Card>
                </>
              )}

              {step === 3 && (
                <>
                  <Input
                    label="Existing loans or credit debt (optional)"
                    prefixText="₹"
                    value={existingDebts}
                    onChangeText={setExistingDebts}
                    keyboardType="numeric"
                    placeholder="0"
                    helperText="Enter 0 if you’re currently debt-free."
                  />
                  <Card variant="lavender" padding="md">
                    <View style={styles.previewRow}>
                      <Ionicons name="shield-checkmark" size={20} color={colors.lavender} />
                      <AppText variant="caption" color="textSecondary" style={{ flex: 1 }}>
                        Debt numbers stay private inside your profile and help Nemo
                        calculate safer purchase affordability.
                      </AppText>
                    </View>
                  </Card>
                </>
              )}

              {step === 4 && (
                <View style={styles.chipWrap}>
                  {GOAL_OPTIONS.map((g) =>
                    renderChip(
                      g,
                      selectedGoals.includes(g),
                      () => toggleItem(selectedGoals, setSelectedGoals, g),
                      'teal'
                    )
                  )}
                </View>
              )}

              {step === 5 && (
                <>
                  <View style={styles.chipWrap}>
                    {CHALLENGE_OPTIONS.map((c) =>
                      renderChip(
                        c,
                        selectedChallenges.includes(c),
                        () => toggleItem(selectedChallenges, setSelectedChallenges, c),
                        'lavender'
                      )
                    )}
                  </View>
                  <Card variant="soft" padding="md" style={{ gap: 6 }}>
                    <AppText variant="overline" color="textMuted">
                      Quick Snapshot
                    </AppText>
                    <AppText variant="bodyMedium" color="textPrimary">
                      {name} • {employment} • {formatINR(Number(monthlyIncome) || 0)}/mo
                    </AppText>
                    <AppText variant="caption" color="textSecondary">
                      Expenses {formatINR(Number(monthlyExpenses) || 0)} • Savings{' '}
                      {formatINR(Number(currentSavings) || 0)} • {selectedGoals.length} goals
                    </AppText>
                  </Card>
                </>
              )}

              {errorMsg ? (
                <AppText variant="captionMedium" color="danger">
                  {errorMsg}
                </AppText>
              ) : null}
            </Card>

            <View style={[styles.navFooter, { marginTop: spacing.xl }]}>
              <Button
                title="Back"
                variant="outline"
                size="lg"
                onPress={handleBack}
                style={{ flex: 0.42 }}
              />
              <Button
                title={step === TOTAL_STEPS - 1 ? 'Launch Dashboard' : 'Continue'}
                variant="primary"
                size="lg"
                rightIcon={
                  <Ionicons
                    name={step === TOTAL_STEPS - 1 ? 'sparkles' : 'arrow-forward'}
                    size={18}
                    color={colors.white}
                  />
                }
                onPress={handleNext}
                style={{ flex: 1 }}
              />
            </View>
          </Animated.View>
        )}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  maxCol: {
    flex: 1,
    maxWidth: 480,
    width: '100%',
    alignSelf: 'center',
    paddingBottom: 28,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  progressTrack: {
    height: 6,
    borderRadius: 999,
    overflow: 'hidden',
    marginBottom: 16,
  },
  progressFill: {
    height: '100%',
    borderRadius: 999,
  },
  modeToggle: {
    flexDirection: 'row',
    padding: 4,
    marginBottom: 20,
  },
  modeBtn: {
    flex: 1,
    height: 40,
    borderRadius: 999,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  nemoHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 18,
  },
  chipWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderWidth: 1,
  },
  previewRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  navFooter: {
    flexDirection: 'row',
    gap: 12,
  },
  voiceStage: {
    padding: 22,
    alignItems: 'center',
  },
  waveRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
    height: 50,
    marginVertical: 16,
  },
  waveBar: {
    width: 5,
    borderRadius: 999,
  },
  transcriptCard: {
    width: '100%',
    backgroundColor: 'rgba(255,255,255,0.09)',
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.12)',
    marginBottom: 20,
  },
  micFab: {
    width: 64,
    height: 64,
    borderRadius: 32,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 4,
    borderColor: 'rgba(255,255,255,0.2)',
  },
});
