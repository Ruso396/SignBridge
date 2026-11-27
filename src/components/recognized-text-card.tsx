import { useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Switch, TextInput, View } from 'react-native';

import { AppIcon } from '@/components/app-icon';
import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

const EXAMPLES = [
  'Hi, how are you?',
  'Please help me',
  'Where is the hospital?',
  'நான் மகிழ்ச்சி',
  'எனக்கு தண்ணீர் வேண்டும்',
  'naan veetuku poren',
];

type RecognizedTextCardProps = {
  value: string;
  onChangeText: (text: string) => void;
  interimText: string;
  listening: boolean;
  onClear: () => void;
  onTranslate: () => void;
  onSelectExample: (text: string) => void;
  disabled?: boolean;
  loading?: boolean;
};

export function RecognizedTextCard({
  value,
  onChangeText,
  interimText,
  listening,
  onClear,
  onTranslate,
  onSelectExample,
  disabled = false,
  loading = false,
}: RecognizedTextCardProps) {
  const theme = useTheme();
  const controlsDisabled = disabled || loading;
  const [examplesEnabled, setExamplesEnabled] = useState(true);
  const [examplesOpen, setExamplesOpen] = useState(false);

  return (
    <View
      style={[
        styles.card,
        { backgroundColor: theme.surfaceRaised, borderColor: theme.border },
      ]}>
      <View style={styles.headerRow}>
        <View style={styles.headerText}>
          <ThemedText type="smallBold" themeColor="textSecondary" style={styles.eyebrow}>
            TEXT TO TRANSLATE
          </ThemedText>
          <ThemedText type="small" themeColor="textSecondary">
            English, Tamil, romanized Tamil, or mixed input. The language is detected automatically.
          </ThemedText>
        </View>

        {value.length > 0 && (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Clear text"
            accessibilityState={{ disabled: controlsDisabled }}
            disabled={controlsDisabled}
            onPress={onClear}
            style={({ pressed }) => [
              styles.clearButton,
              (pressed || controlsDisabled) && styles.pressed,
            ]}>
            <AppIcon name="clear" size={16} color={theme.textSecondary} />
            <ThemedText type="small" themeColor="textSecondary">
              Clear
            </ThemedText>
          </Pressable>
        )}
      </View>

      <TextInput
        accessibilityLabel="Text to translate into sign language"
        accessibilityHint="Type or paste a sentence in English or Tamil, or edit the recognized speech."
        value={value}
        onChangeText={onChangeText}
        placeholder="Type a sentence, or tap the microphone and speak…"
        placeholderTextColor={theme.textSecondary}
        multiline
        maxLength={600}
        editable={!controlsDisabled}
        selectionColor={theme.brand}
        textAlignVertical="top"
        style={[
          styles.input,
          {
            color: theme.text,
            backgroundColor: theme.background,
            borderColor: theme.border,
            opacity: controlsDisabled ? 0.6 : 1,
          },
        ]}
      />

      {listening && interimText.length > 0 && (
        <View
          accessibilityLiveRegion="polite"
          style={[styles.liveRow, { backgroundColor: theme.brandSoft }]}>
          <AppIcon name="wave" size={16} color={theme.brand} />
          <ThemedText type="small" style={[styles.liveText, { color: theme.brandStrong }]}>
            {interimText}
          </ThemedText>
        </View>
      )}

      <View style={styles.examples}>
        <View style={styles.examplesHeader}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={examplesOpen ? 'Hide example sentences' : 'Show example sentences'}
            onPress={() => setExamplesOpen((open) => !open)}
            style={styles.examplesToggle}>
            <ThemedText type="smallBold" themeColor="textSecondary">
              Try
            </ThemedText>
            <AppIcon
              name={examplesOpen ? 'chevronDown' : 'chevronRight'}
              size={16}
              color={theme.textSecondary}
            />
          </Pressable>
          <Switch
            accessibilityLabel="Show example sentences"
            value={examplesEnabled}
            onValueChange={(enabled) => {
              setExamplesEnabled(enabled);
              if (enabled) setExamplesOpen(true);
            }}
            trackColor={{ false: theme.backgroundSelected, true: theme.brand }}
            thumbColor="#FFFFFF"
            ios_backgroundColor={theme.backgroundSelected}
          />
        </View>
        {examplesEnabled && examplesOpen && <View style={styles.chips}>
          {EXAMPLES.map((example) => (
            <Pressable
              key={example}
              accessibilityRole="button"
              accessibilityLabel={`Use example: ${example}`}
              disabled={controlsDisabled}
              onPress={() => onSelectExample(example)}
              style={({ pressed }) => [
                styles.chip,
                {
                  backgroundColor: theme.surface,
                  borderColor: theme.border,
                  opacity: controlsDisabled ? 0.5 : pressed ? 0.7 : 1,
                },
              ]}>
              <ThemedText type="small">{example}</ThemedText>
            </Pressable>
          ))}
        </View>}
      </View>

      <Pressable
        accessibilityRole="button"
        accessibilityLabel={loading ? 'Translating text to signs' : 'Translate to sign'}
        accessibilityHint="Detects the language, builds a sign sequence, and starts playback automatically."
        accessibilityState={{ disabled: controlsDisabled || value.trim().length === 0, busy: loading }}
        disabled={controlsDisabled || value.trim().length === 0}
        onPress={onTranslate}
        style={({ pressed }) => [
          styles.translateButton,
          {
            backgroundColor: theme.brand,
            opacity:
              controlsDisabled || value.trim().length === 0 ? 0.45 : pressed ? 0.82 : 1,
          },
        ]}>
        {loading ? (
          <ActivityIndicator color={theme.textInverse} />
        ) : (
          <AppIcon name="translate" size={20} color={theme.textInverse} />
        )}
        <ThemedText type="default" style={[styles.translateLabel, { color: theme.textInverse }]}>
          {loading ? 'Building sequence…' : 'Translate & Play'}
        </ThemedText>
        {!loading && <AppIcon name="chevronRight" size={18} color={theme.textInverse} />}
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderWidth: StyleSheet.hairlineWidth,
    borderRadius: 20,
    padding: Spacing.three,
    gap: Spacing.three,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: Spacing.two,
  },
  headerText: {
    flex: 1,
    gap: 2,
  },
  eyebrow: {
    fontSize: 11,
    letterSpacing: 1.1,
  },
  clearButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    minHeight: 36,
    paddingHorizontal: Spacing.two,
    borderRadius: 10,
  },
  pressed: {
    opacity: 0.6,
  },
  input: {
    minHeight: 96,
    maxHeight: 180,
    borderWidth: 1,
    borderRadius: 14,
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.three,
    fontSize: 17,
    lineHeight: 24,
  },
  liveRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: Spacing.two,
    borderRadius: 12,
    padding: Spacing.two,
  },
  liveText: {
    flex: 1,
    fontStyle: 'italic',
  },
  examples: {
    gap: Spacing.two,
  },
  examplesHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  examplesToggle: {
    minHeight: 36,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  chips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.two,
  },
  chip: {
    borderWidth: 1,
    borderRadius: 999,
    paddingHorizontal: Spacing.three,
    paddingVertical: 7,
    minHeight: 36,
    justifyContent: 'center',
  },
  translateButton: {
    minHeight: 54,
    borderRadius: 16,
    paddingHorizontal: Spacing.three,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
  },
  translateLabel: {
    flex: 1,
    textAlign: 'center',
    fontWeight: 700,
  },
});
