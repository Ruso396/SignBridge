import { Pressable, StyleSheet, TextInput, View } from 'react-native';

import { AppIcon } from '@/components/app-icon';
import { SegmentControl } from '@/components/chat/segment-control';
import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import type { MessageType } from '@/types/chat';

type ChatComposerProps = {
  value: string;
  onChangeText: (value: string) => void;
  mode: MessageType;
  onChangeMode: (mode: MessageType) => void;
  onSend: () => void;
  sending: boolean;
  hint: string | null;
  error: string | null;
};

export function ChatComposer({
  value,
  onChangeText,
  mode,
  onChangeMode,
  onSend,
  sending,
  hint,
  error,
}: ChatComposerProps) {
  const theme = useTheme();
  const canSend = value.trim().length > 0 && !sending;

  return (
    <View style={[styles.container, { backgroundColor: theme.background, borderTopColor: theme.border }]}>
      <View style={styles.modeRow}>
        <ThemedText type="small" themeColor="textSecondary" style={styles.modeLabel}>
          SEND AS
        </ThemedText>
        <View style={styles.modeControl}>
          <SegmentControl
            label="Message sending mode"
            compact
            value={mode}
            onChange={onChangeMode}
            options={[
              { value: 'text', label: 'TEXT', accessibilityLabel: 'Send as text' },
              { value: 'sign', label: 'SIGN', accessibilityLabel: 'Send as sign language animation' },
            ]}
          />
        </View>
      </View>

      {(hint || error) && (
        <View
          style={[
            styles.feedback,
            { backgroundColor: error ? theme.dangerSoft : theme.brandSoft },
          ]}>
          <AppIcon name={error ? 'alert' : 'info'} size={13} color={error ? theme.danger : theme.brandStrong} />
          <ThemedText
            type="small"
            style={{ color: error ? theme.danger : theme.brandStrong, flex: 1, fontSize: 12 }}>
            {error ?? hint}
          </ThemedText>
        </View>
      )}

      <View style={styles.inputRow}>
        <TextInput
          accessibilityLabel="Message"
          value={value}
          onChangeText={onChangeText}
          placeholder={mode === 'sign' ? 'Type a sentence to sign…' : 'Type a message…'}
          placeholderTextColor={theme.textSecondary}
          multiline
          maxLength={4000}
          style={[
            styles.input,
            {
              backgroundColor: theme.surfaceRaised,
              borderColor: theme.border,
              color: theme.text,
            },
          ]}
        />

        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Send message"
          accessibilityState={{ disabled: !canSend }}
          disabled={!canSend}
          onPress={onSend}
          style={[
            styles.sendButton,
            { backgroundColor: canSend ? theme.brand : theme.backgroundElement },
          ]}>
          <AppIcon name="chevronRight" size={22} color={canSend ? theme.textInverse : theme.textSecondary} />
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderTopWidth: StyleSheet.hairlineWidth,
    paddingHorizontal: Spacing.three,
    paddingTop: Spacing.two,
    paddingBottom: Spacing.two,
    gap: Spacing.two,
  },
  modeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
  },
  modeLabel: {
    fontSize: 10,
    letterSpacing: 1,
    fontWeight: '700',
  },
  modeControl: {
    flex: 1,
    maxWidth: 210,
  },
  feedback: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 6,
    borderRadius: 10,
    paddingHorizontal: Spacing.two,
    paddingVertical: 6,
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: Spacing.two,
  },
  input: {
    flex: 1,
    minHeight: 44,
    maxHeight: 120,
    borderRadius: 22,
    borderWidth: StyleSheet.hairlineWidth,
    paddingHorizontal: Spacing.three,
    paddingTop: 11,
    paddingBottom: 11,
    fontSize: 15,
    lineHeight: 21,
  },
  sendButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
