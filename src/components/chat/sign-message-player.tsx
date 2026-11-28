import { useEffect } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppIcon } from '@/components/app-icon';
import { SignAvatar } from '@/components/sign-avatar';
import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';
import { useSignAnimationPlayer } from '@/hooks/useSignAnimationPlayer';
import { useTheme } from '@/hooks/use-theme';
import type { SignToken } from '@/types/sign';

type SignMessagePlayerProps = {
  tokens: SignToken[];
  compact?: boolean;
};

/**
 * Inline playback of one conversation sign message.
 *
 * It reuses the app's existing playback engine (buildTimeline +
 * useSignAnimationPlayer) and the existing SVG avatar, so chat animations and
 * the translator screen share exactly one implementation.
 *
 * The component only mounts when the bubble is expanded, which keeps a long
 * chat from running dozens of animation loops at once.
 */
export function SignMessagePlayer({ tokens, compact = false }: SignMessagePlayerProps) {
  const theme = useTheme();
  const player = useSignAnimationPlayer();
  const { playTokens, stop } = player;

  useEffect(() => {
    const playable = tokens.filter((token) => token.animationAvailable);
    playTokens(playable);
    // Play once per mount. Rerunning on token identity would restart the whole
    // sequence on unrelated re-renders.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => () => stop(), [stop]);

  const playable = tokens.filter((token) => token.animationAvailable);
  const progress = Math.round(player.overallProgress * 100);
  const currentLabel = player.currentToken?.label ?? 'READY';
  const signNumber = player.currentSegment?.signIndex ?? null;
  const isPlaying = player.status === 'playing';

  return (
    <View
      style={[
        styles.container,
        { backgroundColor: theme.surface, borderColor: theme.border },
      ]}>
      <View style={[styles.stage, compact && styles.stageCompact, { backgroundColor: theme.background }]}>
        <SignAvatar pose={player.pose} />
      </View>

      <View style={styles.controls}>
        <View style={styles.controlButtons}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={isPlaying ? 'Pause sign animation' : 'Play sign animation'}
            onPress={isPlaying ? player.pause : player.resume}
            style={[styles.iconButton, { backgroundColor: theme.brand }]}>
            <AppIcon name={isPlaying ? 'pause' : 'play'} size={16} color={theme.textInverse} />
          </Pressable>

          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Replay sign animation"
            onPress={player.replay}
            style={[styles.iconButton, { backgroundColor: theme.backgroundElement }]}>
            <AppIcon name="replay" size={16} color={theme.text} />
          </Pressable>

          <View style={styles.labelGroup}>
            <ThemedText type="smallBold" numberOfLines={1} style={styles.currentLabel}>
              {currentLabel}
            </ThemedText>
            <ThemedText type="small" themeColor="textSecondary" style={styles.meta}>
              {signNumber !== null ? `Sign ${signNumber + 1} of ${playable.length}` : `${playable.length} signs`}
            </ThemedText>
          </View>
        </View>

        <View style={[styles.progressTrack, { backgroundColor: theme.backgroundElement }]}>
          <View
            style={[
              styles.progressFill,
              {
                backgroundColor: player.status === 'finished' ? theme.success : theme.brand,
                width: `${Math.max(2, Math.min(100, progress))}%`,
              },
            ]}
          />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderRadius: 14,
    borderWidth: StyleSheet.hairlineWidth,
    overflow: 'hidden',
    gap: 0,
  },
  stage: {
    height: 168,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stageCompact: {
    height: 132,
  },
  controls: {
    padding: Spacing.two,
    gap: 6,
  },
  controlButtons: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  iconButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  labelGroup: {
    flex: 1,
    marginLeft: 4,
  },
  currentLabel: {
    fontSize: 12,
    letterSpacing: 0.6,
  },
  meta: {
    fontSize: 11,
    lineHeight: 15,
  },
  progressTrack: {
    height: 4,
    borderRadius: 999,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 999,
  },
});
