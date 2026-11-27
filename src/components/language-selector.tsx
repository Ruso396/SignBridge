import { Pressable, StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { SPEECH_LANGUAGES, type SpeechLanguageCode } from '@/types/speech';

type LanguageSelectorProps = {
  value: SpeechLanguageCode;
  onChange: (language: SpeechLanguageCode) => void;
  disabled?: boolean;
};

export function LanguageSelector({ value, onChange, disabled = false }: LanguageSelectorProps) {
  const theme = useTheme();

  return (
    <View
      style={[styles.container, { backgroundColor: theme.surface, borderColor: theme.border }]}>
      <ThemedText type="smallBold" themeColor="textSecondary" style={styles.label}>
        LANGUAGE
      </ThemedText>

      <View style={styles.options} accessibilityRole="radiogroup">
        {SPEECH_LANGUAGES.map((language) => {
          const selected = language.code === value;

          return (
            <Pressable
              key={language.code}
              accessibilityRole="radio"
              accessibilityState={{ selected, disabled }}
              accessibilityLabel={`${language.label} input language`}
              accessibilityHint={
                language.code === 'ta-IN'
                  ? 'Uses Tamil speech recognition if the device provider supports it.'
                  : 'Uses Indian English speech recognition.'
              }
              disabled={disabled}
              onPress={() => onChange(language.code)}
              style={({ pressed }) => [
                styles.option,
                {
                  backgroundColor: selected ? theme.brand : theme.surfaceRaised,
                  borderColor: selected ? theme.brand : theme.border,
                  opacity: disabled ? 0.5 : pressed ? 0.75 : 1,
                },
              ]}>
              <ThemedText
                type="smallBold"
                style={{ color: selected ? theme.textInverse : theme.text }}>
                {language.label}
              </ThemedText>
              <ThemedText
                type="small"
                style={{ color: selected ? theme.textInverse : theme.textSecondary }}>
                {language.nativeLabel}
              </ThemedText>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderWidth: StyleSheet.hairlineWidth,
    borderRadius: 18,
    padding: Spacing.three,
    gap: Spacing.two,
  },
  label: {
    letterSpacing: 1.1,
    fontSize: 11,
  },
  options: {
    flexDirection: 'row',
    gap: Spacing.two,
  },
  option: {
    flex: 1,
    minHeight: 54,
    borderRadius: 14,
    borderWidth: 1,
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.two,
    justifyContent: 'center',
    gap: 1,
  },
});
