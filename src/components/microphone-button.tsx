import { useEffect } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, View } from 'react-native';
import Animated, {
  Easing,
  cancelAnimation,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';

import { AppIcon } from '@/components/app-icon';
import { useTheme } from '@/hooks/use-theme';
import type { SpeechStatus } from '@/types/speech';

type MicrophoneButtonProps = {
  status: SpeechStatus;
  onPress: () => void;
  disabled?: boolean;
};

export function MicrophoneButton({ status, onPress, disabled = false }: MicrophoneButtonProps) {
  const theme = useTheme();
  const isListening = status === 'listening';
  const isBusy = status === 'requesting' || status === 'processing';
  const pulse = useSharedValue(1);

  useEffect(() => {
    if (isListening) {
      pulse.value = 1;
      pulse.value = withRepeat(
        withTiming(1.2, { duration: 900, easing: Easing.inOut(Easing.ease) }),
        -1,
        true
      );
    } else {
      cancelAnimation(pulse);
      pulse.value = withTiming(1, { duration: 180 });
    }
  }, [isListening, pulse]);

  const pulseStyle = useAnimatedStyle(() => ({
    transform: [{ scale: pulse.value }],
    opacity: Math.max(0, (pulse.value - 1) * 2.4),
  }));

  const label = isListening
    ? 'Stop listening'
    : isBusy
      ? 'Speech recognition in progress'
      : 'Start speech recognition';

  return (
    <View style={styles.container}>
      {isListening && (
        <Animated.View
          pointerEvents="none"
          style={[
            styles.pulseRing,
            { borderColor: theme.danger },
            pulseStyle,
          ]}
        />
      )}

      <Pressable
        accessibilityRole="button"
        accessibilityLabel={label}
        accessibilityHint={
          isListening
            ? 'Stops recording and processes the recognized speech.'
            : 'Requests microphone permission and starts listening.'
        }
        accessibilityState={{ disabled: disabled || isBusy, busy: isBusy }}
        disabled={disabled || isBusy}
        onPress={onPress}
        style={({ pressed }) => [
          styles.button,
          {
            backgroundColor: isListening ? theme.danger : theme.brand,
            opacity: disabled || isBusy ? 0.7 : pressed ? 0.8 : 1,
            transform: [{ scale: pressed ? 0.97 : 1 }],
          },
        ]}>
        {isBusy ? (
          <ActivityIndicator color={theme.textInverse} size="large" />
        ) : (
          <AppIcon
            name={isListening ? 'stop' : 'mic'}
            size={40}
            color={theme.textInverse}
            strokeWidth={2.2}
          />
        )}
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: 132,
    height: 132,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pulseRing: {
    position: 'absolute',
    width: 124,
    height: 124,
    borderRadius: 62,
    borderWidth: 4,
  },
  button: {
    width: 96,
    height: 96,
    borderRadius: 48,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000000',
    shadowOpacity: 0.18,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 6 },
    elevation: 5,
  },
});
