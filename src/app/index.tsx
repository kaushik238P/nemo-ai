import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import React, { useEffect } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Animated, {
  Easing,
  FadeIn,
  FadeInUp,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AppText } from '@/components';
import { useAppState } from '@/features/finance';
import { NemoCharacter } from '@/features/nemo';
import { useTheme } from '@/theme';

export default function SplashRoute() {
  const { colors, spacing } = useTheme();
  const { isHydrated, isAuthenticated, hasCompletedOnboarding } = useAppState();
  const progress = useSharedValue(0);
  const orbScale = useSharedValue(0.9);

  const targetRoute =
    isAuthenticated && hasCompletedOnboarding
      ? '/(tabs)/home'
      : isAuthenticated
        ? '/onboarding'
        : '/welcome';

  useEffect(() => {
    orbScale.value = withRepeat(
      withSequence(
        withTiming(1.06, { duration: 1900, easing: Easing.inOut(Easing.sin) }),
        withTiming(0.94, { duration: 1900, easing: Easing.inOut(Easing.sin) })
      ),
      -1,
      true
    );

    progress.value = withDelay(
      180,
      withTiming(1, { duration: 1650, easing: Easing.inOut(Easing.cubic) })
    );
  }, [orbScale, progress]);

  useEffect(() => {
    if (!isHydrated) return;
    const timer = setTimeout(() => {
      router.replace(targetRoute);
    }, 1850);

    return () => clearTimeout(timer);
  }, [isHydrated, targetRoute]);

  const orbStyle = useAnimatedStyle(() => ({
    transform: [{ scale: orbScale.value }],
  }));

  const barStyle = useAnimatedStyle(() => ({
    width: `${Math.round(progress.value * 100)}%`,
  }));

  return (
    <LinearGradient
      colors={['#FBF9F5', '#EFFAF6', '#F4F1FC']}
      locations={[0, 0.58, 1]}
      style={styles.gradient}
    >
      <SafeAreaView style={styles.safe}>
        <Pressable
          style={styles.container}
          onPress={() => {
            if (isHydrated) router.replace(targetRoute);
          }}
          accessibilityRole="button"
          accessibilityLabel="Continue to Nemo AI"
        >
          {/* Ambient soft halo rings */}
          <Animated.View
            style={[
              styles.haloOuter,
              { backgroundColor: 'rgba(13, 148, 136, 0.06)' },
              orbStyle,
            ]}
          />
          <Animated.View
            style={[
              styles.haloInner,
              { backgroundColor: 'rgba(115, 100, 230, 0.08)' },
              orbStyle,
            ]}
          />

          {/* Official Nemo Character */}
          <Animated.View
            entering={FadeIn.duration(520)}
            style={styles.heroWrap}
          >
            <NemoCharacter
              state="happy"
              size={188}
              showBackdrop
              backdropColor="rgba(255,255,255,0.72)"
            />
          </Animated.View>

          {/* Wordmark + tagline */}
          <Animated.View
            entering={FadeInUp.delay(200).duration(540)}
            style={[styles.brandBlock, { marginTop: spacing.xl }]}
          >
            <View style={[styles.pillTag, { backgroundColor: colors.primaryMuted }]}>
              <View style={[styles.dot, { backgroundColor: colors.primary }]} />
              <AppText variant="overline" color="primaryPressed">
                Smart Personal Finance
              </AppText>
            </View>

            <AppText
              variant="display"
              color="navy"
              align="center"
              style={{ marginTop: spacing.md, fontSize: 42, lineHeight: 48 }}
            >
              Nemo AI
            </AppText>
            <AppText
              variant="bodyLarge"
              color="textSecondary"
              align="center"
              style={{ marginTop: spacing.xs, maxWidth: 270 }}
            >
              Your Personal Financial Companion
            </AppText>
          </Animated.View>

          {/* Minimal loading bar */}
          <Animated.View
            entering={FadeIn.delay(350).duration(420)}
            style={[styles.footer, { bottom: spacing.xxl }]}
          >
            <View
              style={[
                styles.track,
                { backgroundColor: 'rgba(15, 31, 61, 0.08)' },
              ]}
            >
              <Animated.View
                style={[
                  styles.fill,
                  { backgroundColor: colors.primary },
                  barStyle,
                ]}
              />
            </View>
            <AppText variant="caption" color="textMuted" style={{ marginTop: spacing.sm }}>
              Tap anywhere to skip
            </AppText>
          </Animated.View>
        </Pressable>
      </SafeAreaView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  gradient: {
    flex: 1,
  },
  safe: {
    flex: 1,
  },
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 28,
  },
  haloOuter: {
    position: 'absolute',
    width: 340,
    height: 340,
    borderRadius: 170,
  },
  haloInner: {
    position: 'absolute',
    width: 260,
    height: 260,
    borderRadius: 130,
  },
  heroWrap: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  brandBlock: {
    alignItems: 'center',
  },
  pillTag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  footer: {
    position: 'absolute',
    alignItems: 'center',
    width: '100%',
  },
  track: {
    width: 156,
    height: 5,
    borderRadius: 999,
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
    borderRadius: 999,
  },
});
