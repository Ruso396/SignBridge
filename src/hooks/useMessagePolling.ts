import { useEffect, useRef } from 'react';
import { AppState } from 'react-native';

import { MESSAGE_POLL_INTERVAL_MS } from '@/config/api';
import { chatApi } from '@/services/chatService';
import type { ChatMessage } from '@/types/chat';

export type PollResult = {
  messages: ChatMessage[];
  ownMessageStatus: Record<string, ChatMessage['status']>;
  cursor: number;
};

/**
 * Cursor-based polling for a single conversation.
 *
 * Only messages newer than the local cursor are requested, so a long
 * conversation is never re-fetched. Polling pauses while the app is in the
 * background (the interval callback exits early) and runs an immediate catch-up
 * request when the app returns to the foreground.
 *
 * This is polling, not a WebSocket connection. The API shape (conversation_id +
 * after_id -> new messages) can later be swapped for a socket without changing
 * the chat screen.
 */
export function useMessagePolling({
  conversationId,
  enabled,
  cursor,
  onResult,
  intervalMs = MESSAGE_POLL_INTERVAL_MS,
}: {
  conversationId: number;
  enabled: boolean;
  cursor: number;
  onResult: (result: PollResult) => void;
  intervalMs?: number;
}) {
  const cursorRef = useRef(cursor);
  const onResultRef = useRef(onResult);

  useEffect(() => {
    onResultRef.current = onResult;
  }, [onResult]);

  useEffect(() => {
    cursorRef.current = Math.max(cursorRef.current, cursor);
  }, [cursor]);

  useEffect(() => {
    if (!enabled) {
      return;
    }

    let disposed = false;
    let inFlight = false;

    const tick = async () => {
      if (disposed || inFlight || AppState.currentState !== 'active') {
        return;
      }

      inFlight = true;

      try {
        const result = await chatApi.poll(conversationId, cursorRef.current);

        if (disposed) {
          return;
        }

        cursorRef.current = Math.max(cursorRef.current, result.cursor);

        if (result.messages.length > 0 || Object.keys(result.ownMessageStatus).length > 0) {
          onResultRef.current(result);
        }
      } catch {
        // Polling failures stay silent; the next tick retries. Sending and
        // manual refresh surface their own errors to the user.
      } finally {
        inFlight = false;
      }
    };

    const timer = setInterval(() => {
      void tick();
    }, intervalMs);

    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'active') {
        void tick();
      }
    });

    return () => {
      disposed = true;
      clearInterval(timer);
      subscription.remove();
    };
  }, [conversationId, enabled, intervalMs]);
}
