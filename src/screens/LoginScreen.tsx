import { Link } from 'expo-router';
import { useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AppIcon } from '@/components/app-icon';
import { FormField } from '@/components/form-field';
import { ThemedText } from '@/components/themed-text';
import { MaxContentWidth, Spacing } from '@/constants/theme';
import { useAuth } from '@/context/auth-context';
import { useTheme } from '@/hooks/use-theme';

export function LoginScreen() {
  const theme = useTheme();
  const { signIn } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const handleSubmit = async () => {
    if (busy) {
      return;
    }

    setError(null);

    if (email.trim() === '' || password === '') {
      setError('Enter your email and password to continue.');
      return;
    }

    setBusy(true);

    try {
      await signIn(email, password);
      // The root navigator switches to the app group when auth succeeds.
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : 'Sign in failed.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: theme.background }]}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}>
          <View style={styles.content}>
            <View style={styles.brandRow}>
              <View style={[styles.logo, { backgroundColor: theme.brand }]}>
                <AppIcon name="wave" size={28} color={theme.textInverse} />
              </View>
              <View>
                <ThemedText style={styles.brandTitle}>SIGN BRIDGE</ThemedText>
                <ThemedText type="small" themeColor="textSecondary">
                  Text & Indian Sign Language chat
                </ThemedText>
              </View>
            </View>

            <View style={styles.headline}>
              <ThemedText style={styles.title}>Welcome back</ThemedText>
              <ThemedText type="small" themeColor="textSecondary">
                Sign in to find people and start a private conversation in text or sign mode.
              </ThemedText>
            </View>

            <View style={styles.form}>
              <FormField
                label="Email"
                value={email}
                onChangeText={(value) => {
                  setEmail(value);
                  setError(null);
                }}
                placeholder="you@example.com"
                keyboardType="email-address"
                autoCapitalize="none"
                textContentType="emailAddress"
                editable={!busy}
              />

              <FormField
                label="Password"
                value={password}
                onChangeText={(value) => {
                  setPassword(value);
                  setError(null);
                }}
                placeholder="Your password"
                secure
                textContentType="password"
                editable={!busy}
                onSubmitEditing={handleSubmit}
                returnKeyType="go"
              />

              {error && (
                <View style={[styles.errorBox, { backgroundColor: theme.dangerSoft }]}>
                  <AppIcon name="alert" size={15} color={theme.danger} />
                  <ThemedText type="small" style={{ color: theme.danger, flex: 1 }}>
                    {error}
                  </ThemedText>
                </View>
              )}

              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Sign in"
                disabled={busy}
                onPress={handleSubmit}
                style={[
                  styles.primaryButton,
                  { backgroundColor: busy ? theme.backgroundSelected : theme.brand },
                ]}>
                {busy ? (
                  <ActivityIndicator color={theme.textInverse} />
                ) : (
                  <ThemedText type="smallBold" style={[styles.buttonText, { color: theme.textInverse }]}>
                    SIGN IN
                  </ThemedText>
                )}
              </Pressable>
            </View>

            <View style={styles.switchRow}>
              <ThemedText type="small" themeColor="textSecondary">
                New to SignBridge?
              </ThemedText>
              <Link href="/register" asChild>
                <Pressable accessibilityRole="link" accessibilityLabel="Create an account">
                  <ThemedText type="smallBold" style={{ color: theme.brandStrong }}>
                    Create an account
                  </ThemedText>
                </Pressable>
              </Link>
            </View>

            <ThemedText type="small" themeColor="textSecondary" style={styles.footer}>
              Prototype sign animations are not yet certified by Deaf ISL experts.
            </ThemedText>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1 },
  flex: { flex: 1 },
  scrollContent: {
    flexGrow: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: Spacing.five,
  },
  content: {
    width: '100%',
    maxWidth: MaxContentWidth,
    paddingHorizontal: Spacing.four,
    gap: Spacing.four,
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.three,
  },
  logo: {
    width: 56,
    height: 56,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  brandTitle: {
    fontSize: 26,
    lineHeight: 32,
    fontWeight: '800',
    letterSpacing: 1.2,
  },
  headline: {
    gap: Spacing.two,
  },
  title: {
    fontSize: 34,
    lineHeight: 40,
    fontWeight: '700',
  },
  form: {
    gap: Spacing.three,
  },
  errorBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: Spacing.two,
    borderRadius: 12,
    padding: Spacing.two + 2,
  },
  primaryButton: {
    minHeight: 52,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonText: {
    fontSize: 13,
    letterSpacing: 1.4,
    fontWeight: '700',
  },
  switchRow: {
    flexDirection: 'row',
    gap: 6,
    alignItems: 'center',
    justifyContent: 'center',
  },
  footer: {
    textAlign: 'center',
    lineHeight: 18,
  },
});
