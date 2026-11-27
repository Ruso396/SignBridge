import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

import {
  advancePlaybackPosition,
  buildTimeline,
  sampleTimeline,
  type PlaybackSpeed,
} from '@/services/animationPlayerService';
import { clamp } from '@/services/avatarPoseService';
import type {
  PlaybackStatus,
  SequenceTimeline,
  SignToken,
  TimelineSegment,
} from '@/types/sign';

const FRAME_EMIT_INTERVAL_MS = 16;

function nowMs(): number {
  return typeof performance !== 'undefined' && typeof performance.now === 'function'
    ? performance.now()
    : Date.now();
}

export type UseSignAnimationPlayerResult = {
  status: PlaybackStatus;
  positionMs: number;
  timeline: SequenceTimeline | null;
  currentSegment: TimelineSegment | null;
  currentToken: SignToken | null;
  pose: ReturnType<typeof sampleTimeline>['pose'];
  overallProgress: number;
  signProgress: number;
  hasSequence: boolean;
  speed: PlaybackSpeed;
  setSpeed: (speed: PlaybackSpeed) => void;
  seek: (positionMs: number) => void;
  playTokens: (tokens: SignToken[]) => void;
  play: () => void;
  pause: () => void;
  resume: () => void;
  replay: () => void;
  stop: () => void;
};

export function useSignAnimationPlayer(): UseSignAnimationPlayerResult {
  const [timeline, setTimeline] = useState<SequenceTimeline | null>(null);
  const [status, setStatus] = useState<PlaybackStatus>('idle');
  const [positionMs, setPositionMs] = useState(0);
  const [speed, setSpeedState] = useState<PlaybackSpeed>(1);

  const timelineRef = useRef<SequenceTimeline | null>(null);
  const positionRef = useRef(0);
  const statusRef = useRef<PlaybackStatus>('idle');
  const speedRef = useRef<PlaybackSpeed>(1);
  /** Playback position at the start of the current RAF anchor. */
  const offsetRef = useRef(0);
  /** performance.now() at the start of the current RAF anchor. */
  const startedAtRef = useRef(0);
  const rafRef = useRef<number | null>(null);
  /** performance.now() of the last state emit, used to throttle React updates. */
  const lastEmitAtRef = useRef(0);

  const cancelFrame = useCallback(() => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
  }, []);

  const positionAt = useCallback((now: number) => {
    const activeTimeline = timelineRef.current;
    if (!activeTimeline) {
      return positionRef.current;
    }

    return advancePlaybackPosition(
      offsetRef.current,
    now - startedAtRef.current,
      speedRef.current,
      activeTimeline.totalDurationMs
    );
  }, []);

  const startLoop = useCallback(
    (fromPosition: number) => {
      cancelFrame();

      const activeTimeline = timelineRef.current;
      if (!activeTimeline || activeTimeline.totalDurationMs <= 0) {
        statusRef.current = 'idle';
        setStatus('idle');
        return;
      }

      const startPosition = clamp(fromPosition, 0, activeTimeline.totalDurationMs);
      offsetRef.current = startPosition;
      startedAtRef.current = nowMs();
      lastEmitAtRef.current = startedAtRef.current;
      positionRef.current = startPosition;
      setPositionMs(startPosition);
      statusRef.current = 'playing';
      setStatus('playing');

      const tick = (now: number) => {
        const currentTimeline = timelineRef.current;
        if (!currentTimeline) {
          rafRef.current = null;
          return;
        }

        const nextPosition = positionAt(now);

        if (nextPosition >= currentTimeline.totalDurationMs) {
          positionRef.current = currentTimeline.totalDurationMs;
          setPositionMs(currentTimeline.totalDurationMs);
          statusRef.current = 'finished';
          setStatus('finished');
          rafRef.current = null;
          return;
        }

        if (now - lastEmitAtRef.current >= FRAME_EMIT_INTERVAL_MS) {
          lastEmitAtRef.current = now;
          positionRef.current = nextPosition;
          setPositionMs(nextPosition);
        }

        rafRef.current = requestAnimationFrame(tick);
      };

      rafRef.current = requestAnimationFrame(tick);
    },
    [cancelFrame, positionAt]
  );

  const playTokens = useCallback(
    (tokens: SignToken[]) => {
      const nextTimeline = buildTimeline(tokens);
      cancelFrame();

      timelineRef.current = nextTimeline;
      setTimeline(nextTimeline);
      positionRef.current = 0;
      setPositionMs(0);

      if (nextTimeline.totalDurationMs <= 0) {
        statusRef.current = 'idle';
        setStatus('idle');
        return;
      }

      startLoop(0);
    },
    [cancelFrame, startLoop]
  );

  const play = useCallback(() => {
    const activeTimeline = timelineRef.current;
    if (!activeTimeline || activeTimeline.totalDurationMs <= 0) {
      return;
    }

    if (statusRef.current === 'playing') {
      return;
    }

    if (statusRef.current === 'finished' || statusRef.current === 'idle') {
      startLoop(0);
      return;
    }

    startLoop(positionRef.current);
  }, [startLoop]);

  const pause = useCallback(() => {
    if (statusRef.current !== 'playing') {
      return;
    }

    const currentPosition = positionAt(nowMs());

    cancelFrame();
    positionRef.current = currentPosition;
    setPositionMs(currentPosition);
    statusRef.current = 'paused';
    setStatus('paused');
  }, [cancelFrame, positionAt]);

  const resume = useCallback(() => {
    if (statusRef.current === 'paused' || statusRef.current === 'idle') {
      startLoop(positionRef.current);
    }
  }, [startLoop]);

  const replay = useCallback(() => {
    if (timelineRef.current) {
      startLoop(0);
    }
  }, [startLoop]);

  const seek = useCallback(
    (nextPositionMs: number) => {
      const activeTimeline = timelineRef.current;
      if (!activeTimeline || activeTimeline.totalDurationMs <= 0) {
        return;
      }

      const nextPosition = clamp(nextPositionMs, 0, activeTimeline.totalDurationMs);
      const now = nowMs();

      cancelFrame();
      positionRef.current = nextPosition;
      setPositionMs(nextPosition);

      if (statusRef.current === 'playing') {
        offsetRef.current = nextPosition;
        startedAtRef.current = now;
        lastEmitAtRef.current = now;
        rafRef.current = requestAnimationFrame((frameNow) => {
          const tick = (tickNow: number) => {
            const currentTimeline = timelineRef.current;
            if (!currentTimeline) {
              rafRef.current = null;
              return;
            }

            const advanced = positionAt(tickNow);
            if (advanced >= currentTimeline.totalDurationMs) {
              positionRef.current = currentTimeline.totalDurationMs;
              setPositionMs(currentTimeline.totalDurationMs);
              statusRef.current = 'finished';
              setStatus('finished');
              rafRef.current = null;
              return;
            }

            if (tickNow - lastEmitAtRef.current >= FRAME_EMIT_INTERVAL_MS) {
              lastEmitAtRef.current = tickNow;
              positionRef.current = advanced;
              setPositionMs(advanced);
            }

            rafRef.current = requestAnimationFrame(tick);
          };

          tick(frameNow);
        });
        return;
      }

      statusRef.current =
        nextPosition >= activeTimeline.totalDurationMs ? 'finished' : 'paused';
      setStatus(statusRef.current);
      offsetRef.current = nextPosition;
      startedAtRef.current = now;
    },
    [cancelFrame, positionAt]
  );

  const stop = useCallback(() => {
    cancelFrame();
    positionRef.current = 0;
    setPositionMs(0);
    statusRef.current = 'idle';
    setStatus('idle');
  }, [cancelFrame]);

  const setSpeed = useCallback(
    (nextSpeed: PlaybackSpeed) => {
      if (speedRef.current === nextSpeed) {
        return;
      }

      if (statusRef.current === 'playing') {
        // Re-anchor so the current frame does not jump when the rate changes.
        const now = nowMs();
        const currentPosition = positionAt(now);
        offsetRef.current = currentPosition;
        startedAtRef.current = now;
        positionRef.current = currentPosition;
        setPositionMs(currentPosition);
      }

      speedRef.current = nextSpeed;
      setSpeedState(nextSpeed);
    },
    [positionAt]
  );

  useEffect(() => {
    return () => {
      cancelFrame();
    };
  }, [cancelFrame]);

  const sample = useMemo(() => sampleTimeline(timeline, positionMs), [timeline, positionMs]);
  // Stopped/never-started playback shows READY with the neutral pose. Keeping
  // the timeline itself means Replay can still restart the whole sentence.
  const activeSegment = status === 'idle' ? null : sample.segment;

  return {
    status,
    positionMs,
    timeline,
    currentSegment: activeSegment,
    currentToken: activeSegment?.token ?? null,
    pose: sample.pose,
    overallProgress: sample.overallProgress,
    signProgress: sample.signProgress,
    hasSequence: Boolean(timeline && timeline.segments.length > 0),
    speed,
    setSpeed,
    seek,
    playTokens,
    play,
    pause,
    resume,
    replay,
    stop,
  };
}
