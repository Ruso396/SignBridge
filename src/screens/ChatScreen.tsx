import { router } from 'expo-router';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  StyleSheet,
  View,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppIcon } from '@/components/app-icon';
import { ChatComposer } from '@/components/chat/chat-composer';
import { SegmentControl } from '@/components/chat/segment-control';
import { SignMessageBubble } from '@/components/chat/sign-message-bubble';
import { TextMessageBubble } from '@/components/chat/text-message-bubble';
import { UserAvatar } from '@/components/chat/user-avatar';
import { ThemedText } from '@/components/themed-text';
import { MaxContentWidth, Spacing } from '@/constants/theme';
import { MESSAGE_PAGE_SIZE } from '@/config/api';
import { useAuth } from '@/context/auth-context';
import { useMessagePolling, type PollResult } from '@/hooks/useMessagePolling';
import { useTheme } from '@/hooks/use-theme';
import { chatApi } from '@/services/chatService';
import { buildSignSequence } from '@/services/signMessage';
import { translateToSigns } from '@/services/signTranslationService';
import { formatMessageTime, presenceLabel } from '@/utils/chatFormat';
import type {
  ChatMessage,
  Conversation,
  MessageType,
  SignSequencePayload,
} from '@/types/chat';

type ChatScreenProps = {
  conversationId: number;
};

type ViewMode = 'text' | 'sign';

export function ChatScreen({ conversationId }: ChatScreenProps) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const { user } = useAuth();

  const [conversation, setConversation] = useState<Conversation | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [cursor, setCursor] = useState(0);
  const [loading, setLoading] = useState(true);
  const [loadingOlder, setLoadingOlder] = useState(false);
  const [hasMore, setHasMore] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [sendError, setSendError] = useState<string | null>(null);
  const [text, setText] = useState('');
  const [mode, setMode] = useState<MessageType>('text');
  const [viewMode, setViewMode] = useState<ViewMode>('text');
  const [sending, setSending] = useState(false);
  const [autoExpandId, setAutoExpandId] = useState<number | null>(null);

  const listRef = useRef<FlatList<ChatMessage>>(null);
  const loadingOlderRef = useRef(false);
  const initialScrollDoneRef = useRef(false);
  const viewModeRef = useRef<ViewMode>(viewMode);

  useEffect(() => {
    viewModeRef.current = viewMode;
  }, [viewMode]);

  const loadConversation = useCallback(async () => {
    setLoading(true);
    setLoadError(null);

    try {
      const [details, page] = await Promise.all([
        chatApi.getConversation(conversationId),
        chatApi.getMessages(conversationId, { limit: MESSAGE_PAGE_SIZE }),
      ]);

      setConversation(details);
      setMessages(page.messages);
      setHasMore(page.hasMore);

      const newestId = page.messages.length > 0 ? page.messages[page.messages.length - 1].id : 0;
      setCursor(newestId);

      // Auto-play only the newest received sign message, and only when the
      // reader has chosen SIGN viewing. Everything else stays collapsed.
      if (viewModeRef.current === 'sign') {
        const newestSign = [...page.messages]
          .reverse()
          .find((message) => message.messageType === 'sign' && message.senderId !== user?.id);
        setAutoExpandId(newestSign?.id ?? null);
      }

      if (newestId > 0) {
        void chatApi.markRead(conversationId, newestId).catch(() => {});
      }
    } catch (error) {
      setLoadError(error instanceof Error ? error.message : 'This conversation could not be loaded.');
    } finally {
      setLoading(false);
    }
  }, [conversationId, user?.id]);

  useEffect(() => {
    initialScrollDoneRef.current = false;

    // Deferred one tick so the loading state can paint before the request
    // starts, rather than cascading state updates inside the effect body.
    const timer = setTimeout(() => {
      void loadConversation();
    }, 0);

    return () => clearTimeout(timer);
  }, [loadConversation]);

  const handlePollResult = useCallback(
    (result: PollResult) => {
      setMessages((current) => {
        const byId = new Map(current.map((message) => [message.id, message]));

        for (const message of result.messages) {
          if (message.id > 0) {
            byId.set(message.id, message);
          }
        }

        for (const message of current) {
          const status = result.ownMessageStatus[String(message.id)];
          if (status && status !== 'sending' && status !== 'failed') {
            byId.set(message.id, { ...message, status });
          }
        }

        return [...byId.values()].sort((a, b) => a.id - b.id);
      });

      const incoming = result.messages.filter((message) => message.senderId !== user?.id);

      if (incoming.length > 0) {
        const newestSign = [...incoming]
          .reverse()
          .find((message) => message.messageType === 'sign');

        if (newestSign && viewModeRef.current === 'sign') {
          setAutoExpandId(newestSign.id);
        }

        const lastId = incoming[incoming.length - 1].id;
        void chatApi.markRead(conversationId, lastId).catch(() => {});
        setConversation((current) => (current ? { ...current, unreadCount: 0 } : current));
      }

      setCursor((current) => Math.max(current, result.cursor, 0));
    },
    [conversationId, user?.id]
  );

  useMessagePolling({
    conversationId,
    enabled: !loading && !loadError,
    cursor,
    onResult: handlePollResult,
  });

  const signPreview = useMemo(() => {
    if (mode !== 'sign' || text.trim().length === 0) {
      return null;
    }

    return translateToSigns(text.trim());
  }, [mode, text]);

  const hint = useMemo(() => {
    if (mode !== 'sign') {
      return null;
    }

    if (!signPreview) {
      return 'Type a sentence. It will be translated with the on-device sign engine before sending.';
    }

    if (!signPreview.hasSupportedSigns) {
      return 'No playable sign animation in this sentence yet. Switch to TEXT or use supported words.';
    }

    const unsupported = signPreview.unsupportedCount > 0
      ? ` · ${signPreview.unsupportedCount} word${signPreview.unsupportedCount === 1 ? '' : 's'} unsupported and will be skipped`
      : '';

    return `${signPreview.supportedAnimationCount} sign${
      signPreview.supportedAnimationCount === 1 ? '' : 's'
    } ready to animate${unsupported}.`;
  }, [mode, signPreview]);

  const handleSend = async () => {
    const trimmed = text.trim();

    if (trimmed.length === 0 || sending) {
      return;
    }

    let signSequence: SignSequencePayload | undefined;

    if (mode === 'sign') {
      const result = translateToSigns(trimmed);

      if (!result.hasSupportedSigns) {
        setSendError(
          'This sentence has no playable signs in the current vocabulary, so nothing was sent. Add supported words or send it as text.'
        );
        return;
      }

      signSequence = buildSignSequence(result);
    }

    const clientUuid = `m${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
    const now = new Date().toISOString();
    const optimistic: ChatMessage = {
      id: -Date.now(),
      conversationId,
      senderId: user?.id ?? 0,
      receiverId: conversation?.otherUser?.id ?? null,
      messageType: mode,
      text: trimmed,
      signLanguage: mode === 'sign' ? 'isl' : null,
      signSequence: signSequence ?? null,
      status: 'sending',
      clientUuid,
      createdAt: now,
      updatedAt: now,
    };

    setMessages((current) => [...current, optimistic]);
    setText('');
    setSendError(null);
    setSending(true);

    try {
      const saved = await chatApi.sendMessage({
        conversationId,
        messageType: mode,
        text: trimmed,
        clientUuid,
        signSequence,
      });

      setMessages((current) => {
        const withoutOptimistic = current.filter((message) => message.id !== optimistic.id);
        const duplicate = withoutOptimistic.find((message) => message.id === saved.id);

        if (duplicate) {
          return withoutOptimistic;
        }

        return [...withoutOptimistic, saved].sort((a, b) => a.id - b.id);
      });
      setCursor((current) => Math.max(current, saved.id));
    } catch (error) {
      // Remove the optimistic bubble and restore the text so pressing Send
      // again is a real retry with a fresh idempotency key.
      setMessages((current) => current.filter((message) => message.id !== optimistic.id));
      setText(trimmed);
      setSendError(error instanceof Error ? error.message : 'Message could not be sent. Try again.');
    } finally {
      setSending(false);
    }
  };

  const loadOlder = async () => {
    if (loadingOlderRef.current || !hasMore || messages.length === 0) {
      return;
    }

    loadingOlderRef.current = true;
    setLoadingOlder(true);

    try {
      const page = await chatApi.getMessages(conversationId, {
        beforeId: messages[0].id,
        limit: MESSAGE_PAGE_SIZE,
      });

      setMessages((current) => {
        const byId = new Map(current.map((message) => [message.id, message]));
        page.messages.forEach((message) => byId.set(message.id, message));
        return [...byId.values()].sort((a, b) => a.id - b.id);
      });
      setHasMore(page.hasMore);
    } catch {
      setSendError('Older messages could not be loaded.');
    } finally {
      loadingOlderRef.current = false;
      setLoadingOlder(false);
    }
  };

  const handleViewModeChange = (nextMode: ViewMode) => {
    setViewMode(nextMode);

    // Choosing SIGN viewing plays the latest sign message once. It does not
    // retroactively convert the whole conversation to animations.
    if (nextMode === 'sign') {
      const newestSign = [...messages].reverse().find((message) => message.messageType === 'sign');
      if (newestSign) {
        setAutoExpandId(newestSign.id);
      }
    }
  };

  const goBack = () => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/');
    }
  };

  const totalUnread = conversation?.unreadCount ?? 0;

  return (
    <SafeAreaView edges={['top']} style={[styles.safeArea, { backgroundColor: theme.background }]}>
      <View style={[styles.header, { borderBottomColor: theme.border }]}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Back to chats"
          onPress={goBack}
          style={[styles.backButton, { backgroundColor: theme.backgroundElement }]}>
          <AppIcon name="back" size={18} color={theme.text} />
        </Pressable>

        <UserAvatar user={conversation?.otherUser ?? null} size={40} showPresence />

        <View style={styles.headerText}>
          <ThemedText type="smallBold" numberOfLines={1} style={styles.headerName}>
            {conversation?.otherUser?.name ?? 'Conversation'}
          </ThemedText>
          <ThemedText type="small" themeColor="textSecondary" numberOfLines={1} style={styles.headerMeta}>
            {conversation ? presenceLabel(conversation.otherUser) : 'Loading…'}
            {totalUnread > 0 ? ` • ${totalUnread} unread` : ''}
          </ThemedText>
        </View>
      </View>

      <View style={[styles.viewBar, { borderBottomColor: theme.border }]}>
        <ThemedText type="small" themeColor="textSecondary" style={styles.viewLabel}>
          VIEW AS
        </ThemedText>
        <View style={styles.viewControl}>
          <SegmentControl
            label="How messages are displayed"
            compact
            value={viewMode}
            onChange={handleViewModeChange}
            options={[
              { value: 'text', label: 'TEXT', accessibilityLabel: 'Read messages as text' },
              { value: 'sign', label: 'SIGN', accessibilityLabel: 'Watch messages as sign animations' },
            ]}
          />
        </View>
      </View>

      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        keyboardVerticalOffset={0}>
        {loading ? (
          <View style={styles.centerState}>
            <ActivityIndicator color={theme.brand} />
            <ThemedText type="small" themeColor="textSecondary">
              Loading messages…
            </ThemedText>
          </View>
        ) : loadError ? (
          <View style={styles.centerState}>
            <View style={[styles.errorIcon, { backgroundColor: theme.dangerSoft }]}>
              <AppIcon name="alert" size={26} color={theme.danger} />
            </View>
            <ThemedText style={styles.errorTitle}>Conversation unavailable</ThemedText>
            <ThemedText type="small" themeColor="textSecondary" style={styles.errorBody}>
              {loadError}
            </ThemedText>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Retry loading conversation"
              onPress={() => void loadConversation()}
              style={[styles.retryButton, { backgroundColor: theme.brand }]}>
              <ThemedText type="smallBold" style={{ color: theme.textInverse }}>
                TRY AGAIN
              </ThemedText>
            </Pressable>
          </View>
        ) : (
          <FlatList
            ref={listRef}
            data={messages}
            keyExtractor={(item) => String(item.id)}
            style={styles.list}
            contentContainerStyle={[
              styles.listContent,
              messages.length === 0 && styles.listContentEmpty,
            ]}
            keyboardShouldPersistTaps="handled"
            onScroll={({ nativeEvent }) => {
              if (nativeEvent.contentOffset.y < 60) {
                void loadOlder();
              }
            }}
            scrollEventThrottle={200}
            onContentSizeChange={() => {
              if (!initialScrollDoneRef.current && messages.length > 0) {
                listRef.current?.scrollToEnd({ animated: false });
                initialScrollDoneRef.current = true;
              }
            }}
            ListHeaderComponent={
              loadingOlder ? (
                <View style={styles.olderLoader}>
                  <ActivityIndicator size="small" color={theme.brand} />
                  <ThemedText type="small" themeColor="textSecondary">
                    Loading older messages…
                  </ThemedText>
                </View>
              ) : hasMore ? (
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Load older messages"
                  onPress={() => void loadOlder()}
                  style={styles.olderLoader}>
                  <ThemedText type="small" themeColor="textSecondary">
                    Load older messages
                  </ThemedText>
                </Pressable>
              ) : messages.length > 0 ? (
                <ThemedText type="small" themeColor="textSecondary" style={styles.historyStart}>
                  Start of this conversation
                </ThemedText>
              ) : undefined
            }
            ListEmptyComponent={
              <View style={styles.centerState}>
                <View style={[styles.emptyIcon, { backgroundColor: theme.brandSoft }]}>
                  <AppIcon name="wave" size={26} color={theme.brandStrong} />
                </View>
                <ThemedText style={styles.emptyTitle}>No messages yet</ThemedText>
                <ThemedText type="small" themeColor="textSecondary" style={styles.emptyBody}>
                  Say hello in TEXT mode, or switch to SIGN mode and type a sentence such as
                  “Good morning. How are you?”
                </ThemedText>
              </View>
            }
            renderItem={({ item }) => {
              const isMine = item.senderId === user?.id;
              const time = formatMessageTime(item.createdAt);

              return (
                <View>
                  <ThemedText type="small" themeColor="textSecondary" style={styles.dayStamp}>
                    {time}
                  </ThemedText>
                  {item.messageType === 'sign' ? (
                    <SignMessageBubble
                      message={item}
                      isMine={isMine}
                      viewMode={viewMode}
                      autoExpand={item.id === autoExpandId && viewMode === 'sign'}
                      onAutoExpanded={() => setAutoExpandId(null)}
                    />
                  ) : (
                    <TextMessageBubble message={item} isMine={isMine} viewMode={viewMode} />
                  )}
                </View>
              );
            }}
          />
        )}

        {!loadError && (
          <View style={{ paddingBottom: insets.bottom }}>
            <ChatComposer
              value={text}
              onChangeText={(value) => {
                setText(value);
                if (sendError) {
                  setSendError(null);
                }
              }}
              mode={mode}
              onChangeMode={(nextMode) => {
                setMode(nextMode);
                setSendError(null);
              }}
              onSend={() => void handleSend()}
              sending={sending}
              hint={hint}
              error={sendError}
            />
          </View>
        )}
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1 },
  flex: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.two,
    borderBottomWidth: StyleSheet.hairlineWidth,
    maxWidth: MaxContentWidth,
    width: '100%',
    alignSelf: 'center',
  },
  backButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerText: { flex: 1, gap: 1 },
  headerName: { fontSize: 16 },
  headerMeta: { fontSize: 11, lineHeight: 15 },
  viewBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
    paddingHorizontal: Spacing.three,
    paddingVertical: 6,
    borderBottomWidth: StyleSheet.hairlineWidth,
    maxWidth: MaxContentWidth,
    width: '100%',
    alignSelf: 'center',
  },
  viewLabel: { fontSize: 10, letterSpacing: 1, fontWeight: '700' },
  viewControl: { flex: 1, maxWidth: 200 },
  centerState: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.two,
    paddingHorizontal: Spacing.four,
  },
  errorIcon: {
    width: 56,
    height: 56,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  errorTitle: { fontSize: 19, lineHeight: 24, fontWeight: '700', textAlign: 'center' },
  errorBody: { textAlign: 'center', lineHeight: 20, maxWidth: 380 },
  retryButton: {
    borderRadius: 999,
    paddingHorizontal: Spacing.four,
    paddingVertical: Spacing.two + 3,
    marginTop: Spacing.two,
  },
  list: { flex: 1 },
  listContent: {
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.two,
    maxWidth: MaxContentWidth,
    width: '100%',
    alignSelf: 'center',
    flexGrow: 1,
  },
  listContentEmpty: { justifyContent: 'center' },
  olderLoader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.two,
    paddingVertical: Spacing.two,
  },
  historyStart: {
    textAlign: 'center',
    fontSize: 11,
    paddingVertical: Spacing.two,
  },
  dayStamp: {
    textAlign: 'center',
    fontSize: 10,
    lineHeight: 13,
    opacity: 0.65,
    marginTop: 4,
  },
  emptyIcon: {
    width: 60,
    height: 60,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyTitle: { fontSize: 19, lineHeight: 24, fontWeight: '700', textAlign: 'center' },
  emptyBody: { textAlign: 'center', lineHeight: 20, maxWidth: 400 },
});
