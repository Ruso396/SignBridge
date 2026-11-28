import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppIcon, type AppIconName } from '@/components/app-icon';
import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import {
  PLAYBACK_SPEED_OPTIONS,
  type PlaybackSpeed,
} from '@/services/animationPlayerService';
import type { PlaybackStatus } from '@/types/sign';

type AnimationControlsProps = {
  status: PlaybackStatus;
  hasSequence: boolean;
  speed: PlaybackSpeed;
  onSpeedChange: (speed: PlaybackSpeed) => void;
  onPlay: () => void;
  onPause: () => void;
  onResume: () => void;
  onReplay: () => void;
  onStop: () => void;
};

type ControlButtonProps = {
  label: string;
  icon: AppIconName;
  onPress: () => void;
  primary?: boolean;
  disabled?: boolean;
  expanded?: boolean;
  accessibilityHint: string;
};

function ControlButton({
  label,
  icon,
  onPress,
  primary = false,
  disabled = false,
  expanded,
  accessibilityHint,
}: ControlButtonProps) {
  const theme = useTheme();

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityHint={accessibilityHint}
      accessibilityState={{ disabled, expanded }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.control,
        {
          backgroundColor: primary ? theme.brand : theme.surface,
          borderColor: primary ? theme.brand : theme.border,
          opacity: disabled ? 0.4 : pressed ? 0.75 : 1,
        },
      ]}>
      <AppIcon
        name={icon}
        size={primary ? 20 : 18}
        color={primary ? theme.textInverse : theme.text}
      />
      <ThemedText
        type={primary ? 'smallBold' : 'small'}
        style={{ color: primary ? theme.textInverse : theme.text }}>
        {label}
      </ThemedText>
    </Pressable>
  );
}

export function AnimationControls({
  status,
  hasSequence,
  speed,
  onSpeedChange,
  onPlay,
  onPause,
  onResume,
  onReplay,
  onStop,
}: AnimationControlsProps) {
  const theme = useTheme();
  const [moreExpanded, setMoreExpanded] = useState(false);
  const isPlaying = status === 'playing';
  const isPaused = status === 'paused';
  const isFinished = status === 'finished';

  const primaryLabel = isPlaying ? 'Pause' : isPaused ? 'Resume' : isFinished ? 'Replay' : 'Play';
  const primaryIcon: AppIconName = isPlaying ? 'pause' : isFinished ? 'replay' : 'play';
  const onPrimary = isPlaying
    ? onPause
    : isPaused
      ? onResume
      : isFinished
        ? onReplay
        : onPlay;

  return (
    <View
      style={[styles.container, { backgroundColor: theme.surface, borderColor: theme.border }]}>
      <View style={styles.buttonRow}>
        <ControlButton
          label={primaryLabel}
          icon={primaryIcon}
          onPress={onPrimary}
          primary
          disabled={!hasSequence}
          accessibilityHint={
            isPlaying
              ? 'Pauses the sign sequence at the current frame.'
              : isPaused
                ? 'Resumes the sign sequence from where it was paused.'
                : isFinished
                  ? 'Replays the sign sequence from the beginning.'
                  : 'Plays the sign sequence from the beginning.'
          }
        />
        <ControlButton
          label={moreExpanded ? 'Less' : 'More'}
          icon={moreExpanded ? 'chevronDown' : 'chevronRight'}
          onPress={() => setMoreExpanded((expanded) => !expanded)}
          expanded={moreExpanded}
          accessibilityHint={
            moreExpanded
              ? 'Hides replay, stop, and speed options.'
              : 'Shows replay, stop, and speed options.'
          }
        />
      </View>

      {moreExpanded && (
        <>
          <View style={styles.buttonRow}>
            <ControlButton
              label="Replay"
              icon="replay"
              onPress={onReplay}
              disabled={!hasSequence}
              accessibilityHint="Restarts the sign sequence from the first sign."
            />
            <ControlButton
              label="Stop"
              icon="stop"
              onPress={onStop}
              disabled={!hasSequence}
              accessibilityHint="Stops the sign sequence and returns the avatar to rest."
            />
          </View>

          <View style={styles.speedRow}>
            <ThemedText type="small" themeColor="textSecondary">
              Speed
            </ThemedText>
            <View style={styles.speedOptions}>
              {PLAYBACK_SPEED_OPTIONS.map((option) => {
                const selected = speed === option;
                return (
                  <Pressable
                    key={option}
                    accessibilityRole="button"
                    accessibilityLabel={`Playback speed ${option} times`}
                    accessibilityState={{ selected }}
                    onPress={() => onSpeedChange(option)}
                    style={({ pressed }) => [
                      styles.speedChip,
                      {
                        backgroundColor: selected ? theme.brand : theme.surfaceRaised,
                        borderColor: selected ? theme.brand : theme.border,
                        opacity: pressed ? 0.75 : 1,
                      },
                    ]}>
                    <ThemedText
                      type="small"
                      style={{
                        color: selected ? theme.textInverse : theme.text,
                        fontSize: 11,
                      }}>
                      {option}×
                    </ThemedText>
                  </Pressable>
                );
              })}
            </View>
          </View>
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: Spacing.two,
    borderWidth: StyleSheet.hairlineWidth,
    borderRadius: 16,
    padding: Spacing.two,
  },
  buttonRow: {
    flexDirection: 'row',
    gap: Spacing.two,
  },
  control: {
    flex: 1,
    minHeight: 50,
    borderRadius: 12,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingHorizontal: Spacing.two,
  },
  speedRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.two,
    paddingHorizontal: Spacing.one,
  },
  speedOptions: {
    flexDirection: 'row',
    gap: 6,
  },
  speedChip: {
    minWidth: 46,
    minHeight: 32,
    borderWidth: 1,
    borderRadius: 999,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: Spacing.two,
  },
});
