import { Pressable, StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

export type SegmentOption<T extends string> = {
  value: T;
  label: string;
  accessibilityLabel?: string;
};

type SegmentControlProps<T extends string> = {
  options: SegmentOption<T>[];
  value: T;
  onChange: (value: T) => void;
  label: string;
  compact?: boolean;
};

export function SegmentControl<T extends string>({
  options,
  value,
  onChange,
  label,
  compact = false,
}: SegmentControlProps<T>) {
  const theme = useTheme();

  return (
    <View
      accessibilityRole="tablist"
      accessibilityLabel={label}
      style={[styles.container, { backgroundColor: theme.backgroundElement }]}>
      {options.map((option) => {
        const selected = option.value === value;

        return (
          <Pressable
            key={option.value}
            accessibilityRole="tab"
            accessibilityState={{ selected }}
            accessibilityLabel={option.accessibilityLabel ?? option.label}
            onPress={() => onChange(option.value)}
            style={[
              styles.option,
              compact && styles.optionCompact,
              selected && { backgroundColor: theme.surfaceRaised },
            ]}>
            <ThemedText
              type="smallBold"
              style={[
                styles.label,
                compact && styles.labelCompact,
                { color: selected ? theme.brandStrong : theme.textSecondary },
              ]}>
              {option.label}
            </ThemedText>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    borderRadius: 999,
    padding: 3,
    gap: 2,
  },
  option: {
    flex: 1,
    minHeight: 34,
    paddingHorizontal: Spacing.three,
    borderRadius: 999,
    alignItems: 'center',
    justifyContent: 'center',
  },
  optionCompact: {
    minHeight: 28,
    paddingHorizontal: Spacing.two,
  },
  label: {
    fontSize: 12,
    letterSpacing: 0.8,
  },
  labelCompact: {
    fontSize: 11,
  },
});
