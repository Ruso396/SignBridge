import Constants from 'expo-constants';
import { Platform } from 'react-native';

/**
 * API base URL.
 *
 * Resolution order:
 *   1. EXPO_PUBLIC_API_BASE_URL from .env (recommended)
 *   2. expo.extra.apiBaseUrl in app.json
 *   3. Platform default
 *
 * Android emulators reach the Windows host through 10.0.2.2, not localhost.
 * A physical phone needs the PC's LAN address, for example
 * http://192.168.1.20/SignBridgeAPI.
 */
const envUrl = process.env.EXPO_PUBLIC_API_BASE_URL?.trim();
const extraUrl = (Constants.expoConfig?.extra as { apiBaseUrl?: string } | undefined)?.apiBaseUrl;

const fallback = Platform.select({
  android: 'http://192.168.1.7/SignBridgeAPI',
  default: 'http://localhost/SignBridgeAPI',
});

function trimTrailingSlashes(value: string): string {
  return value.replace(/\/+$/, '');
}

export const API_BASE_URL = trimTrailingSlashes(
  envUrl && envUrl.length > 0 ? envUrl : extraUrl && extraUrl.length > 0 ? extraUrl : fallback
);

export const API_TIMEOUT_MS = 15000;

/** Message polling cadence while the chat screen is focused and active. */
export const MESSAGE_POLL_INTERVAL_MS = 5000;

/** Conversation list refresh cadence while the chats tab is focused. */
export const CONVERSATION_POLL_INTERVAL_MS = 10000;

export const MESSAGE_PAGE_SIZE = 30;
