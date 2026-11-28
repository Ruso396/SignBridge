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

export function RegisterScreen() {
  const theme = useTheme();
  const { signUp } = useAuth();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const handleSubmit = async () => {
    if (busy) {
      return;
    }

    setError(null);

    if (name.trim() === '') {
      setError('Enter your name.');
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError('Enter a valid email address.');
      return;
    }

    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }

    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setBusy(true);

    try {
      await signUp({ name, email, password, confirmPassword });
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : 'Registration failed.');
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
                <AppIcon name="wave" size={26} color={theme.textInverse} />
              </View>
              <View>
                <ThemedText style={styles.brandTitle}>SIGN BRIDGE</ThemedText>
                <ThemedText type="small" themeColor="textSecondary">
                  Create your account
                </ThemedText>
              </View>
            </View>

            <View style={styles.form}>
              <FormField
                label="Full name"
                value={name}
                onChangeText={(value) => {
                  setName(value);
                  setError(null);
                }}
                placeholder="Aarav Kumar"
                autoCapitalize="words"
                textContentType="name"
                editable={!busy}
              />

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
                placeholder="At least 6 characters"
                secure
                textContentType="newPassword"
                editable={!busy}
              />

              <FormField
                label="Confirm password"
                value={confirmPassword}
                onChangeText={(value) => {
                  setConfirmPassword(value);
                  setError(null);
                }}
                placeholder="Repeat your password"
                secure
                textContentType="newPassword"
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
                accessibilityLabel="Create account"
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
                    CREATE ACCOUNT
                  </ThemedText>
                )}
              </Pressable>
            </View>

            <View style={styles.switchRow}>
              <ThemedText type="small" themeColor="textSecondary">
                Already have an account?
              </ThemedText>
              <Link href="/login" asChild>
                <Pressable accessibilityRole="link" accessibilityLabel="Sign in instead">
                  <ThemedText type="smallBold" style={{ color: theme.brandStrong }}>
                    Sign in
                  </ThemedText>
                </Pressable>
              </Link>
            </View>

            <ThemedText type="small" themeColor="textSecondary" style={styles.footer}>
              Your password is hashed on the server and is never stored on this device.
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
    width: 52,
    height: 52,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  brandTitle: {
    fontSize: 24,
    lineHeight: 30,
    fontWeight: '800',
    letterSpacing: 1.2,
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
