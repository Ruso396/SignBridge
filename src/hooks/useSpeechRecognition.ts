import { useSpeechRecognitionEvent } from 'expo-speech-recognition';
import { useEffect, useRef, useState } from 'react';

import { getTextLanguageForSpeechLanguage } from '@/data/signDictionary';
import { getSpeechContextualStrings } from '@/services/signTranslationService';
import {
  abortRecognition,
  isSpeechRecognitionAvailable,
  makeLanguageError,
  makeOfflineUnavailableError,
  makePermissionError,
  makeUnavailableError,
  mapSpeechError,
  requestSpeechPermissions,
  startNativeRecognition,
  stopRecognition,
  supportsOnDeviceRecognition,
} from '@/services/speechRecognitionService';
import type {
  SpeechErrorInfo,
  SpeechLanguageCode,
  SpeechStatus,
} from '@/types/speech';

export type UseSpeechRecognitionResult = {
  status: SpeechStatus;
  transcript: string;
  interimTranscript: string;
  finalTranscript: string;
  error: SpeechErrorInfo | null;
  volume: number;
  isListening: boolean;
  isBusy: boolean;
  start: (language: SpeechLanguageCode, offlineOnly: boolean) => Promise<void>;
  stop: () => void;
  cancel: () => void;
  reset: () => void;
  clearError: () => void;
};

export function useSpeechRecognition(): UseSpeechRecognitionResult {
  const [status, setStatus] = useState<SpeechStatus>('idle');
  const [transcript, setTranscript] = useState('');
  const [interimTranscript, setInterimTranscript] = useState('');
  const [finalTranscript, setFinalTranscript] = useState('');
  const [error, setError] = useState<SpeechErrorInfo | null>(null);
  const [volume, setVolume] = useState(-2);

  const finalTranscriptRef = useRef('');
  const hasErrorRef = useRef(false);
  const stopRequestedRef = useRef(false);
  const activeRef = useRef(false);

  useSpeechRecognitionEvent('start', () => {
    activeRef.current = true;
    setStatus('listening');
    setError(null);
    hasErrorRef.current = false;
  });

  useSpeechRecognitionEvent('result', (event) => {
    const nextTranscript = event.results[0]?.transcript?.trim() ?? '';

    if (event.isFinal) {
      finalTranscriptRef.current = nextTranscript;
      setFinalTranscript(nextTranscript);
      setInterimTranscript('');
      setTranscript(nextTranscript);

      if (nextTranscript.length > 0) {
        setStatus('recognized');
      } else {
        setStatus('processing');
      }
      return;
    }

    setInterimTranscript(nextTranscript);
    setTranscript(nextTranscript);
  });

  useSpeechRecognitionEvent('error', (event) => {
    activeRef.current = false;

    if (event.error === 'aborted') {
      return;
    }

    hasErrorRef.current = true;
    setError(mapSpeechError(event));
    setStatus('error');
    setInterimTranscript('');
  });

  useSpeechRecognitionEvent('nomatch', () => {
    activeRef.current = false;
    hasErrorRef.current = true;
    setError({
      code: 'no-speech',
      message: 'No words were recognized. Try again and speak a little more clearly.',
    });
    setStatus('error');
    setInterimTranscript('');
  });

  useSpeechRecognitionEvent('end', () => {
    activeRef.current = false;

    if (hasErrorRef.current) {
      setStatus('error');
      return;
    }

    if (finalTranscriptRef.current.length > 0) {
      setStatus('recognized');
      setTranscript(finalTranscriptRef.current);
    } else {
      setStatus(stopRequestedRef.current ? 'idle' : 'idle');
    }

    stopRequestedRef.current = false;
    setInterimTranscript('');
  });

  useSpeechRecognitionEvent('volumechange', (event) => {
    setVolume(event.value);
  });

  useEffect(() => {
    return () => {
      if (activeRef.current) {
        try {
          abortRecognition();
        } catch {
          // The native module may already be gone during teardown.
        }
      }
    };
  }, []);

  const reset = () => {
    if (activeRef.current) {
      try {
        abortRecognition();
      } catch {
        // Ignore teardown failures.
      }
    }

    activeRef.current = false;
    finalTranscriptRef.current = '';
    hasErrorRef.current = false;
    stopRequestedRef.current = false;
    setStatus('idle');
    setTranscript('');
    setInterimTranscript('');
    setFinalTranscript('');
    setError(null);
    setVolume(-2);
  };

  const cancel = () => {
    if (activeRef.current) {
      try {
        abortRecognition();
      } catch {
        // Ignore teardown failures.
      }
    }

    activeRef.current = false;
    stopRequestedRef.current = true;
    setStatus('idle');
    setInterimTranscript('');
    setTranscript(finalTranscriptRef.current);
  };

  const stop = () => {
    if (!activeRef.current && status !== 'listening' && status !== 'requesting') {
      return;
    }

    stopRequestedRef.current = true;
    setStatus('processing');

    try {
      stopRecognition();
    } catch {
      setStatus('idle');
    }
  };

  const start = async (language: SpeechLanguageCode, offlineOnly: boolean) => {
    if (status === 'listening' || status === 'requesting' || status === 'processing') {
      return;
    }

    finalTranscriptRef.current = '';
    hasErrorRef.current = false;
    stopRequestedRef.current = false;
    setStatus('requesting');
    setTranscript('');
    setInterimTranscript('');
    setFinalTranscript('');
    setError(null);
    setVolume(-2);

    if (!isSpeechRecognitionAvailable()) {
      setError(makeUnavailableError());
      setStatus('error');
      return;
    }

    const permission = await requestSpeechPermissions();
    if (!permission.granted) {
      setError(makePermissionError(permission.canAskAgain));
      setStatus('error');
      return;
    }

    if (offlineOnly && !supportsOnDeviceRecognition()) {
      setError(makeOfflineUnavailableError());
      setStatus('error');
      return;
    }

    const textLanguage = getTextLanguageForSpeechLanguage(language);

    try {
      startNativeRecognition({
        language,
        offlineOnly,
        contextualStrings: getSpeechContextualStrings(textLanguage),
      });
    } catch {
      setError(makeLanguageError(language));
      setStatus('error');
    }
  };

  return {
    status,
    transcript,
    interimTranscript,
    finalTranscript,
    error,
    volume,
    isListening: status === 'listening',
    isBusy: status === 'requesting' || status === 'processing',
    start,
    stop,
    cancel,
    reset,
    clearError: () => {
      setError(null);
      setStatus(finalTranscriptRef.current.length > 0 ? 'recognized' : 'idle');
    },
  };
}
