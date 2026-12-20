import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import React from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import Animated, { FadeInDown, FadeInUp } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AppText, Badge, Button, Card } from '@/components';
import { NemoCharacter } from '@/features/nemo';
import { useTheme } from '@/theme';

const HIGHLIGHTS = [
  {
    icon: 'analytics-outline' as const,
    color: '#0D9488',
    bg: '#ECFBF6',
    title: 'Clear Spending Insights',
    desc: 'See where every rupee goes across rent, food, travel & bills.',
  },
  {
    icon: 'shield-checkmark-outline' as const,
    color: '#7364E6',
    bg: '#F5F3FE',
    title: 'Smart Budgets & Goals',
    desc: 'Stay ahead of monthly limits and grow savings effortlessly.',
  },
  {
    icon: 'chatbubbles-outline' as const,
    color: '#0F1F3D',
    bg: '#EAEEF5',
    title: 'Ask Nemo Anything',
    desc: 'Instant, plain-language guidance tailored to your real numbers.',
  },
];

export default function WelcomeScreen() {
  const { colors, spacing, radii, shadows } = useTheme();

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]}>
      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
      >
        {/* Top brand bar */}
        <Animated.View entering={FadeInDown.duration(380)} style={styles.topBar}>
          <View style={styles.brandRow}>
            <View style={[styles.miniMark, { backgroundColor: colors.navy }]}>
              <Ionicons name="sparkles" size={14} color={colors.mint} />
            </View>
            <AppText variant="h3" color="navy">
              Nemo AI
            </AppText>
          </View>
          <Badge label="INR Ready" variant="mint" />
        </Animated.View>

        {/* Hero Visual Stage */}
        <Animated.View
          entering={FadeInDown.delay(90).duration(500)}
          style={{ marginTop: spacing.lg }}
        >
          <LinearGradient
            colors={['#ECFBF6', '#F4F1FC', '#FBF9F5']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={[
              styles.stage,
              {
                borderRadius: radii.xxl,
                borderColor: colors.borderSubtle,
              },
              shadows.sm,
            ]}
          >
            {/* Floating metric chips around Nemo */}
            <View
              style={[
                styles.floatChipLeft,
                { backgroundColor: colors.surface, borderRadius: radii.lg },
                shadows.sm,
              ]}
            >
              <AppText variant="caption" color="textMuted">
                Monthly Savings
              </AppText>
              <AppText variant="amountMedium" color="success">
                ₹15,000
              </AppText>
            </View>

            <View
              style={[
                styles.floatChipRight,
                { backgroundColor: colors.navy, borderRadius: radii.lg },
                shadows.md,
              ]}
            >
              <AppText variant="caption" color="textInverseMuted">
                Health Score
              </AppText>
              <AppText variant="amountMedium" color="mint">
                84 / 100
              </AppText>
            </View>

            <NemoCharacter
              state="idle"
              size={168}
              showBackdrop
              backdropColor="rgba(255,255,255,0.66)"
            />

            <View style={[styles.captionPill, { backgroundColor: 'rgba(255,255,255,0.88)' }]}>
              <Ionicons name="information-circle-outline" size={13} color={colors.textMuted} />
              <AppText variant="caption" color="textMuted">
                Sample preview figures
              </AppText>
            </View>
          </LinearGradient>
        </Animated.View>

        {/* Copy */}
        <Animated.View
          entering={FadeInUp.delay(160).duration(480)}
          style={{ marginTop: spacing.xl }}
        >
          <AppText variant="h1" color="navy" style={{ fontSize: 30, lineHeight: 37 }}>
            Money clarity, without the spreadsheet stress.
          </AppText>
          <AppText
            variant="bodyLarge"
            color="textSecondary"
            style={{ marginTop: spacing.sm }}
          >
            Meet Nemo — a calm, intelligent companion built to help you track
            spending, hit savings goals, and make confident choices every day.
          </AppText>
        </Animated.View>

        {/* Value Props */}
        <Animated.View
          entering={FadeInUp.delay(240).duration(480)}
          style={{ marginTop: spacing.lg, gap: spacing.sm + 2 }}
        >
          {HIGHLIGHTS.map((item) => (
            <Card key={item.title} variant="elevated" padding="sm">
              <View style={styles.featureRow}>
                <View
                  style={[
                    styles.featureIcon,
                    { backgroundColor: item.bg, borderRadius: radii.md },
                  ]}
                >
                  <Ionicons name={item.icon} size={20} color={item.color} />
                </View>
                <View style={{ flex: 1 }}>
                  <AppText variant="bodySemiBold" color="textPrimary">
                    {item.title}
                  </AppText>
                  <AppText variant="caption" color="textSecondary" style={{ marginTop: 1 }}>
                    {item.desc}
                  </AppText>
                </View>
              </View>
            </Card>
          ))}
        </Animated.View>

        {/* CTAs */}
        <Animated.View
          entering={FadeInUp.delay(320).duration(460)}
          style={{ marginTop: spacing.xl, gap: spacing.md }}
        >
          <Button
            title="Get Started Free"
            variant="primary"
            size="lg"
            fullWidth
            rightIcon={<Ionicons name="arrow-forward" size={18} color={colors.white} />}
            onPress={() => router.push('/auth/signup')}
          />
          <Button
            title="I already have an account • Log In"
            variant="outline"
            size="lg"
            fullWidth
            onPress={() => router.push('/auth/login')}
          />
          <Button
            title="Explore Prototype Dashboard"
            variant="ghost"
            size="sm"
            fullWidth
            onPress={() => router.replace('/(tabs)/home')}
          />
        </Animated.View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
  },
  scroll: {
    flexGrow: 1,
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 28,
    maxWidth: 520,
    width: '100%',
    alignSelf: 'center',
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  miniMark: {
    width: 30,
    height: 30,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stage: {
    minHeight: 256,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 22,
    overflow: 'hidden',
  },
  floatChipLeft: {
    position: 'absolute',
    top: 18,
    left: 14,
    paddingHorizontal: 12,
    paddingVertical: 8,
    zIndex: 2,
  },
  floatChipRight: {
    position: 'absolute',
    bottom: 44,
    right: 14,
    paddingHorizontal: 12,
    paddingVertical: 8,
    zIndex: 2,
  },
  captionPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    marginTop: 4,
  },
  featureRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  featureIcon: {
    width: 42,
    height: 42,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
