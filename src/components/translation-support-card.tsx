import { ActivityIndicator, StyleSheet, View } from 'react-native';

import { AppIcon } from '@/components/app-icon';
import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import type { IntentType, TranslationResult } from '@/types/sign';

type TranslationSupportCardProps = {
  translation: TranslationResult | null;
  error: string | null;
  vocabularySize: number;
  phraseCount: number;
  loading?: boolean;
};

const INTENT_LABELS: Record<IntentType, string> = {
  greeting: 'Greeting',
  question: 'Question',
  request: 'Request',
  statement: 'Statement',
  gratitude: 'Gratitude',
  apology: 'Apology',
  farewell: 'Farewell',
  command: 'Command',
};

export function TranslationSupportCard({
  translation,
  error,
  vocabularySize,
  phraseCount,
  loading = false,
}: TranslationSupportCardProps) {
  const theme = useTheme();
  const hasUnsupported =
    translation !== null &&
    (translation.unsupportedWords.length > 0 ||
      translation.pendingAnimationSigns.length > 0 ||
      translation.unsupportedCount > 0);

  return (
    <View
      style={[
        styles.card,
        { backgroundColor: theme.surfaceRaised, borderColor: theme.border },
      ]}>
      <View style={styles.header}>
        <View style={styles.headerText}>
          <ThemedText type="smallBold" themeColor="textSecondary" style={styles.eyebrow}>
            SENTENCE ANALYSIS
          </ThemedText>
          <ThemedText type="small" themeColor="textSecondary">
            {vocabularySize} signs • {phraseCount} phrase rules • phrase-first lookup
          </ThemedText>
        </View>
        {loading ? (
          <View style={[styles.supportBadge, { backgroundColor: theme.brandSoft }]}>
            <ActivityIndicator size="small" color={theme.brandStrong} />
          </View>
        ) : (
          translation && (
            <View
              style={[
                styles.supportBadge,
                {
                  backgroundColor: translation.partial
                    ? theme.warningSoft
                    : translation.hasSupportedSigns
                      ? theme.successSoft
                      : theme.dangerSoft,
                },
              ]}>
              <ThemedText
                type="small"
                style={{
                  color: translation.partial
                    ? theme.warning
                    : translation.hasSupportedSigns
                      ? theme.success
                      : theme.danger,
                  fontSize: 10,
                }}>
                {translation.partial
                  ? 'PARTIAL'
                  : translation.hasSupportedSigns
                    ? 'SEQUENCE READY'
                    : 'NO SUPPORTED SIGNS'}
              </ThemedText>
            </View>
          )
        )}
      </View>

      {error && (
        <View style={[styles.notice, { backgroundColor: theme.dangerSoft }]}>
          <AppIcon name="alert" size={16} color={theme.danger} />
          <ThemedText type="small" style={{ color: theme.danger, flex: 1 }}>
            {error}
          </ThemedText>
        </View>
      )}

      {loading && (
        <ThemedText type="small" themeColor="textSecondary">
          Detecting the language, segmenting clauses, and matching phrases…
        </ThemedText>
      )}

      {!translation && !error && !loading && (
        <ThemedText type="small" themeColor="textSecondary">
          The translator detects English, Tamil, romanized Tamil, and mixed input. It prefers
          phrase-level mappings such as “how are you” before falling back to individual words, then
          reports anything it cannot sign instead of inventing a movement.
        </ThemedText>
      )}

      {translation && !loading && (
        <>
          <View style={styles.stats}>
            <View style={[styles.stat, { backgroundColor: theme.successSoft }]}>
              <ThemedText type="smallBold" style={{ color: theme.success }}>
                {translation.supportedAnimationCount}
              </ThemedText>
              <ThemedText type="small" style={{ color: theme.success }}>
                playable
              </ThemedText>
            </View>
            <View
              style={[
                styles.stat,
                {
                  backgroundColor: hasUnsupported ? theme.warningSoft : theme.surface,
                },
              ]}>
              <ThemedText
                type="smallBold"
                style={{ color: hasUnsupported ? theme.warning : theme.textSecondary }}>
                {translation.unsupportedCount}
              </ThemedText>
              <ThemedText
                type="small"
                style={{ color: hasUnsupported ? theme.warning : theme.textSecondary }}>
                unsupported
              </ThemedText>
            </View>
            <View style={[styles.stat, { backgroundColor: theme.surface }]}>
              <ThemedText type="smallBold">{translation.phraseMatches.length}</ThemedText>
              <ThemedText type="small" themeColor="textSecondary">
                phrases
              </ThemedText>
            </View>
          </View>

          <View style={styles.detailBlock}>
            <ThemedText type="smallBold" themeColor="textSecondary">
              DETECTED LANGUAGE
            </ThemedText>
            <View style={styles.chipRow}>
              <View style={[styles.chip, { backgroundColor: theme.brandSoft }]}>
                <ThemedText type="small" style={{ color: theme.brandStrong }}>
                  {translation.languageLabel}
                </ThemedText>
              </View>
              <View style={[styles.chip, { backgroundColor: theme.surface }]}>
                <ThemedText type="small" themeColor="textSecondary">
                  {translation.romanizedTamil ? 'romanized script' : `${translation.script} script`}
                </ThemedText>
              </View>
              {translation.intents.map((intent) => (
                <View key={intent} style={[styles.chip, { backgroundColor: theme.surface }]}>
                  <ThemedText type="small" themeColor="textSecondary">
                    {INTENT_LABELS[intent]}
                  </ThemedText>
                </View>
              ))}
            </View>
          </View>

          {translation.clauses.length > 1 && (
            <View style={styles.detailBlock}>
              <ThemedText type="smallBold" themeColor="textSecondary">
                CLAUSES
              </ThemedText>
              {translation.clauses.map((clause, index) => (
                <View
                  key={`${clause.text}-${index}`}
                  style={[styles.clauseRow, { borderColor: theme.border }]}>
                  <ThemedText type="small" style={styles.clauseText}>
                    “{clause.text}”
                  </ThemedText>
                  <ThemedText type="small" themeColor="textSecondary" style={styles.clauseMeta}>
                    {INTENT_LABELS[clause.intent]} • {clause.signLabels.join(' ') || 'no signs'}
                  </ThemedText>
                </View>
              ))}
            </View>
          )}

          {translation.phraseMatches.length > 0 && (
            <View style={styles.detailBlock}>
              <ThemedText type="smallBold" themeColor="textSecondary">
                PHRASE MAPPING USED
              </ThemedText>
              {translation.phraseMatches.map((match) => (
                <ThemedText key={match} type="small" style={styles.monoLine}>
                  {match}
                </ThemedText>
              ))}
            </View>
          )}

          {translation.omittedWords.length > 0 && (
            <View style={[styles.notice, { backgroundColor: theme.surface }]}>
              <AppIcon name="info" size={16} color={theme.textSecondary} />
              <ThemedText type="small" themeColor="textSecondary" style={styles.noticeText}>
                Grammar words omitted (not signed): {translation.omittedWords.join(', ')}.
              </ThemedText>
            </View>
          )}

          {translation.unsupportedWords.length > 0 && (
            <View style={[styles.notice, { backgroundColor: theme.warningSoft }]}>
              <AppIcon name="alert" size={16} color={theme.warning} />
              <ThemedText type="small" style={{ color: theme.warning, flex: 1 }}>
                No verified sign for: {translation.unsupportedWords.join(', ')}. Playback continues
                with the supported signs; nothing is replaced with invented movement.
              </ThemedText>
            </View>
          )}

          {translation.pendingAnimationSigns.length > 0 && (
            <View style={[styles.notice, { backgroundColor: theme.warningSoft }]}>
              <AppIcon name="alert" size={16} color={theme.warning} />
              <ThemedText type="small" style={{ color: theme.warning, flex: 1 }}>
                Vocabulary present but animation not registered:{' '}
                {translation.pendingAnimationSigns.join(', ')}.
              </ThemedText>
            </View>
          )}

          {translation.tokens.length > 0 && !hasUnsupported && (
            <View style={[styles.notice, { backgroundColor: theme.successSoft }]}>
              <AppIcon name="check" size={16} color={theme.success} />
              <ThemedText type="small" style={{ color: theme.success, flex: 1 }}>
                Every recognized token has a prototype animation. Playback starts automatically.
              </ThemedText>
            </View>
          )}

          {translation.tokens.length > 0 && !translation.hasSupportedSigns && (
            <View style={[styles.notice, { backgroundColor: theme.dangerSoft }]}>
              <AppIcon name="alert" size={16} color={theme.danger} />
              <ThemedText type="small" style={{ color: theme.danger, flex: 1 }}>
                None of these words has a bundled sign yet, so there is nothing to play. Try a
                shorter sentence from the supported vocabulary or add a verified asset.
              </ThemedText>
            </View>
          )}

          <ThemedText type="small" themeColor="textSecondary" style={styles.disclaimer}>
            {translation.disclaimer}
          </ThemedText>
        </>
      )}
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
  supportBadge: {
    minWidth: 44,
    minHeight: 24,
    borderRadius: 999,
    paddingHorizontal: Spacing.two,
    paddingVertical: 4,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stats: {
    flexDirection: 'row',
    gap: Spacing.two,
  },
  stat: {
    flex: 1,
    borderRadius: 12,
    paddingVertical: Spacing.two,
    paddingHorizontal: Spacing.two,
    alignItems: 'center',
    gap: 1,
  },
  detailBlock: {
    gap: 5,
  },
  chipRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  chip: {
    borderRadius: 999,
    paddingHorizontal: Spacing.two,
    paddingVertical: 4,
  },
  clauseRow: {
    borderTopWidth: StyleSheet.hairlineWidth,
    paddingTop: 5,
    gap: 1,
  },
  clauseText: {
    lineHeight: 19,
  },
  clauseMeta: {
    fontSize: 12,
    lineHeight: 17,
  },
  monoLine: {
    lineHeight: 20,
  },
  notice: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: Spacing.two,
    borderRadius: 12,
    padding: Spacing.two,
  },
  noticeText: {
    flex: 1,
  },
  disclaimer: {
    lineHeight: 19,
  },
});
