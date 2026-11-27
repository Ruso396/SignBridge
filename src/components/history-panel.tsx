import { Alert, Pressable, StyleSheet, View } from 'react-native';

import { AppIcon } from '@/components/app-icon';
import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import type { HistoryEntry } from '@/types/sign';

type HistoryPanelProps = {
  entries: HistoryEntry[];
  onSelect: (entry: HistoryEntry) => void;
  onClear: () => void;
  onDelete: (entry: HistoryEntry) => void;
  loading?: boolean;
  error?: string | null;
};

function formatRelativeTime(timestamp: number): string {
  const diffMs = Date.now() - timestamp;
  const minutes = Math.floor(diffMs / 60000);

  if (minutes < 1) {
    return 'Just now';
  }
  if (minutes < 60) {
    return `${minutes}m ago`;
  }

  const hours = Math.floor(minutes / 60);
  if (hours < 24) {
    return `${hours}h ago`;
  }

  const days = Math.floor(hours / 24);
  if (days < 7) {
    return `${days}d ago`;
  }

  return new Date(timestamp).toLocaleDateString();
}

export function HistoryPanel({
  entries,
  onSelect,
  onClear,
  onDelete,
  loading = false,
  error = null,
}: HistoryPanelProps) {
  const theme = useTheme();

  const confirmClear = () => {
    Alert.alert(
      'Clear translation history?',
      'This removes all recent sentences stored on this device.',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Clear', style: 'destructive', onPress: onClear },
      ]
    );
  };

  return (
    <View
      style={[
        styles.card,
        { backgroundColor: theme.surfaceRaised, borderColor: theme.border },
      ]}>
      <View style={styles.header}>
        <View style={styles.headerText}>
          <ThemedText type="smallBold" themeColor="textSecondary" style={styles.eyebrow}>
            RECENT SENTENCES
          </ThemedText>
          <ThemedText type="small" themeColor="textSecondary">
            Stored locally — no account
          </ThemedText>
        </View>

        {entries.length > 0 && (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Clear all translation history"
            onPress={confirmClear}
            style={({ pressed }) => [styles.clearButton, pressed && styles.pressed]}>
            <AppIcon name="trash" size={16} color={theme.danger} />
            <ThemedText type="small" style={{ color: theme.danger }}>
              Clear
            </ThemedText>
          </Pressable>
        )}
      </View>

      {error && (
        <View style={[styles.notice, { backgroundColor: theme.warningSoft }]}>
          <AppIcon name="alert" size={16} color={theme.warning} />
          <ThemedText type="small" style={{ color: theme.warning, flex: 1 }}>
            {error}
          </ThemedText>
        </View>
      )}

      {loading && entries.length === 0 && (
        <ThemedText type="small" themeColor="textSecondary">
          Loading history…
        </ThemedText>
      )}

      {!loading && entries.length === 0 && !error && (
        <ThemedText type="small" themeColor="textSecondary">
          Translated sentences will appear here. Tap one to load and replay it.
        </ThemedText>
      )}

      {entries.map((entry) => (
        <View
          key={entry.id}
          style={[styles.row, { borderColor: theme.border, backgroundColor: theme.surface }]}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`Load history: ${entry.sourceText}`}
            accessibilityHint="Loads this sentence into the translator and plays its sign sequence."
            onPress={() => onSelect(entry)}
            style={({ pressed }) => [styles.rowContent, pressed && styles.pressed]}>
            <View style={styles.rowTitle}>
              <ThemedText type="smallBold" numberOfLines={2} style={styles.sentence}>
                {entry.sourceText}
              </ThemedText>
              <AppIcon name="chevronRight" size={14} color={theme.textSecondary} />
            </View>

            <View style={styles.metaRow}>
              <View style={[styles.metaBadge, { backgroundColor: theme.brandSoft }]}>
                <ThemedText type="small" style={{ color: theme.brandStrong, fontSize: 10 }}>
                  {entry.language === 'ta' ? 'தமிழ்' : 'ENGLISH'}
                </ThemedText>
              </View>
              <ThemedText type="small" themeColor="textSecondary" style={styles.metaText}>
                {entry.supportedCount} sign{entry.supportedCount === 1 ? '' : 's'}
                {entry.unsupportedCount > 0 ? ` • ${entry.unsupportedCount} missing` : ''}
              </ThemedText>
              <ThemedText type="small" themeColor="textSecondary" style={styles.metaText}>
                {formatRelativeTime(entry.createdAt)}
              </ThemedText>
            </View>

            {entry.signLabels.length > 0 && (
              <ThemedText type="small" themeColor="textSecondary" numberOfLines={1}>
                {entry.signLabels.slice(0, 6).join(' → ')}
                {entry.signLabels.length > 6 ? ' …' : ''}
              </ThemedText>
            )}
          </Pressable>

          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`Delete history entry: ${entry.sourceText}`}
            onPress={() => onDelete(entry)}
            hitSlop={8}
            style={({ pressed }) => [styles.deleteButton, pressed && styles.pressed]}>
            <AppIcon name="trash" size={16} color={theme.textSecondary} />
          </Pressable>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderWidth: StyleSheet.hairlineWidth,
    borderRadius: 18,
    padding: Spacing.three,
    gap: Spacing.three,
  },
  header: {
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
    gap: 4,
    minHeight: 36,
    paddingHorizontal: Spacing.two,
    borderRadius: 10,
  },
  pressed: {
    opacity: 0.65,
  },
  notice: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: Spacing.two,
    borderRadius: 12,
    padding: Spacing.two,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    borderWidth: StyleSheet.hairlineWidth,
    borderRadius: 14,
    paddingLeft: Spacing.two,
    paddingRight: 4,
    paddingVertical: Spacing.two,
    gap: Spacing.one,
  },
  rowContent: {
    flex: 1,
    gap: 4,
  },
  rowTitle: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
  },
  sentence: {
    flex: 1,
    lineHeight: 20,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: Spacing.two,
  },
  metaBadge: {
    borderRadius: 999,
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  metaText: {
    fontSize: 11,
  },
  deleteButton: {
    width: 40,
    height: 40,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
