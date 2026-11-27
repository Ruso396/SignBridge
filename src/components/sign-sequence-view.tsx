import { ScrollView, StyleSheet, View } from 'react-native';

import { AppIcon } from '@/components/app-icon';
import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import type { SignToken } from '@/types/sign';

type SignSequenceViewProps = {
  tokens: SignToken[];
  currentTokenIndex: number | null;
  emptyMessage?: string;
};

/**
 * Read-only sequence overview. Playback is automatic after translation, so the
 * user never has to search for, select, or trigger an individual sign.
 */
export function SignSequenceView({
  tokens,
  currentTokenIndex,
  emptyMessage = 'Translate a sentence to build a sign sequence.',
}: SignSequenceViewProps) {
  const theme = useTheme();
  const missingCount = tokens.filter((token) => !token.animationAvailable).length;
  const playableCount = tokens.length - missingCount;

  return (
    <View
      style={[
        styles.container,
        { backgroundColor: theme.surfaceRaised, borderColor: theme.border },
      ]}>
      <View style={styles.header}>
        <View style={styles.headerText}>
          <ThemedText type="smallBold" themeColor="textSecondary" style={styles.eyebrow}>
            SIGN SEQUENCE
          </ThemedText>
          <ThemedText type="small" themeColor="textSecondary">
            {tokens.length === 0
              ? 'Phrase-first mapping'
              : `${playableCount} playable sign${playableCount === 1 ? '' : 's'}${
                  missingCount > 0 ? ` • ${missingCount} unsupported` : ''
                }`}
          </ThemedText>
        </View>
        {tokens.length > 0 && (
          <View style={[styles.legend, { backgroundColor: theme.successSoft }]}>
            <View style={[styles.legendDot, { backgroundColor: theme.success }]} />
            <ThemedText type="small" style={{ color: theme.success }}>
              Animated
            </ThemedText>
          </View>
        )}
      </View>

      {tokens.length === 0 ? (
        <ThemedText type="small" themeColor="textSecondary">
          {emptyMessage}
        </ThemedText>
      ) : (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}>
          {tokens.map((token, index) => {
            const current = currentTokenIndex === token.index;
            const missing = !token.animationAvailable;

            return (
              <View key={`${token.index}-${token.label}-${index}`} style={styles.itemRow}>
                {index > 0 && (
                  <ThemedText
                    accessibilityElementsHidden
                    importantForAccessibility="no-hide-descendants"
                    themeColor="textSecondary"
                    style={styles.arrow}>
                    →
                  </ThemedText>
                )}

                <View
                  accessible
                  accessibilityLabel={`Sign ${index + 1}: ${token.label}${
                    missing ? ', unsupported' : ''
                  }`}
                  style={[
                    styles.token,
                    {
                      backgroundColor: current
                        ? theme.brand
                        : missing
                          ? theme.warningSoft
                          : theme.successSoft,
                      borderColor: current
                        ? theme.brand
                        : missing
                          ? theme.warning
                          : theme.success,
                    },
                  ]}>
                  <ThemedText
                    type="smallBold"
                    numberOfLines={1}
                    style={{
                      color: current
                        ? theme.textInverse
                        : missing
                          ? theme.warning
                          : theme.success,
                    }}>
                    {token.label}
                  </ThemedText>
                  <View style={styles.tokenMeta}>
                    {missing ? (
                      <AppIcon
                        name="alert"
                        size={12}
                        color={current ? theme.textInverse : theme.warning}
                      />
                    ) : (
                      <View
                        style={[
                          styles.tokenDot,
                          {
                            backgroundColor: current ? theme.textInverse : theme.success,
                          },
                        ]}
                      />
                    )}
                    <ThemedText
                      type="small"
                      style={{
                        color: current ? theme.textInverse : theme.textSecondary,
                        fontSize: 10,
                      }}>
                      {missing
                        ? 'UNSUPPORTED'
                        : token.source === 'phrase'
                          ? 'PHRASE'
                          : 'SIGN'}
                    </ThemedText>
                  </View>
                </View>
              </View>
            );
          })}
        </ScrollView>
      )}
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
  legend: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    borderRadius: 999,
    paddingHorizontal: Spacing.two,
    paddingVertical: 4,
  },
  legendDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  scrollContent: {
    alignItems: 'center',
    paddingVertical: 2,
    paddingRight: Spacing.two,
  },
  itemRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  arrow: {
    marginHorizontal: 6,
    fontSize: 16,
  },
  token: {
    minWidth: 84,
    maxWidth: 150,
    minHeight: 52,
    borderRadius: 13,
    borderWidth: 1,
    paddingHorizontal: Spacing.two,
    paddingVertical: 6,
    justifyContent: 'center',
    gap: 2,
  },
  tokenMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  tokenDot: {
    width: 5,
    height: 5,
    borderRadius: 2.5,
  },
});
