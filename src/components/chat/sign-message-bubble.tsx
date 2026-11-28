import { useEffect, useMemo, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppIcon } from '@/components/app-icon';
import { SignMessagePlayer } from '@/components/chat/sign-message-player';
import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { decodeSignSequence } from '@/services/signMessage';
import { formatMessageTime, statusGlyph } from '@/utils/chatFormat';
import type { ChatMessage } from '@/types/chat';

type SignMessageBubbleProps = {
  message: ChatMessage;
  isMine: boolean;
  viewMode: 'text' | 'sign';
  /** Expand and play immediately (used for the newest incoming sign message). */
  autoExpand?: boolean;
  onAutoExpanded?: (messageId: number) => void;
};

export function SignMessageBubble({
  message,
  isMine,
  viewMode,
  autoExpand = false,
  onAutoExpanded,
}: SignMessageBubbleProps) {
  const theme = useTheme();
  const [expanded, setExpanded] = useState(autoExpand);

  const decoded = useMemo(() => decodeSignSequence(message.signSequence), [message.signSequence]);

  useEffect(() => {
    if (!autoExpand) {
      return;
    }

    // Deferred so the parent's latest message render commits first; this only
    // reacts to an explicit auto-expand request for this one message.
    const timer = setTimeout(() => {
      setExpanded(true);
      onAutoExpanded?.(message.id);
    }, 0);

    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [autoExpand, message.id]);

  const hasPlayable = decoded.playableCount > 0;
  const bubbleColor = isMine ? theme.brand : theme.surfaceRaised;
  const textColor = isMine ? theme.textInverse : theme.text;
  const secondaryColor = isMine ? 'rgba(255,255,255,0.82)' : theme.textSecondary;

  return (
    <View style={[styles.row, isMine ? styles.rowMine : styles.rowOther]}>
      <View
        style={[
          styles.bubble,
          {
            backgroundColor: bubbleColor,
            borderColor: isMine ? 'transparent' : theme.border,
          },
        ]}>
        <View style={styles.badgeRow}>
          <View
            style={[
              styles.badge,
              { backgroundColor: isMine ? 'rgba(255,255,255,0.2)' : theme.brandSoft },
            ]}>
            <AppIcon name="wave" size={12} color={isMine ? theme.textInverse : theme.brandStrong} />
            <ThemedText
              type="small"
              style={[
                styles.badgeText,
                { color: isMine ? theme.textInverse : theme.brandStrong },
              ]}>
              SIGN
            </ThemedText>
          </View>
          <ThemedText type="small" style={[styles.time, { color: secondaryColor }]}>
            {formatMessageTime(message.createdAt)}
          </ThemedText>
        </View>

        <ThemedText style={[styles.originalText, { color: textColor }]}>
          {message.text ?? message.signSequence?.text ?? 'Sign language message'}
        </ThemedText>

        {decoded.tokens.length > 0 && (
          <View style={styles.chips}>
            {decoded.tokens.slice(0, 6).map((token, index) => (
              <View
                key={`${token.label}-${index}`}
                style={[
                  styles.chip,
                  {
                    backgroundColor: token.animationAvailable
                      ? isMine
                        ? 'rgba(255,255,255,0.16)'
                        : theme.surface
                      : isMine
                        ? 'rgba(255,255,255,0.1)'
                        : theme.warningSoft,
                  },
                ]}>
                <ThemedText
                  type="small"
                  numberOfLines={1}
                  style={[
                    styles.chipText,
                    {
                      color: token.animationAvailable
                        ? textColor
                        : isMine
                          ? 'rgba(255,255,255,0.7)'
                          : theme.warning,
                    },
                  ]}>
                  {token.animationAvailable ? token.label : `${token.label} ?`}
                </ThemedText>
              </View>
            ))}
            {decoded.tokens.length > 6 && (
              <ThemedText type="small" style={[styles.chipText, { color: secondaryColor }]}>
                +{decoded.tokens.length - 6}
              </ThemedText>
            )}
          </View>
        )}

        {!hasPlayable && (
          <View style={styles.noticeRow}>
            <AppIcon name="alert" size={13} color={isMine ? theme.textInverse : theme.warning} />
            <ThemedText type="small" style={{ color: isMine ? secondaryColor : theme.warning, flex: 1 }}>
              No playable sign animation is available for this message in this build.
            </ThemedText>
          </View>
        )}

        {hasPlayable && expanded && (
          <View style={styles.playerWrap}>
            <SignMessagePlayer tokens={decoded.tokens} compact={viewMode === 'text'} />
          </View>
        )}

        {decoded.degraded && expanded && (
          <ThemedText type="small" style={{ color: isMine ? secondaryColor : theme.warning }}>
            {decoded.missingAnimations.length} clip
            {decoded.missingAnimations.length === 1 ? '' : 's'} missing locally:{' '}
            {decoded.missingAnimations.join(', ')}. Those signs are skipped, not faked.
          </ThemedText>
        )}

        {hasPlayable && (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={expanded ? 'Hide sign animation' : 'Play sign animation'}
            onPress={() => setExpanded((current) => !current)}
            style={[
              styles.actionButton,
              {
                backgroundColor: isMine ? 'rgba(255,255,255,0.16)' : theme.backgroundElement,
              },
            ]}>
            <AppIcon
              name={expanded ? 'pause' : 'replay'}
              size={14}
              color={isMine ? theme.textInverse : theme.text}
            />
            <ThemedText
              type="smallBold"
              style={{ color: isMine ? theme.textInverse : theme.text, fontSize: 12 }}>
              {expanded ? 'Hide animation' : viewMode === 'sign' ? 'Play sign' : 'Replay sign'}
            </ThemedText>
          </Pressable>
        )}

        <View style={styles.footer}>
          <ThemedText type="small" style={[styles.footerText, { color: secondaryColor }]}>
            {message.status === 'failed' ? 'Failed' : `${decoded.playableCount} playable`}
          </ThemedText>
          {isMine && (
            <ThemedText type="small" style={[styles.footerText, { color: secondaryColor }]}>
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
    maxWidth: '90%',
    minWidth: 190,
    borderRadius: 18,
    borderWidth: StyleSheet.hairlineWidth,
    padding: Spacing.two + 2,
    gap: 8,
  },
  badgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.two,
  },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    borderRadius: 999,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  badgeText: {
    fontSize: 10,
    lineHeight: 13,
    letterSpacing: 1,
    fontWeight: '700',
  },
  time: {
    fontSize: 11,
    lineHeight: 14,
  },
  originalText: {
    fontSize: 15,
    lineHeight: 21,
    fontWeight: '500',
  },
  chips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 4,
  },
  chip: {
    borderRadius: 8,
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  chipText: {
    fontSize: 10,
    lineHeight: 14,
    letterSpacing: 0.5,
    fontWeight: '600',
  },
  noticeRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 6,
  },
  playerWrap: {
    marginTop: 2,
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
  footerText: {
    fontSize: 10,
    lineHeight: 13,
  },
});
