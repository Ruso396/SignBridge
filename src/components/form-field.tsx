import { useState } from 'react';
import { Pressable, StyleSheet, TextInput, View, type TextInputProps } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

type FormFieldProps = TextInputProps & {
  label: string;
  error?: string | null;
  secure?: boolean;
};

export function FormField({ label, error, secure = false, style, ...rest }: FormFieldProps) {
  const theme = useTheme();
  const [visible, setVisible] = useState(false);

  return (
    <View style={styles.container}>
      <ThemedText type="smallBold" themeColor="textSecondary" style={styles.label}>
        {label.toUpperCase()}
      </ThemedText>

      <View style={styles.inputRow}>
        <TextInput
          accessibilityLabel={label}
          placeholderTextColor={theme.textSecondary}
          secureTextEntry={secure && !visible}
          autoCapitalize={secure ? 'none' : rest.autoCapitalize}
          autoCorrect={false}
          style={[
            styles.input,
            {
              backgroundColor: theme.surfaceRaised,
              borderColor: error ? theme.danger : theme.border,
              color: theme.text,
            },
            style,
          ]}
          {...rest}
        />

        {secure && (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={visible ? 'Hide password' : 'Show password'}
            onPress={() => setVisible((current) => !current)}
            style={styles.toggle}>
            <ThemedText type="smallBold" style={{ color: theme.brandStrong, fontSize: 11 }}>
              {visible ? 'HIDE' : 'SHOW'}
            </ThemedText>
          </Pressable>
        )}
      </View>

      {error ? (
        <ThemedText type="small" style={{ color: theme.danger, fontSize: 12 }}>
          {error}
        </ThemedText>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 6,
  },
  label: {
    fontSize: 10,
    letterSpacing: 1.1,
    fontWeight: '700',
  },
  inputRow: {
    position: 'relative',
    justifyContent: 'center',
  },
  input: {
    minHeight: 48,
    borderRadius: 14,
    borderWidth: StyleSheet.hairlineWidth,
    paddingHorizontal: Spacing.three,
    paddingRight: 64,
    fontSize: 16,
  },
  toggle: {
    position: 'absolute',
    right: Spacing.three,
    paddingVertical: 8,
  },
});
