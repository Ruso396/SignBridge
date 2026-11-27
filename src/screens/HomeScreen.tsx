import { useCallback, useEffect, useRef, useState } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppIcon } from '@/components/app-icon';
import { AvatarStage } from '@/components/avatar-stage';
import { HistoryPanel } from '@/components/history-panel';
import { RecognizedTextCard } from '@/components/recognized-text-card';
import { SignSequenceView } from '@/components/sign-sequence-view';
import { SpeechInputPanel } from '@/components/speech-input-panel';
import { ThemedText } from '@/components/themed-text';
import { TranslationSupportCard } from '@/components/translation-support-card';
import { BottomTabInset, MaxContentWidth, Spacing } from '@/constants/theme';
import { useSignAnimationPlayer } from '@/hooks/useSignAnimationPlayer';
import { useSpeechRecognition } from '@/hooks/useSpeechRecognition';
import { useTheme } from '@/hooks/use-theme';
import {
  addHistoryEntry,
  clearHistory,
  deleteHistoryEntry,
  getRecentHistory,
} from '@/services/historyService';
import {
  getSpeechEngineInfo,
  downloadOfflineModel,
} from '@/services/speechRecognitionService';
import {
  getPhraseCount,
  getVocabularySize,
  translateToSigns,
} from '@/services/signTranslationService';
import type { HistoryEntry, TranslationResult } from '@/types/sign';
import type { SpeechEngineInfo, SpeechLanguageCode } from '@/types/speech';

export function HomeScreen() {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const speech = useSpeechRecognition();
  const player = useSignAnimationPlayer();

  const [language, setLanguage] = useState<SpeechLanguageCode>('en-IN');
  const [text, setText] = useState('');
  const [translation, setTranslation] = useState<TranslationResult | null>(null);
  const [translationError, setTranslationError] = useState<string | null>(null);
  const [translating, setTranslating] = useState(false);
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const [historyLoading, setHistoryLoading] = useState(true);
  const [historyError, setHistoryError] = useState<string | null>(null);
  const [offlineOnly, setOfflineOnly] = useState(false);
  const [engineInfo, setEngineInfo] = useState<SpeechEngineInfo | null>(null);
  const [downloadingModel, setDownloadingModel] = useState(false);
  const [modelMessage, setModelMessage] = useState<string | null>(null);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [historyOpen, setHistoryOpen] = useState(false);

  const lastAutoTranslatedRef = useRef('');
  const lastHistoryRef = useRef<{ text: string; at: number } | null>(null);
  const requestIdRef = useRef(0);
  const translateTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const mountedRef = useRef(true);

  const vocabularySize = getVocabularySize();
  const phraseCount = getPhraseCount();
  const { playTokens, stop: stopPlayer } = player;

  const refreshEngineInfo = useCallback(async () => {
    try {
      const info = await getSpeechEngineInfo();
      if (mountedRef.current) {
        setEngineInfo(info);
      }
    } catch {
      if (mountedRef.current) {
        setEngineInfo({
          available: false,
          onDeviceSupported: false,
          servicePackage: null,
          supportedLocales: [],
          installedLocales: [],
          localeListUnavailable: true,
        });
      }
    }
  }, []);

  const refreshHistory = useCallback(async () => {
    try {
      const entries = await getRecentHistory(15);
      if (mountedRef.current) {
        setHistory(entries);
        setHistoryError(null);
        setHistoryLoading(false);
      }
    } catch {
      if (mountedRef.current) {
        setHistoryError('Local history could not be loaded on this device.');
        setHistoryLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    mountedRef.current = true;

    // Defer the async reads by one tick so the first paint is not blocked and the
    // state updates happen in a callback rather than synchronously inside the effect.
    const initialLoad = setTimeout(() => {
      void refreshHistory();
      void refreshEngineInfo();
    }, 0);

    return () => {
      clearTimeout(initialLoad);
      mountedRef.current = false;
      if (translateTimerRef.current !== null) {
        clearTimeout(translateTimerRef.current);
      }
    };
  }, [refreshEngineInfo, refreshHistory]);

  const translateText = useCallback(
    (rawText: string, options?: { addToHistory?: boolean }) => {
      const normalizedText = rawText.trim();
      const requestId = requestIdRef.current + 1;
      requestIdRef.current = requestId;

      if (translateTimerRef.current !== null) {
        clearTimeout(translateTimerRef.current);
        translateTimerRef.current = null;
      }

      if (normalizedText.length === 0) {
        setTranslating(false);
        setTranslation(null);
        setTranslationError('Enter or recognize some text before translating.');
        stopPlayer();
        return;
      }

      setTranslating(true);
      setTranslationError(null);

      // Yield one frame so the loading state can paint before the synchronous
      // analysis runs. The request id makes rapid consecutive translations safe.
      translateTimerRef.current = setTimeout(() => {
        translateTimerRef.current = null;

        if (!mountedRef.current || requestId !== requestIdRef.current) {
          return;
        }

        const result = translateToSigns(normalizedText);

        setText(normalizedText);
        setTranslation(result);
        setTranslating(false);

        // Auto-play only when at least one sign has a playable asset. Unsupported
        // words are reported in the UI and skipped by the timeline.
        if (result.hasSupportedSigns) {
          playTokens(result.tokens);
        } else {
          stopPlayer();
        }

        if (options?.addToHistory === false) {
          return;
        }

        const previous = lastHistoryRef.current;
        const isDuplicate =
          previous !== null &&
          previous.text === normalizedText &&
          Date.now() - previous.at < 6000;

        if (isDuplicate) {
          return;
        }

        lastHistoryRef.current = { text: normalizedText, at: Date.now() };

        void addHistoryEntry({
          sourceText: normalizedText,
          language: result.language,
          signLabels: result.tokens.map((token) => token.label),
          supportedCount: result.supportedAnimationCount,
          unsupportedCount: result.unsupportedCount,
        })
          .then((entry) => {
            if (mountedRef.current) {
              setHistory((current) => [entry, ...current].slice(0, 15));
              setHistoryError(null);
            }
          })
          .catch(() => {
            if (mountedRef.current) {
              setHistoryError('This translation could not be saved to local history.');
            }
          });
      }, 0);
    },
    [playTokens, stopPlayer]
  );

  useEffect(() => {
    if (
      speech.status === 'recognized' &&
      speech.finalTranscript.trim().length > 0 &&
      speech.finalTranscript.trim() !== lastAutoTranslatedRef.current
    ) {
      const recognized = speech.finalTranscript.trim();
      lastAutoTranslatedRef.current = recognized;
      translateText(recognized, { addToHistory: true });
    }
  }, [speech.finalTranscript, speech.status, translateText]);

  const handleMicPress = () => {
    if (speech.isListening) {
      speech.stop();
      return;
    }

    lastAutoTranslatedRef.current = '';
    setModelMessage(null);
    void speech.start(language, offlineOnly);
  };

  const handleLanguageChange = (nextLanguage: SpeechLanguageCode) => {
    if (speech.isListening || speech.isBusy) {
      speech.cancel();
    }

    // This only changes the microphone language. Typed text is still detected
    // automatically, so an existing translation must not be rebuilt or replayed.
    setLanguage(nextLanguage);
    setModelMessage(null);
    lastAutoTranslatedRef.current = '';
  };

  const handleClearText = () => {
    requestIdRef.current += 1;
    if (translateTimerRef.current !== null) {
      clearTimeout(translateTimerRef.current);
      translateTimerRef.current = null;
    }

    setText('');
    setTranslation(null);
    setTranslationError(null);
    setTranslating(false);
    lastAutoTranslatedRef.current = '';
    speech.reset();
    stopPlayer();
  };

  const handleSelectExample = (example: string) => {
    setText(example);
    setTranslationError(null);
  };

  const handleTranslatePress = () => {
    translateText(text, { addToHistory: true });
  };

  const handleOfflineOnlyChange = (value: boolean) => {
    setOfflineOnly(value);
    setModelMessage(null);
  };

  const handleDownloadModel = async () => {
    setDownloadingModel(true);
    setModelMessage(null);

    const result = await downloadOfflineModel(language);

    if (mountedRef.current) {
      setDownloadingModel(false);
      setModelMessage(result.message);
      void refreshEngineInfo();
    }
  };

  const handleSelectHistory = (entry: HistoryEntry) => {
    setText(entry.sourceText);
    setTranslationError(null);
    translateText(entry.sourceText, { addToHistory: false });
  };

  const handleDeleteHistory = (entry: HistoryEntry) => {
    setHistory((current) => current.filter((item) => item.id !== entry.id));
    void deleteHistoryEntry(entry.id).catch(() => {
      if (mountedRef.current) {
        setHistoryError('That history entry could not be deleted.');
        void refreshHistory();
      }
    });
  };

  const handleClearHistory = () => {
    setHistory([]);
    void clearHistory().catch(() => {
      if (mountedRef.current) {
        setHistoryError('History could not be cleared.');
        void refreshHistory();
      }
    });
  };

  const currentTokenIndex = player.currentSegment?.tokenIndex ?? null;
  const tokenCount = translation?.tokens.length ?? 0;
  const signNumber =
    player.currentSegment?.signIndex !== null &&
    player.currentSegment?.signIndex !== undefined
      ? player.currentSegment.signIndex + 1
      : null;
  const totalDurationMs = player.timeline?.totalDurationMs ?? 0;

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: theme.background }]}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: insets.bottom + BottomTabInset + Spacing.four },
        ]}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="interactive"
        showsVerticalScrollIndicator={false}>
        <View style={styles.content}>
          <View style={styles.header}>
            <View style={styles.brandRow}>
              <View style={[styles.logo, { backgroundColor: theme.brand }]}>
                <AppIcon name="wave" size={24} color={theme.textInverse} />
              </View>
              <View style={styles.brandText}>
                <ThemedText style={styles.appTitle}>SIGN BRIDGE</ThemedText>
                <ThemedText type="small" themeColor="textSecondary">
                  Voice to Indian Sign Language
                </ThemedText>
              </View>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Open translation history"
                onPress={() => setHistoryOpen(true)}
                style={[styles.headerIconButton, { backgroundColor: theme.surface }]}>
                <AppIcon name="history" size={21} color={theme.text} />
              </Pressable>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Open settings"
                onPress={() => setSettingsOpen(true)}
                style={[styles.headerIconButton, { backgroundColor: theme.surface }]}>
                <AppIcon name="settings" size={21} color={theme.text} />
              </Pressable>
            </View>
          </View>

          <AvatarStage
            pose={player.pose}
            currentToken={player.currentToken}
            currentTokenIndex={currentTokenIndex}
            tokenCount={tokenCount}
            signNumber={signNumber}
            status={player.status}
            overallProgress={player.overallProgress}
            positionMs={player.positionMs}
            totalDurationMs={totalDurationMs}
            hasSequence={player.hasSequence}
            speed={player.speed}
            languageLabel={translation?.languageLabel ?? null}
            loading={translating}
            onSpeedChange={player.setSpeed}
            onPlay={player.play}
            onPause={player.pause}
            onResume={player.resume}
            onReplay={player.replay}
            onStop={player.stop}
          />

          <RecognizedTextCard
            value={text}
            onChangeText={(next) => {
              setText(next);
              if (translationError) {
                setTranslationError(null);
              }
            }}
            interimText={speech.interimTranscript}
            listening={speech.isListening}
            onClear={handleClearText}
            onTranslate={handleTranslatePress}
            onSelectExample={handleSelectExample}
            loading={translating}
          />

          {translation && (
            <SignSequenceView
              tokens={translation.tokens}
              currentTokenIndex={currentTokenIndex}
            />
          )}

          <View style={styles.footer}>
            <ThemedText type="small" themeColor="textSecondary" style={styles.footerText}>
              SignBridge v2 prototype • automatic language detection • device speech recognition
            </ThemedText>
            <ThemedText type="small" themeColor="textSecondary" style={styles.footerText}>
              See the Info tab for sign sources, offline limitations, and build notes.
            </ThemedText>
          </View>
        </View>
      </ScrollView>

      <Modal
        animationType="slide"
        transparent
        visible={settingsOpen}
        onRequestClose={() => setSettingsOpen(false)}>
        <View style={styles.modalBackdrop}>
          <View style={[styles.modalSheet, { backgroundColor: theme.background }]}>
            <View style={styles.modalHeader}>
              <ThemedText type="subtitle">Settings</ThemedText>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Close settings"
                onPress={() => setSettingsOpen(false)}
                style={[styles.modalClose, { backgroundColor: theme.surface }]}>
                <AppIcon name="clear" size={18} color={theme.text} />
              </Pressable>
            </View>
            <ScrollView
              showsVerticalScrollIndicator={false}
              contentContainerStyle={styles.modalContent}>
              <SpeechInputPanel
                language={language}
                onLanguageChange={handleLanguageChange}
                status={speech.status}
                error={speech.error}
                interimTranscript={speech.interimTranscript}
                finalTranscript={speech.finalTranscript}
                volume={speech.volume}
                isListening={speech.isListening}
                isBusy={speech.isBusy}
                onMicPress={handleMicPress}
                offlineOnly={offlineOnly}
                onOfflineOnlyChange={handleOfflineOnlyChange}
                engineInfo={engineInfo}
                onDownloadModel={handleDownloadModel}
                downloadingModel={downloadingModel}
                modelMessage={modelMessage}
              />

              <TranslationSupportCard
                translation={translation}
                error={translationError}
                vocabularySize={vocabularySize}
                phraseCount={phraseCount}
                loading={translating}
              />
            </ScrollView>
          </View>
        </View>
      </Modal>

      <Modal
        animationType="slide"
        transparent
        visible={historyOpen}
        onRequestClose={() => setHistoryOpen(false)}>
        <View style={styles.modalBackdrop}>
          <View style={[styles.modalSheet, { backgroundColor: theme.background }]}>
            <View style={styles.modalHeader}>
              <ThemedText type="subtitle">Recent sentences</ThemedText>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Close translation history"
                onPress={() => setHistoryOpen(false)}
                style={[styles.modalClose, { backgroundColor: theme.surface }]}>
                <AppIcon name="clear" size={18} color={theme.text} />
              </Pressable>
            </View>
            <ScrollView
              showsVerticalScrollIndicator={false}
              contentContainerStyle={styles.modalContent}>
              <HistoryPanel
                entries={history}
                onSelect={(entry) => {
                  setHistoryOpen(false);
                  handleSelectHistory(entry);
                }}
                onClear={handleClearHistory}
                onDelete={handleDeleteHistory}
                loading={historyLoading}
                error={historyError}
              />
            </ScrollView>
          </View>
        </View>
      </Modal>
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
    gap: Spacing.three,
    paddingTop: Spacing.two,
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
  brandText: {
    flex: 1,
    gap: 1,
  },
  headerIconButton: {
    width: 42,
    height: 42,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalBackdrop: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(15, 23, 42, 0.42)',
  },
  modalSheet: {
    maxHeight: '88%',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingTop: Spacing.three,
  },
  modalHeader: {
    minHeight: 48,
    paddingHorizontal: Spacing.three,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  modalClose: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalContent: {
    paddingHorizontal: Spacing.three,
    paddingBottom: Spacing.four,
    gap: Spacing.three,
  },
  appTitle: {
    fontSize: 30,
    lineHeight: 36,
    fontWeight: 800,
    letterSpacing: 1.4,
  },
  headerBadges: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.two,
  },
  headerBadge: {
    borderRadius: 999,
    paddingHorizontal: Spacing.two,
    paddingVertical: 5,
  },
  prototypeBanner: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: Spacing.two,
    borderRadius: 14,
    padding: Spacing.three,
  },
  footer: {
    gap: 4,
    paddingVertical: Spacing.three,
    alignItems: 'center',
  },
  footerText: {
    textAlign: 'center',
    lineHeight: 19,
  },
});
