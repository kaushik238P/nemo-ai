import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import React, { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Animated, { FadeInDown, FadeInUp } from 'react-native-reanimated';
import {
  AppText,
  Button,
  Card,
  Divider,
  Header,
  Input,
  Screen,
} from '@/components';
import { useAppState } from '@/features/finance';
import { NemoCharacter } from '@/features/nemo';
import { useTheme } from '@/theme';

export default function LoginScreen() {
  const { colors, spacing } = useTheme();
  const { login } = useAppState();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState<{ email?: string; password?: string; form?: string }>({});
  const [isLoading, setIsLoading] = useState(false);

  const validate = () => {
    const next: typeof errors = {};
    const emailTrim = email.trim();
    if (!emailTrim) {
      next.email = 'Please enter your email address';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailTrim)) {
      next.email = 'Enter a valid email address';
    }
    if (!password) {
      next.password = 'Please enter your password';
    } else if (password.length < 6) {
      next.password = 'Password must be at least 6 characters';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleLogin = () => {
    if (!validate()) return;
    setIsLoading(true);
    setTimeout(() => {
      login(email);
      setIsLoading(false);
      router.replace('/(tabs)/home');
    }, 850);
  };

  const handleDemoFill = () => {
    setEmail('aarav.sharma@nemo.example');
    setPassword('nemo2026');
    setErrors({});
  };

  const nemoState = isLoading
    ? 'thinking'
    : errors.email || errors.password || errors.form
      ? 'concerned'
      : 'idle';

  return (
    <Screen scroll keyboardAvoiding edges={['top', 'bottom']}>
      <View style={styles.maxCol}>
        <Header title="" showBack />

        <Animated.View entering={FadeInDown.duration(400)} style={styles.hero}>
          <NemoCharacter state={nemoState} size={108} showBackdrop />
          <AppText variant="h1" color="navy" style={{ marginTop: spacing.md }}>
            Welcome back
          </AppText>
          <AppText
            variant="body"
            color="textSecondary"
            align="center"
            style={{ marginTop: spacing.xs, maxWidth: 280 }}
          >
            Sign in to check your budgets, goals, and Nemo’s latest insights.
          </AppText>
        </Animated.View>

        <Animated.View entering={FadeInUp.delay(100).duration(420)}>
          <Card variant="elevated" padding="lg" style={{ gap: spacing.base }}>
            {errors.form ? (
              <View style={[styles.banner, { backgroundColor: colors.dangerBg }]}>
                <Ionicons name="alert-circle" size={16} color={colors.danger} />
                <AppText variant="captionMedium" color="danger" style={{ flex: 1 }}>
                  {errors.form}
                </AppText>
              </View>
            ) : null}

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
              autoComplete="email"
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
              placeholder="Enter your password"
              autoCapitalize="none"
              error={errors.password}
            />

            <Pressable
              onPress={() =>
                setErrors((p) => ({
                  ...p,
                  form: 'Prototype mode: use "Fill Demo Account" below to sign in instantly.',
                }))
              }
              style={styles.forgot}
            >
              <AppText variant="captionMedium" color="primary">
                Forgot password?
              </AppText>
            </Pressable>

            <Button
              title="Log In"
              variant="primary"
              size="lg"
              fullWidth
              loading={isLoading}
              onPress={handleLogin}
            />

            <Divider label="or" />

            <Button
              title="Fill Demo Account"
              variant="soft"
              size="md"
              fullWidth
              leftIcon={<Ionicons name="flash-outline" size={17} color={colors.primaryPressed} />}
              onPress={handleDemoFill}
            />
          </Card>

          <View style={[styles.footerRow, { marginTop: spacing.xl }]}>
            <AppText variant="body" color="textSecondary">
              New to Nemo AI?{' '}
            </AppText>
            <Pressable onPress={() => router.replace('/auth/signup')}>
              <AppText variant="bodySemiBold" color="primary">
                Create account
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
    paddingBottom: 20,
  },
  hero: {
    alignItems: 'center',
    marginBottom: 22,
  },
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    padding: 12,
    borderRadius: 12,
  },
  forgot: {
    alignSelf: 'flex-end',
    marginTop: -6,
  },
  footerRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
});
