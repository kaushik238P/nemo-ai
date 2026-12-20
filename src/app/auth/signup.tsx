import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import React, { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Animated, { FadeInDown, FadeInUp } from 'react-native-reanimated';
import { AppText, Button, Card, Header, Input, Screen } from '@/components';
import { useAppState } from '@/features/finance';
import { NemoCharacter } from '@/features/nemo';
import { useTheme } from '@/theme';

export default function SignupScreen() {
  const { colors, spacing } = useTheme();
  const { signup } = useAppState();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [errors, setErrors] = useState<{
    name?: string;
    email?: string;
    password?: string;
    confirm?: string;
  }>({});
  const [isLoading, setIsLoading] = useState(false);

  const validate = () => {
    const next: typeof errors = {};
    if (name.trim().length < 2) next.name = 'Enter your full name';
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      next.email = 'Enter a valid email address';
    }
    if (password.length < 6) {
      next.password = 'Use at least 6 characters';
    }
    if (confirmPassword !== password) {
      next.confirm = 'Passwords do not match';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSignup = () => {
    if (!validate()) return;
    setIsLoading(true);
    setTimeout(() => {
      signup(name, email);
      setIsLoading(false);
      router.push('/onboarding');
    }, 800);
  };

  const hasError = Boolean(errors.name || errors.email || errors.password || errors.confirm);

  return (
    <Screen scroll keyboardAvoiding edges={['top', 'bottom']}>
      <View style={styles.maxCol}>
        <Header title="" showBack />

        <Animated.View entering={FadeInDown.duration(380)} style={styles.hero}>
          <NemoCharacter
            state={isLoading ? 'thinking' : hasError ? 'concerned' : 'happy'}
            size={104}
            showBackdrop
          />
          <AppText variant="h1" color="navy" style={{ marginTop: spacing.md }}>
            Create your account
          </AppText>
          <AppText
            variant="body"
            color="textSecondary"
            align="center"
            style={{ marginTop: spacing.xs, maxWidth: 290 }}
          >
            Next, Nemo will help personalize your plan in under 2 minutes.
          </AppText>
        </Animated.View>

        <Animated.View entering={FadeInUp.delay(100).duration(420)}>
          <Card variant="elevated" padding="lg" style={{ gap: spacing.base }}>
            <Input
              label="Full name"
              leftIcon="person-outline"
              value={name}
              onChangeText={(t) => {
                setName(t);
                if (errors.name) setErrors((p) => ({ ...p, name: undefined }));
              }}
              placeholder="e.g. Aarav Sharma"
              error={errors.name}
            />

            <Input
              label="Email address"
              leftIcon="mail-outline"
              value={email}
              onChangeText={(t) => {
                setEmail(t);
                if (errors.email) setErrors((p) => ({ ...p, email: undefined }));
              }}
              placeholder="you@example.com"
              keyboardType="email-address"
              autoCapitalize="none"
              error={errors.email}
            />

            <Input
              label="Password"
              leftIcon="lock-closed-outline"
              isPassword
              value={password}
              onChangeText={(t) => {
                setPassword(t);
                if (errors.password) setErrors((p) => ({ ...p, password: undefined }));
              }}
              placeholder="Minimum 6 characters"
              autoCapitalize="none"
              error={errors.password}
            />

            <Input
              label="Confirm password"
              leftIcon="shield-checkmark-outline"
              isPassword
              value={confirmPassword}
              onChangeText={(t) => {
                setConfirmPassword(t);
                if (errors.confirm) setErrors((p) => ({ ...p, confirm: undefined }));
              }}
              placeholder="Re-enter password"
              autoCapitalize="none"
              error={errors.confirm}
            />

            <Button
              title="Continue to Setup"
              variant="primary"
              size="lg"
              fullWidth
              loading={isLoading}
              rightIcon={<Ionicons name="arrow-forward" size={18} color={colors.white} />}
              onPress={handleSignup}
            />

            <AppText variant="caption" color="textMuted" align="center">
              Frontend prototype • No real credentials are sent anywhere.
            </AppText>
          </Card>

          <View style={[styles.footerRow, { marginTop: spacing.xl }]}>
            <AppText variant="body" color="textSecondary">
              Already have an account?{' '}
            </AppText>
            <Pressable onPress={() => router.replace('/auth/login')}>
              <AppText variant="bodySemiBold" color="primary">
                Log In
              </AppText>
            </Pressable>
          </View>
        </Animated.View>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  maxCol: {
    flex: 1,
    maxWidth: 460,
    width: '100%',
    alignSelf: 'center',
    paddingBottom: 24,
  },
  hero: {
    alignItems: 'center',
    marginBottom: 20,
  },
  footerRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
});
