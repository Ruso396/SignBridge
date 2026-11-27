import type { TextLanguage } from '@/types/sign';

export type SpeechLanguageCode = 'en-IN' | 'ta-IN';

export type SpeechLanguage = {
  code: SpeechLanguageCode;
  label: string;
  nativeLabel: string;
  textLanguage: TextLanguage;
};

export const SPEECH_LANGUAGES: SpeechLanguage[] = [
  {
    code: 'en-IN',
    label: 'English',
    nativeLabel: 'English (India)',
    textLanguage: 'en',
  },
  {
    code: 'ta-IN',
    label: 'Tamil',
    nativeLabel: 'தமிழ்',
    textLanguage: 'ta',
  },
];

export type SpeechStatus =
  | 'idle'
  | 'requesting'
  | 'listening'
  | 'processing'
  | 'recognized'
  | 'error';

export type SpeechErrorCode =
  | 'unavailable'
  | 'permission-denied'
  | 'language-not-supported'
  | 'network'
  | 'no-speech'
  | 'audio-capture'
  | 'busy'
  | 'offline-unavailable'
  | 'unknown';

export type SpeechErrorInfo = {
  code: SpeechErrorCode;
  message: string;
  detail?: string;
};

export type SpeechEngineInfo = {
  available: boolean;
  onDeviceSupported: boolean;
  servicePackage: string | null;
  supportedLocales: string[];
  installedLocales: string[];
  localeListUnavailable: boolean;
};

export type StartSpeechOptions = {
  language: SpeechLanguageCode;
  offlineOnly: boolean;
};
