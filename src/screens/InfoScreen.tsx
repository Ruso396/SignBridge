import { ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppIcon } from '@/components/app-icon';
import { ExternalLink } from '@/components/external-link';
import { ThemedText } from '@/components/themed-text';
import { BottomTabInset, MaxContentWidth, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import {
  ANIMATION_COUNT,
  getSignAnimation,
} from '@/data/signAnimationMap';
import {
  GENUINE_ASSET_NOTES,
  OFFLINE_LIMITS,
  PROCEDURAL_ANIMATION_LICENSE,
  PROCEDURAL_ANIMATION_SOURCE,
  SIGN_DATA_RESOURCES,
  SIGN_REVIEW_STATUS,
  SPEECH_ENGINE_NOTES,
  FUTURE_WORK_NOTES,
} from '@/data/signAssets';
import { SIGN_DICTIONARY } from '@/data/signDictionary';
import { getPhraseCount } from '@/services/signTranslationService';
import { getAssetRegistryStats } from '@/services/signAssetRegistry';
import type { SignCategory } from '@/types/sign';

const CATEGORY_LABELS: Record<SignCategory, string> = {
  greeting: 'Greetings',
  courtesy: 'Courtesy',
  response: 'Responses',
  question: 'Questions',
  people: 'People',
  place: 'Places',
  need: 'Needs',
  action: 'Actions',
  emotion: 'Emotions',
  time: 'Time',
  object: 'Objects',
  health: 'Health',
  education: 'Education',
  transport: 'Transport',
};

const CATEGORY_ORDER: SignCategory[] = [
  'greeting',
  'courtesy',
  'response',
  'question',
  'people',
  'place',
  'need',
  'action',
  'emotion',
  'time',
  'health',
  'education',
  'object',
  'transport',
];

const BUILD_COMMANDS = [
  'npx expo start',
  'npx expo run:android',
  'npx expo prebuild --platform android',
  'npx tsc --noEmit',
  'npx eslint .',
  'npx tsx scripts/verify-engine.ts',
  'npx expo-doctor',
];

export function InfoScreen() {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const phraseCount = getPhraseCount();
  const assetStats = getAssetRegistryStats();

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: theme.background }]}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: insets.bottom + BottomTabInset + Spacing.four },
        ]}
        showsVerticalScrollIndicator={false}>
        <View style={styles.content}>
          <View style={styles.header}>
            <View style={[styles.logo, { backgroundColor: theme.brand }]}>
              <AppIcon name="wave" size={24} color={theme.textInverse} />
            </View>
            <View style={styles.headerText}>
              <ThemedText style={styles.title}>ABOUT SIGN BRIDGE</ThemedText>
              <ThemedText type="small" themeColor="textSecondary">
                What works, what is prototype, and what still needs verified ISL assets.
              </ThemedText>
            </View>
          </View>

          <View
            style={[
              styles.card,
              { backgroundColor: theme.warningSoft, borderColor: theme.warning },
            ]}>
            <View style={styles.cardTitleRow}>
              <AppIcon name="alert" size={18} color={theme.warning} />
              <ThemedText type="smallBold" style={{ color: theme.warning }}>
                SIGN REVIEW STATUS
              </ThemedText>
            </View>
            <ThemedText type="small" style={{ color: theme.warning }}>
              {SIGN_REVIEW_STATUS}
            </ThemedText>
            <ThemedText type="small" style={{ color: theme.warning, opacity: 0.9 }}>
              The avatar is animated and controlled by a real clip timeline, but a convincing
              movement is not the same as a linguistically verified sign.
            </ThemedText>
          </View>

          <View
            style={[styles.card, { backgroundColor: theme.surfaceRaised, borderColor: theme.border }]}>
            <ThemedText type="smallBold" themeColor="textSecondary" style={styles.eyebrow}>
              IMPLEMENTED IN V2
            </ThemedText>
            {[
              'Automatic language detection for English, Tamil script, romanized Tamil, and mixed input — no manual language choice for typed text.',
              'Clause segmentation, intent tagging, and phrase-first longest-match translation.',
              'Automatic multi-word alias rules generated from the sign dictionary.',
              'Microphone speech recognition through the device provider (Android SpeechRecognizer / iOS SFSpeechRecognizer).',
              'Visible procedural 2D avatar driven by authored keyframe clips.',
              'Automatic playback after translation, with pause, resume, replay, stop, speed control, progress, and completion state.',
              'Unsupported-word and omitted-grammar reporting, with partial playback instead of invented signs.',
              'Local translation history with no login or backend (SQLite on native, browser storage on web).',
              'Optional on-device-only recognition preference and Android model-download trigger.',
            ].map((item) => (
              <View key={item} style={styles.bulletRow}>
                <AppIcon name="check" size={16} color={theme.success} />
                <ThemedText type="small" style={styles.bulletText}>
                  {item}
                </ThemedText>
              </View>
            ))}
          </View>

          <View
            style={[styles.card, { backgroundColor: theme.surfaceRaised, borderColor: theme.border }]}>
            <ThemedText type="smallBold" themeColor="textSecondary" style={styles.eyebrow}>
              SIGN VOCABULARY
            </ThemedText>
            <ThemedText type="small" themeColor="textSecondary">
              {SIGN_DICTIONARY.length} vocabulary entries, {ANIMATION_COUNT} unique authored
              animations, and {phraseCount} phrase rules. HELLO/HI and I/ME intentionally share
              clips. Asset registry: {assetStats.playable} playable of {assetStats.total} entries.
            </ThemedText>

            {CATEGORY_ORDER.map((category) => {
              const entries = SIGN_DICTIONARY.filter((entry) => entry.category === category);
              if (entries.length === 0) {
                return null;
              }

              return (
                <View key={category} style={styles.categoryBlock}>
                  <ThemedText type="smallBold" style={{ color: theme.brandStrong }}>
                    {CATEGORY_LABELS[category]}
                  </ThemedText>
                  {entries.map((entry) => {
                    const animation = getSignAnimation(entry.animationKey);
                    return (
                      <View
                        key={entry.id}
                        style={[styles.signRow, { borderColor: theme.border }]}>
                        <View style={styles.signHeader}>
                          <ThemedText type="smallBold" style={styles.signLabel}>
                            {entry.label}
                          </ThemedText>
                          <View
                            style={[
                              styles.signBadge,
                              {
                                backgroundColor: animation
                                  ? theme.successSoft
                                  : theme.warningSoft,
                              },
                            ]}>
                            <ThemedText
                              type="small"
                              style={{
                                color: animation ? theme.success : theme.warning,
                                fontSize: 9,
                              }}>
                              {animation ? 'ANIMATED' : 'NO ANIMATION'}
                            </ThemedText>
                          </View>
                          <View
                            style={[styles.signBadge, { backgroundColor: theme.backgroundElement }]}>
                            <ThemedText type="small" themeColor="textSecondary" style={{ fontSize: 9 }}>
                              PROTOTYPE
                            </ThemedText>
                          </View>
                        </View>
                        <ThemedText type="small" themeColor="textSecondary">
                          {entry.meaning}
                        </ThemedText>
                        <ThemedText type="small" themeColor="textSecondary" style={styles.movement}>
                          Movement: {entry.movementNotes}
                        </ThemedText>
                      </View>
                    );
                  })}
                </View>
              );
            })}

            <View style={[styles.sourceBox, { backgroundColor: theme.surface }]}>
              <ThemedText type="smallBold" themeColor="textSecondary">
                ANIMATION PROVENANCE
              </ThemedText>
              <ThemedText type="small" themeColor="textSecondary">
                {PROCEDURAL_ANIMATION_SOURCE}
              </ThemedText>
              <ThemedText type="small" themeColor="textSecondary">
                License: {PROCEDURAL_ANIMATION_LICENSE}
              </ThemedText>
            </View>
          </View>

          <View
            style={[styles.card, { backgroundColor: theme.surfaceRaised, borderColor: theme.border }]}>
            <ThemedText type="smallBold" themeColor="textSecondary" style={styles.eyebrow}>
              GENUINE ASSET STATUS
            </ThemedText>
            {GENUINE_ASSET_NOTES.map((note) => (
              <View key={note} style={styles.bulletRow}>
                <View style={[styles.dot, { backgroundColor: theme.warning }]} />
                <ThemedText type="small" style={styles.bulletText}>
                  {note}
                </ThemedText>
              </View>
            ))}
          </View>

          <View
            style={[styles.card, { backgroundColor: theme.surfaceRaised, borderColor: theme.border }]}>
            <ThemedText type="smallBold" themeColor="textSecondary" style={styles.eyebrow}>
              SPEECH AND OFFLINE LIMITATIONS
            </ThemedText>
            {SPEECH_ENGINE_NOTES.map((note) => (
              <View key={note} style={styles.bulletRow}>
                <View style={[styles.dot, { backgroundColor: theme.brand }]} />
                <ThemedText type="small" style={styles.bulletText}>
                  {note}
                </ThemedText>
              </View>
            ))}
            <ThemedText type="smallBold" themeColor="textSecondary" style={styles.subheading}>
              OFFLINE LIMITS
            </ThemedText>
            {OFFLINE_LIMITS.map((note) => (
              <View key={note} style={styles.bulletRow}>
                <View style={[styles.dot, { backgroundColor: theme.textSecondary }]} />
                <ThemedText type="small" style={styles.bulletText}>
                  {note}
                </ThemedText>
              </View>
            ))}
          </View>

          <View
            style={[styles.card, { backgroundColor: theme.surfaceRaised, borderColor: theme.border }]}>
            <ThemedText type="smallBold" themeColor="textSecondary" style={styles.eyebrow}>
              COST, PRIVACY, AND ACCOUNTS
            </ThemedText>
            <ThemedText type="small">
              API cost is zero. SignBridge has no paid API keys, no login, no Firebase
              authentication, and no required cloud backend.
            </ThemedText>
            <ThemedText type="small" themeColor="textSecondary">
              Speech recognition is provided by the device. Depending on the device/provider and
              the “Offline only” setting, audio may be processed by the device speech provider. The
              app does not store audio recordings. Translation history stays in local SQLite (or
              browser storage on web).
            </ThemedText>
          </View>

          <View
            style={[styles.card, { backgroundColor: theme.surfaceRaised, borderColor: theme.border }]}>
            <ThemedText type="smallBold" themeColor="textSecondary" style={styles.eyebrow}>
              VERIFIED SOURCES / RESEARCH REFERENCES
            </ThemedText>
            <ThemedText type="small" themeColor="textSecondary">
              These links are references only. No third-party dataset or animation clip is bundled.
            </ThemedText>
            {SIGN_DATA_RESOURCES.map((resource) => (
              <View key={resource.url} style={[styles.resourceRow, { borderColor: theme.border }]}>
                <ExternalLink href={resource.url}>
                  <ThemedText type="linkPrimary">{resource.title}</ThemedText>
                </ExternalLink>
                <ThemedText type="small" themeColor="textSecondary">
                  {resource.note}
                </ThemedText>
              </View>
            ))}
          </View>

          <View
            style={[styles.card, { backgroundColor: theme.surfaceRaised, borderColor: theme.border }]}>
            <ThemedText type="smallBold" themeColor="textSecondary" style={styles.eyebrow}>
              BUILD AND RUN
            </ThemedText>
            <ThemedText type="small" themeColor="textSecondary">
              Speech recognition is a native module, so use a development build. Expo Go is not
              sufficient.
            </ThemedText>
            {BUILD_COMMANDS.map((command) => (
              <ThemedText key={command} type="code" style={styles.codeLine}>
                {command}
              </ThemedText>
            ))}
          </View>

          <View
            style={[styles.card, { backgroundColor: theme.surfaceRaised, borderColor: theme.border }]}>
            <ThemedText type="smallBold" themeColor="textSecondary" style={styles.eyebrow}>
              NEXT STEPS
            </ThemedText>
            {FUTURE_WORK_NOTES.map((note) => (
              <View key={note} style={styles.bulletRow}>
                <View style={[styles.dot, { backgroundColor: theme.textSecondary }]} />
                <ThemedText type="small" style={styles.bulletText}>
                  {note}
                </ThemedText>
              </View>
            ))}
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    alignItems: 'center',
    paddingTop: Spacing.four,
  },
  content: {
    width: '100%',
    maxWidth: MaxContentWidth,
    paddingHorizontal: Spacing.three,
    gap: Spacing.three,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.three,
    paddingTop: Spacing.two,
  },
  logo: {
    width: 52,
    height: 52,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerText: {
    flex: 1,
    gap: 2,
  },
  title: {
    fontSize: 24,
    lineHeight: 30,
    fontWeight: 800,
    letterSpacing: 1,
  },
  card: {
    borderWidth: StyleSheet.hairlineWidth,
    borderRadius: 18,
    padding: Spacing.three,
    gap: Spacing.two,
  },
  cardTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
  },
  eyebrow: {
    fontSize: 11,
    letterSpacing: 1.1,
  },
  bulletRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: Spacing.two,
  },
  bulletText: {
    flex: 1,
    lineHeight: 20,
  },
  subheading: {
    marginTop: Spacing.two,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    marginTop: 7,
  },
  categoryBlock: {
    gap: Spacing.two,
    marginTop: Spacing.two,
  },
  signRow: {
    borderTopWidth: StyleSheet.hairlineWidth,
    paddingTop: Spacing.two,
    gap: 2,
  },
  signHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: Spacing.one,
  },
  signLabel: {
    minWidth: 82,
  },
  signBadge: {
    borderRadius: 999,
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  movement: {
    lineHeight: 18,
  },
  sourceBox: {
    borderRadius: 12,
    padding: Spacing.two,
    gap: 3,
    marginTop: Spacing.two,
  },
  resourceRow: {
    borderTopWidth: StyleSheet.hairlineWidth,
    paddingTop: Spacing.two,
    gap: 2,
  },
  codeLine: {
    backgroundColor: 'rgba(127,127,127,0.12)',
    borderRadius: 6,
    paddingHorizontal: Spacing.two,
    paddingVertical: 5,
    overflow: 'hidden',
  },
});
