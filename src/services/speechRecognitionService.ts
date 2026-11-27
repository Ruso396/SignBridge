import {
  ExpoSpeechRecognitionModule,
  RecognizerIntentExtraLanguageModel,
  type ExpoSpeechRecognitionErrorEvent,
} from 'expo-speech-recognition';
import { Platform } from 'react-native';

import type {
  SpeechEngineInfo,
  SpeechErrorInfo,
  SpeechLanguageCode,
} from '@/types/speech';

export type NativeStartOptions = {
  language: SpeechLanguageCode;
  offlineOnly: boolean;
  contextualStrings: string[];
};

export type LocaleSupport = 'supported' | 'not-supported' | 'unknown';
export type OfflineModelStatus = 'installed' | 'not-installed' | 'unknown';

export function isSpeechRecognitionAvailable(): boolean {
  try {
    return ExpoSpeechRecognitionModule.isRecognitionAvailable();
  } catch {
    return false;
  }
}

export function supportsOnDeviceRecognition(): boolean {
  try {
    return ExpoSpeechRecognitionModule.supportsOnDeviceRecognition();
  } catch {
    return false;
  }
}

export async function getSpeechEngineInfo(): Promise<SpeechEngineInfo> {
  const available = isSpeechRecognitionAvailable();
  let onDeviceSupported = false;
  let supportedLocales: string[] = [];
  let installedLocales: string[] = [];
  let localeListUnavailable = false;
  let servicePackage: string | null = null;

  try {
    onDeviceSupported = ExpoSpeechRecognitionModule.supportsOnDeviceRecognition();
  } catch {
    onDeviceSupported = false;
  }

  if (Platform.OS === 'android') {
    try {
      servicePackage = ExpoSpeechRecognitionModule.getDefaultRecognitionService().packageName || null;
    } catch {
      servicePackage = null;
    }
  }

  if (available) {
    try {
      const result = await ExpoSpeechRecognitionModule.getSupportedLocales({});
      supportedLocales = result.locales ?? [];
      installedLocales = result.installedLocales ?? [];
    } catch {
      localeListUnavailable = true;
    }
  }

  return {
    available,
    onDeviceSupported,
    servicePackage,
    supportedLocales,
    installedLocales,
    localeListUnavailable,
  };
}

function normalizeLocale(locale: string): string {
  return locale.replace('_', '-').toLowerCase();
}

export function getLocaleSupport(
  engine: SpeechEngineInfo | null,
  language: SpeechLanguageCode
): LocaleSupport {
  if (!engine || engine.supportedLocales.length === 0) {
    return 'unknown';
  }

  const target = normalizeLocale(language);
  const languagePrefix = target.split('-')[0];
  const found = engine.supportedLocales.some((locale) => {
    const normalized = normalizeLocale(locale);
    return normalized === target || normalized === languagePrefix || normalized.startsWith(`${languagePrefix}-`);
  });

  return found ? 'supported' : 'not-supported';
}

export function getOfflineModelStatus(
  engine: SpeechEngineInfo | null,
  language: SpeechLanguageCode
): OfflineModelStatus {
  if (!engine || engine.installedLocales.length === 0) {
    return 'unknown';
  }

  const target = normalizeLocale(language);
  const languagePrefix = target.split('-')[0];
  const found = engine.installedLocales.some((locale) => {
    const normalized = normalizeLocale(locale);
    return normalized === target || normalized === languagePrefix || normalized.startsWith(`${languagePrefix}-`);
  });

  return found ? 'installed' : 'not-installed';
}

export async function requestSpeechPermissions(): Promise<{
  granted: boolean;
  canAskAgain: boolean;
}> {
  try {
    const response = await ExpoSpeechRecognitionModule.requestPermissionsAsync();
    return {
      granted: response.granted,
      canAskAgain: response.canAskAgain ?? true,
    };
  } catch {
    return { granted: false, canAskAgain: false };
  }
}

export function startNativeRecognition({ language, offlineOnly, contextualStrings }: NativeStartOptions) {
  ExpoSpeechRecognitionModule.start({
    lang: language,
    interimResults: true,
    continuous: false,
    maxAlternatives: 1,
    requiresOnDeviceRecognition: offlineOnly,
    addsPunctuation: true,
    contextualStrings,
    androidIntentOptions: {
      EXTRA_LANGUAGE_MODEL: RecognizerIntentExtraLanguageModel.LANGUAGE_MODEL_WEB_SEARCH,
      EXTRA_MASK_OFFENSIVE_WORDS: false,
    },
    volumeChangeEventOptions: {
      enabled: true,
      intervalMillis: 300,
    },
  });
}

export function stopRecognition() {
  ExpoSpeechRecognitionModule.stop();
}

export function abortRecognition() {
  ExpoSpeechRecognitionModule.abort();
}

export async function downloadOfflineModel(language: SpeechLanguageCode): Promise<{
  ok: boolean;
  message: string;
}> {
  if (Platform.OS !== 'android') {
    return {
      ok: false,
      message: 'Offline model download is handled by iOS system settings, not by the app.',
    };
  }

  try {
    const result = await ExpoSpeechRecognitionModule.androidTriggerOfflineModelDownload({
      locale: language,
    });

    return {
      ok: true,
      message: result.message,
    };
  } catch {
    return {
      ok: false,
      message: 'The device could not start the offline model download. Check Android speech settings and try again.',
    };
  }
}

export function mapSpeechError(event: ExpoSpeechRecognitionErrorEvent): SpeechErrorInfo {
  const detail = event.message || undefined;

  switch (event.error) {
    case 'not-allowed':
      return {
        code: 'permission-denied',
        message: 'Microphone or speech recognition permission was denied.',
        detail,
      };
    case 'language-not-supported':
      return {
        code: 'language-not-supported',
        message:
          'The device speech provider does not support the selected language, or its offline model is not installed.',
        detail,
      };
    case 'network':
      return {
        code: 'network',
        message:
          'Speech recognition needs a network connection with this device provider. Try again online or use an installed on-device model.',
        detail,
      };
    case 'no-speech':
    case 'speech-timeout':
      return {
        code: 'no-speech',
        message: 'No speech was detected. Tap the microphone and speak clearly.',
        detail,
      };
    case 'audio-capture':
      return {
        code: 'audio-capture',
        message: 'The microphone could not capture audio. Check that no other app is using it.',
        detail,
      };
    case 'busy':
      return {
        code: 'busy',
        message: 'The device speech recognizer is busy. Wait a moment and try again.',
        detail,
      };
    case 'service-not-allowed':
      return {
        code: 'unavailable',
        message:
          'No usable speech recognition service is available on this device. Install or enable the device speech service.',
        detail,
      };
    case 'aborted':
      return {
        code: 'unknown',
        message: 'Speech recognition was cancelled.',
        detail,
      };
    default:
      return {
        code: 'unknown',
        message: 'Speech recognition failed. Please try again.',
        detail,
      };
  }
}

export function makeUnavailableError(): SpeechErrorInfo {
  return {
    code: 'unavailable',
    message:
      'Speech recognition is not available in this build. Use a development build with the expo-speech-recognition native module, then try again.',
  };
}

export function makeOfflineUnavailableError(): SpeechErrorInfo {
  return {
    code: 'offline-unavailable',
    message:
      'On-device speech recognition is not supported by this device/provider. Turn off “Offline only” or install the language model in Android settings.',
  };
}

export function makePermissionError(canAskAgain: boolean): SpeechErrorInfo {
  return {
    code: 'permission-denied',
    message: canAskAgain
      ? 'Microphone permission is required to recognize speech.'
      : 'Microphone permission is blocked. Enable it in the device Settings for SignBridge.',
  };
}

export function makeLanguageError(language: SpeechLanguageCode): SpeechErrorInfo {
  return {
    code: 'language-not-supported',
    message: `The device speech provider does not list ${language} as supported. You can still type text manually.`,
  };
}
