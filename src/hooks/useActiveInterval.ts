import { useEffect, useRef } from 'react';
import { AppState } from 'react-native';

/**
 * Runs a callback on an interval only while the app is in the foreground.
 * Used by the conversation list to pick up new chats/messages without a
 * per-screen socket connection.
 */
export function useActiveInterval(callback: () => void, intervalMs: number, enabled = true) {
  const callbackRef = useRef(callback);

  useEffect(() => {
    callbackRef.current = callback;
  }, [callback]);

  useEffect(() => {
    if (!enabled) {
      return;
    }

    let inFlight = false;

    const run = () => {
      if (inFlight || AppState.currentState !== 'active') {
        return;
      }

      inFlight = true;
      callbackRef.current();

      // The callback itself is async in practice; release on the next tick.
      setTimeout(() => {
        inFlight = false;
      }, 1000);
    };

    const timer = setInterval(run, intervalMs);
    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'active') {
        run();
      }
    });

    return () => {
      clearInterval(timer);
      subscription.remove();
    };
  }, [intervalMs, enabled]);
}
