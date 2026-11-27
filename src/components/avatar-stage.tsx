import { ActivityIndicator, StyleSheet, View } from 'react-native';

import { AnimationControls } from '@/components/animation-controls';
import { AppIcon } from '@/components/app-icon';
import { SignAvatar } from '@/components/sign-avatar';
import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';
import {
  formatDurationMs,
  type PlaybackSpeed,
} from '@/services/animationPlayerService';
import { useTheme } from '@/hooks/use-theme';
import type { AvatarPose, PlaybackStatus, SignToken } from '@/types/sign';

type AvatarStageProps = {
  pose: AvatarPose;
  currentToken: SignToken | null;
  currentTokenIndex: number | null;
  tokenCount: number;
  signNumber: number | null;
  status: PlaybackStatus;
  overallProgress: number;
  positionMs: number;
  totalDurationMs: number;
  hasSequence: boolean;
  speed: PlaybackSpeed;
  languageLabel: string | null;
  loading?: boolean;
  onSpeedChange: (speed: PlaybackSpeed) => void;
  onPlay: () => void;
  onPause: () => void;
  onResume: () => void;
  onReplay: () => void;
  onStop: () => void;
};

function getStatusLabel(
  status: PlaybackStatus,
  hasSequence: boolean,
  loading: boolean
): string {
  if (loading) {
    return 'TRANSLATING';
  }

  if (!hasSequence) {
    return 'READY';
  }

  switch (status) {
    case 'playing':
      return 'PLAYING';
    case 'paused':
      return 'PAUSED';
    case 'finished':
      return 'COMPLETE';
    default:
      return 'READY';
  }
}

export function AvatarStage({
  pose,
  currentToken,
  currentTokenIndex,
  tokenCount,
  signNumber,
  status,
  overallProgress,
  positionMs,
  totalDurationMs,
  hasSequence,
  speed,
  languageLabel,
  loading = false,
  onSpeedChange,
  onPlay,
  onPause,
  onResume,
  onReplay,
  onStop,
}: AvatarStageProps) {
  const theme = useTheme();
  const missingAnimation = Boolean(currentToken && !currentToken.animationAvailable);
  const currentLabel = loading ? '…' : (currentToken?.label ?? 'READY');
  const progressPercent = Math.round(overallProgress * 100);
  const stepNumber =
    currentTokenIndex !== null ? currentTokenIndex + 1 : hasSequence ? 1 : 0;
  const isFinished = status === 'finished' && hasSequence;

  return (
    <View
      style={[
        styles.card,
        { backgroundColor: theme.surfaceRaised, borderColor: theme.border },
      ]}>
      <View style={styles.header}>
        <View>
          <ThemedText type="smallBold" themeColor="textSecondary" style={styles.eyebrow}>
            ANIMATED AVATAR
          </ThemedText>
          <ThemedText type="small" themeColor="textSecondary">
            {languageLabel ? `Auto-detected: ${languageLabel}` : 'Procedural 2D ISL prototype'}
          </ThemedText>
        </View>

        <View style={styles.headerBadges}>
          <View style={[styles.badge, { backgroundColor: theme.brandSoft }]}>
            <ThemedText type="small" style={{ color: theme.brandStrong, fontSize: 10 }}>
              PROTOTYPE
            </ThemedText>
          </View>
          <View
            style={[
              styles.badge,
              {
                backgroundColor:
                  status === 'playing'
                    ? theme.successSoft
                    : status === 'paused'
                      ? theme.warningSoft
                      : loading
                        ? theme.brandSoft
                        : theme.surface,
              },
            ]}>
            <ThemedText
              type="small"
              style={{
                color:
                  status === 'playing'
                    ? theme.success
                    : status === 'paused'
                      ? theme.warning
                      : loading
                        ? theme.brandStrong
                        : theme.textSecondary,
                fontSize: 10,
              }}>
              {getStatusLabel(status, hasSequence, loading)}
            </ThemedText>
          </View>
        </View>
      </View>

      <View style={[styles.stage, { backgroundColor: theme.surface }]}>
        <View
          style={[
            styles.stageHalo,
            { backgroundColor: missingAnimation ? theme.warningSoft : theme.brandSoft },
          ]}
        />
        <SignAvatar pose={pose} />
        {loading && (
          <View style={[styles.loadingOverlay, { backgroundColor: theme.surface }]}>
            <ActivityIndicator color={theme.brand} />
            <ThemedText type="small" themeColor="textSecondary">
              Building the sign sequence…
            </ThemedText>
          </View>
        )}
      </View>

      <View style={styles.currentSignRow}>
        <View style={styles.currentSignText}>
          <ThemedText type="smallBold" themeColor="textSecondary" style={styles.eyebrow}>
            CURRENT SIGN
          </ThemedText>
          <ThemedText
            type="subtitle"
            numberOfLines={1}
            style={[styles.currentSignLabel, missingAnimation && { color: theme.warning }]}>
            {currentLabel}
          </ThemedText>
        </View>

        {hasSequence && currentTokenIndex !== null && (
          <View style={[styles.stepBadge, { backgroundColor: theme.surface }]}>
            <ThemedText type="small" themeColor="textSecondary">
              {stepNumber} / {tokenCount}
            </ThemedText>
          </View>
        )}
      </View>

      {isFinished ? (
        <View style={[styles.notice, { backgroundColor: theme.successSoft }]}>
          <AppIcon name="check" size={16} color={theme.success} />
          <ThemedText type="small" style={{ color: theme.success, flex: 1 }}>
            Sequence complete. Replay to watch it again, or translate another sentence.
          </ThemedText>
        </View>
      ) : missingAnimation ? (
        <View style={[styles.notice, { backgroundColor: theme.warningSoft }]}>
          <AppIcon name="alert" size={16} color={theme.warning} />
          <ThemedText type="small" style={{ color: theme.warning, flex: 1 }}>
            Animation unavailable for “{currentToken?.input}”. The sequence continues without
            inventing a sign.
          </ThemedText>
        </View>
      ) : (
        <ThemedText type="small" themeColor="textSecondary" numberOfLines={2}>
          {currentToken?.note ??
            'Speak or type a sentence, then translate it to watch the available signs.'}
        </ThemedText>
      )}

      <View
        accessibilityRole="progressbar"
        accessibilityLabel="Sign sequence progress"
        accessibilityValue={{ min: 0, max: 100, now: progressPercent }}
        style={styles.progressSection}>
        <View style={[styles.progressTrack, { backgroundColor: theme.backgroundElement }]}>
          <View
            style={[
              styles.progressFill,
              {
                backgroundColor: isFinished ? theme.success : theme.brand,
                width: `${Math.max(0, Math.min(100, progressPercent))}%`,
              },
            ]}
          />
        </View>
        <View style={styles.progressLabels}>
          <ThemedText type="small" themeColor="textSecondary">
            {hasSequence
              ? `${progressPercent}% • ${formatDurationMs(positionMs)} / ${formatDurationMs(totalDurationMs)}`
              : 'No playable signs yet'}
          </ThemedText>
          {signNumber !== null && (
            <ThemedText type="small" themeColor="textSecondary">
              Sign {signNumber}
            </ThemedText>
          )}
        </View>
      </View>

      <AnimationControls
        status={status}
        hasSequence={hasSequence}
        speed={speed}
        onSpeedChange={onSpeedChange}
        onPlay={onPlay}
        onPause={onPause}
        onResume={onResume}
        onReplay={onReplay}
        onStop={onStop}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderWidth: StyleSheet.hairlineWidth,
    borderRadius: 22,
    padding: Spacing.three,
    gap: Spacing.three,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: Spacing.two,
  },
  eyebrow: {
    fontSize: 11,
    letterSpacing: 1.1,
  },
  headerBadges: {
    flexDirection: 'row',
    gap: 6,
    flexWrap: 'wrap',
    justifyContent: 'flex-end',
  },
  badge: {
    borderRadius: 999,
    paddingHorizontal: Spacing.two,
    paddingVertical: 4,
  },
  stage: {
    height: 330,
    borderRadius: 18,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
  },
  stageHalo: {
    position: 'absolute',
    width: 210,
    height: 210,
    borderRadius: 105,
    top: 32,
    opacity: 0.7,
  },
  loadingOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.two,
    opacity: 0.94,
  },
  currentSignRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    gap: Spacing.two,
  },
  currentSignText: {
    flex: 1,
    gap: 0,
  },
  currentSignLabel: {
    fontSize: 28,
    lineHeight: 36,
  },
  stepBadge: {
    borderRadius: 999,
    paddingHorizontal: Spacing.two,
    paddingVertical: 5,
  },
  notice: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: Spacing.two,
    borderRadius: 12,
    padding: Spacing.two,
  },
  progressSection: {
    gap: 6,
  },
  progressTrack: {
    height: 8,
    borderRadius: 999,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 999,
  },
  progressLabels: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: Spacing.two,
  },
});
