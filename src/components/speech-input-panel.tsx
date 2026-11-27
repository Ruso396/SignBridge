import { Pressable, StyleSheet, Switch, View } from 'react-native';

import { AppIcon } from '@/components/app-icon';
import { LanguageSelector } from '@/components/language-selector';
import { MicrophoneButton } from '@/components/microphone-button';
import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import {
  getLocaleSupport,
  getOfflineModelStatus,
} from '@/services/speechRecognitionService';
import type {
  SpeechEngineInfo,
  SpeechErrorInfo,
  SpeechLanguageCode,
  SpeechStatus,
} from '@/types/speech';

type SpeechInputPanelProps = {
  language: SpeechLanguageCode;
  onLanguageChange: (language: SpeechLanguageCode) => void;
  status: SpeechStatus;
  error: SpeechErrorInfo | null;
  interimTranscript: string;
  finalTranscript: string;
  volume: number;
  isListening: boolean;
  isBusy: boolean;
  onMicPress: () => void;
  offlineOnly: boolean;
  onOfflineOnlyChange: (value: boolean) => void;
  engineInfo: SpeechEngineInfo | null;
  onDownloadModel: () => void;
  downloadingModel: boolean;
  modelMessage: string | null;
};

function getStatusCopy(status: SpeechStatus, isListening: boolean) {
  switch (status) {
    case 'requesting':
      return 'Requesting microphone permission…';
    case 'listening':
      return isListening ? 'Listening… tap the microphone to stop' : 'Listening…';
    case 'processing':
      return 'Processing speech…';
    case 'recognized':
      return 'Speech recognized';
    case 'error':
      return 'Speech recognition error';
    default:
      return 'Tap the microphone and speak';
  }
}

function VolumeMeter({ volume }: { volume: number }) {
  const theme = useTheme();
  const normalized = Math.max(0, Math.min(1, (volume + 2) / 12));
  const activeBars = Math.max(1, Math.round(normalized * 6));

  return (
    <View
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={styles.volumeMeter}>
      {Array.from({ length: 6 }).map((_, index) => (
        <View
          key={index}
          style={[
            styles.volumeBar,
            {
              height: 6 + index * 3,
              backgroundColor: index < activeBars ? theme.brand : theme.border,
            },
          ]}
        />
      ))}
    </View>
  );
}

export function SpeechInputPanel({
  language,
  onLanguageChange,
  status,
  error,
  interimTranscript,
  finalTranscript,
  volume,
  isListening,
  isBusy,
  onMicPress,
  offlineOnly,
  onOfflineOnlyChange,
  engineInfo,
  onDownloadModel,
  downloadingModel,
  modelMessage,
}: SpeechInputPanelProps) {
  const theme = useTheme();
  const localeSupport = getLocaleSupport(engineInfo, language);
  const modelStatus = getOfflineModelStatus(engineInfo, language);
  const languageUnsupported = localeSupport === 'not-supported';

  return (
    <View
      style={[
        styles.card,
        { backgroundColor: theme.surfaceRaised, borderColor: theme.border },
      ]}>
      <View style={styles.header}>
        <View style={styles.headerText}>
          <ThemedText type="smallBold" themeColor="textSecondary" style={styles.eyebrow}>
            VOICE INPUT
          </ThemedText>
          <ThemedText type="small" themeColor="textSecondary">
            Device speech recognition — no paid API
          </ThemedText>
        </View>
        <View
          style={[
            styles.engineBadge,
            {
              backgroundColor:
                engineInfo === null
                  ? theme.surface
                  : engineInfo.available
                    ? theme.successSoft
                    : theme.dangerSoft,
            },
          ]}>
          <View
            style={[
              styles.engineDot,
              {
                backgroundColor:
                  engineInfo === null
                    ? theme.textSecondary
                    : engineInfo.available
                      ? theme.success
                      : theme.danger,
              },
            ]}
          />
          <ThemedText
            type="small"
            style={{
              color:
                engineInfo === null
                  ? theme.textSecondary
                  : engineInfo.available
                    ? theme.success
                    : theme.danger,
              fontSize: 10,
            }}>
            {engineInfo === null ? 'CHECKING' : engineInfo.available ? 'AVAILABLE' : 'UNAVAILABLE'}
          </ThemedText>
        </View>
      </View>

      <LanguageSelector value={language} onChange={onLanguageChange} disabled={isListening} />

      <View style={styles.micArea}>
        <MicrophoneButton status={status} onPress={onMicPress} />

        <View style={styles.statusArea}>
          <ThemedText
            accessibilityLiveRegion="polite"
            type="default"
            style={[
              styles.statusText,
              { color: status === 'error' ? theme.danger : theme.text },
            ]}>
            {getStatusCopy(status, isListening)}
          </ThemedText>

          {isListening && <VolumeMeter volume={volume} />}

          {finalTranscript.length > 0 && status !== 'error' && (
            <ThemedText type="small" themeColor="textSecondary" numberOfLines={2}>
              “{finalTranscript}”
            </ThemedText>
          )}

          {isListening && interimTranscript.length === 0 && (
            <ThemedText type="small" themeColor="textSecondary">
              Say something like “Hi, how are you?”
            </ThemedText>
          )}
        </View>
      </View>

      {error && (
        <View
          accessibilityLiveRegion="assertive"
          style={[styles.errorCard, { backgroundColor: theme.dangerSoft, borderColor: theme.danger }]}>
          <AppIcon name="alert" size={18} color={theme.danger} />
          <View style={styles.errorText}>
            <ThemedText type="smallBold" style={{ color: theme.danger }}>
              {error.message}
            </ThemedText>
            {error.detail && (
              <ThemedText type="small" style={{ color: theme.danger, opacity: 0.9 }}>
                {error.detail}
              </ThemedText>
            )}
          </View>
        </View>
      )}

      {languageUnsupported && !error && (
        <View style={[styles.infoCard, { backgroundColor: theme.warningSoft }]}>
          <AppIcon name="alert" size={16} color={theme.warning} />
          <ThemedText type="small" style={{ color: theme.warning, flex: 1 }}>
            {language === 'ta-IN' ? 'Tamil' : 'English'} recognition is not listed as supported by
            this device provider. You can still enter {language === 'ta-IN' ? 'Tamil' : 'English'} text
            manually.
          </ThemedText>
        </View>
      )}

      <View style={[styles.offlineRow, { borderColor: theme.border }]}>
        <View style={styles.offlineText}>
          <ThemedText type="smallBold">Offline only</ThemedText>
          <ThemedText type="small" themeColor="textSecondary" style={styles.offlineHint}>
            {engineInfo?.onDeviceSupported
              ? modelStatus === 'installed'
                ? 'An on-device language model is installed for this language.'
                : 'Requires a compatible on-device speech model. Online recognition may otherwise be used.'
              : 'This device/provider does not report on-device recognition support.'}
          </ThemedText>
        </View>
        <Switch
          accessibilityLabel="Offline speech recognition only"
          accessibilityHint="Prevents audio from being sent to a network speech service when supported."
          value={offlineOnly}
          onValueChange={onOfflineOnlyChange}
          trackColor={{ false: theme.backgroundSelected, true: theme.brand }}
          thumbColor="#FFFFFF"
          ios_backgroundColor={theme.backgroundSelected}
        />
      </View>

      {offlineOnly && engineInfo?.onDeviceSupported && modelStatus !== 'installed' && (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Download offline speech model"
          accessibilityHint="Opens the Android speech model download flow for the selected language."
          accessibilityState={{ disabled: downloadingModel, busy: downloadingModel }}
          disabled={downloadingModel}
          onPress={onDownloadModel}
          style={({ pressed }) => [
            styles.downloadButton,
            {
              backgroundColor: theme.brandSoft,
              borderColor: theme.brand,
              opacity: downloadingModel ? 0.5 : pressed ? 0.75 : 1,
            },
          ]}>
          <ThemedText type="smallBold" style={{ color: theme.brandStrong }}>
            {downloadingModel ? 'Starting model download…' : 'Download offline language model'}
          </ThemedText>
        </Pressable>
      )}

      {modelMessage && (
        <ThemedText type="small" themeColor="textSecondary">
          {modelMessage}
        </ThemedText>
      )}

      <View style={styles.engineFooter}>
        <ThemedText type="small" themeColor="textSecondary">
          Provider: {engineInfo?.servicePackage ?? 'device default'}
        </ThemedText>
        <ThemedText type="small" themeColor="textSecondary">
          Locale: {language}
        </ThemedText>
      </View>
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
  engineBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    borderRadius: 999,
    paddingHorizontal: Spacing.two,
    paddingVertical: 4,
  },
  engineDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  micArea: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.three,
  },
  statusArea: {
    flex: 1,
    gap: Spacing.two,
  },
  statusText: {
    fontSize: 17,
    lineHeight: 24,
    fontWeight: 600,
  },
  volumeMeter: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 4,
    height: 24,
  },
  volumeBar: {
    width: 5,
    borderRadius: 3,
  },
  errorCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: Spacing.two,
    borderWidth: 1,
    borderRadius: 12,
    padding: Spacing.two,
  },
  errorText: {
    flex: 1,
    gap: 2,
  },
  infoCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: Spacing.two,
    borderRadius: 12,
    padding: Spacing.two,
  },
  offlineRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.three,
    borderTopWidth: StyleSheet.hairlineWidth,
    paddingTop: Spacing.three,
  },
  offlineText: {
    flex: 1,
    gap: 2,
  },
  offlineHint: {
    lineHeight: 18,
  },
  downloadButton: {
    minHeight: 44,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: Spacing.three,
  },
  engineFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: Spacing.two,
    flexWrap: 'wrap',
  },
});
