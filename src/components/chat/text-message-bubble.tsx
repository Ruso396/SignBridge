import { useMemo, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppIcon } from '@/components/app-icon';
import { SignMessagePlayer } from '@/components/chat/sign-message-player';
import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { translateToSigns } from '@/services/signTranslationService';
import { formatMessageTime, statusGlyph } from '@/utils/chatFormat';
import type { ChatMessage } from '@/types/chat';

type TextMessageBubbleProps = {
  message: ChatMessage;
  isMine: boolean;
  viewMode: 'text' | 'sign';
};

/**
 * A normal text bubble. When the reader has selected SIGN viewing, a received
 * text message can be translated locally with the existing sign engine and
 * played inline. This is an explicit per-message action, never an automatic
 * conversion of the whole conversation.
 */
export function TextMessageBubble({ message, isMine, viewMode }: TextMessageBubbleProps) {
  const theme = useTheme();
  const [showSigns, setShowSigns] = useState(false);

  const translation = useMemo(() => {
    if (!showSigns || !message.text) {
      return null;
    }

    return translateToSigns(message.text);
  }, [showSigns, message.text]);

  const textColor = isMine ? theme.textInverse : theme.text;
  const secondaryColor = isMine ? 'rgba(255,255,255,0.82)' : theme.textSecondary;

  return (
    <View style={[styles.row, isMine ? styles.rowMine : styles.rowOther]}>
      <View
        style={[
          styles.bubble,
          {
            backgroundColor: isMine ? theme.brand : theme.surfaceRaised,
            borderColor: isMine ? 'transparent' : theme.border,
          },
        ]}>
        <ThemedText style={[styles.text, { color: textColor }]}>{message.text}</ThemedText>

        {translation && translation.hasSupportedSigns && (
          <View style={styles.playerWrap}>
            <SignMessagePlayer tokens={translation.tokens} compact />
          </View>
        )}

        {translation && !translation.hasSupportedSigns && (
          <View style={styles.noticeRow}>
            <AppIcon name="alert" size={13} color={isMine ? theme.textInverse : theme.warning} />
            <ThemedText
              type="small"
              style={{ color: isMine ? secondaryColor : theme.warning, flex: 1 }}>
              None of these words has a sign animation in the current vocabulary.
            </ThemedText>
          </View>
        )}

        {viewMode === 'sign' && message.text && (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={showSigns ? 'Hide sign translation' : 'Translate this text to signs'}
            onPress={() => setShowSigns((current) => !current)}
            style={[
              styles.actionButton,
              { backgroundColor: isMine ? 'rgba(255,255,255,0.16)' : theme.backgroundElement },
            ]}>
            <AppIcon
              name={showSigns ? 'clear' : 'translate'}
              size={14}
              color={isMine ? theme.textInverse : theme.text}
            />
            <ThemedText
              type="smallBold"
              style={{ color: isMine ? theme.textInverse : theme.text, fontSize: 12 }}>
              {showSigns ? 'Hide signs' : 'Show as signs'}
            </ThemedText>
          </Pressable>
        )}

        <View style={styles.footer}>
          <ThemedText type="small" style={[styles.time, { color: secondaryColor }]}>
            {formatMessageTime(message.createdAt)}
          </ThemedText>
          {isMine && (
            <ThemedText type="small" style={[styles.time, { color: secondaryColor }]}>
              {statusGlyph(message.status)}
            </ThemedText>
          )}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    marginVertical: 3,
  },
  rowMine: {
    justifyContent: 'flex-end',
  },
  rowOther: {
    justifyContent: 'flex-start',
  },
  bubble: {
    maxWidth: '84%',
    minWidth: 90,
    borderRadius: 18,
    borderWidth: StyleSheet.hairlineWidth,
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.two + 2,
    gap: 7,
  },
  text: {
    fontSize: 15,
    lineHeight: 21,
  },
  playerWrap: {
    marginTop: 2,
  },
  noticeRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 6,
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    borderRadius: 10,
    paddingVertical: 7,
    paddingHorizontal: Spacing.two,
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    gap: 6,
  },
  time: {
    fontSize: 10,
    lineHeight: 13,
  },
});
