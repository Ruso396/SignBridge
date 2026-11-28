import { router, useFocusEffect } from 'expo-router';
import { useCallback, useRef, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  RefreshControl,
  StyleSheet,
  View,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppIcon } from '@/components/app-icon';
import { UserAvatar } from '@/components/chat/user-avatar';
import { ThemedText } from '@/components/themed-text';
import {
  BottomTabInset,
  MaxContentWidth,
  Spacing,
} from '@/constants/theme';
import { CONVERSATION_POLL_INTERVAL_MS } from '@/config/api';
import { useAuth } from '@/context/auth-context';
import { useActiveInterval } from '@/hooks/useActiveInterval';
import { useTheme } from '@/hooks/use-theme';
import { chatApi } from '@/services/chatService';
import { formatConversationTime, messagePreview } from '@/utils/chatFormat';
import type { Conversation } from '@/types/chat';

export function ChatsScreen() {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const { user, signOut } = useAuth();

  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadedOnceRef = useRef(false);

  const load = useCallback(async (mode: 'initial' | 'refresh' | 'silent') => {
    if (mode === 'refresh') {
      setRefreshing(true);
    } else if (mode === 'initial' && !loadedOnceRef.current) {
      setLoading(true);
    }

    try {
      const data = await chatApi.listConversations();
      setConversations(data.conversations);
      setError(null);
      loadedOnceRef.current = true;
    } catch (loadError) {
      if (mode !== 'silent') {
        setError(loadError instanceof Error ? loadError.message : 'Chats could not be loaded.');
      }
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      void load(loadedOnceRef.current ? 'silent' : 'initial');
    }, [load])
  );

  useActiveInterval(() => {
    void load('silent');
  }, CONVERSATION_POLL_INTERVAL_MS);

  const openChat = (conversation: Conversation) => {
    router.push({ pathname: '/chat/[id]', params: { id: String(conversation.id) } });
  };

  return (
    <SafeAreaView
      edges={['top']}
      style={[styles.safeArea, { backgroundColor: theme.background }]}>
      <View style={styles.header}>
        <View style={[styles.logo, { backgroundColor: theme.brand }]}>
          <AppIcon name="wave" size={22} color={theme.textInverse} />
        </View>

        <View style={styles.headerText}>
          <ThemedText style={styles.title}>Chats</ThemedText>
          <ThemedText type="small" themeColor="textSecondary" numberOfLines={1}>
            {user ? `Signed in as ${user.name}` : 'SignBridge messaging'}
          </ThemedText>
        </View>

        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Find people"
          onPress={() => router.push('/contacts')}
          style={[styles.headerButton, { backgroundColor: theme.surfaceRaised, borderColor: theme.border }]}>
          <AppIcon name="search" size={19} color={theme.text} />
        </Pressable>

        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Sign out"
          onPress={() => {
            void signOut();
          }}
          style={[styles.headerButton, { backgroundColor: theme.surfaceRaised, borderColor: theme.border }]}>
          <AppIcon name="logout" size={19} color={theme.textSecondary} />
        </Pressable>
      </View>

      {error && (
        <View style={[styles.errorBanner, { backgroundColor: theme.dangerSoft }]}>
          <AppIcon name="alert" size={15} color={theme.danger} />
          <ThemedText type="small" style={{ color: theme.danger, flex: 1 }}>
            {error}
          </ThemedText>
          <Pressable accessibilityRole="button" accessibilityLabel="Retry loading chats" onPress={() => void load('refresh')}>
            <ThemedText type="smallBold" style={{ color: theme.danger }}>
              Retry
            </ThemedText>
          </Pressable>
        </View>
      )}

      <FlatList
        data={conversations}
        keyExtractor={(item) => String(item.id)}
        contentContainerStyle={[
          styles.listContent,
          { paddingBottom: insets.bottom + BottomTabInset + Spacing.four },
          conversations.length === 0 && styles.listContentEmpty,
        ]}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => void load('refresh')}
            tintColor={theme.brand}
            colors={[theme.brand]}
          />
        }
        ListHeaderComponent={
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Start a new chat"
            onPress={() => router.push('/contacts')}
            style={[
              styles.newChatRow,
              { backgroundColor: theme.brandSoft, borderColor: theme.border },
            ]}>
            <View style={[styles.newChatIcon, { backgroundColor: theme.brand }]}>
              <AppIcon name="plus" size={16} color={theme.textInverse} />
            </View>
            <View style={styles.newChatText}>
              <ThemedText type="smallBold" style={{ color: theme.brandStrong }}>
                New chat
              </ThemedText>
              <ThemedText type="small" style={{ color: theme.brandStrong, opacity: 0.8 }}>
                Search registered people and open a private conversation
              </ThemedText>
            </View>
            <AppIcon name="chevronRight" size={16} color={theme.brandStrong} />
          </Pressable>
        }
        ListEmptyComponent={
          loading ? (
            <View style={styles.centerState}>
              <ActivityIndicator color={theme.brand} />
              <ThemedText type="small" themeColor="textSecondary">
                Loading conversations…
              </ThemedText>
            </View>
          ) : (
            <View style={styles.centerState}>
              <View style={[styles.emptyIcon, { backgroundColor: theme.surfaceRaised }]}>
                <AppIcon name="history" size={28} color={theme.brand} />
              </View>
              <ThemedText style={styles.emptyTitle}>No conversations yet</ThemedText>
              <ThemedText type="small" themeColor="textSecondary" style={styles.emptyBody}>
                Find another registered SignBridge user and start a chat. Your messages are stored
                on the server, so they are still here after you reopen the app.
              </ThemedText>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Find people to chat with"
                onPress={() => router.push('/contacts')}
                style={[styles.emptyButton, { backgroundColor: theme.brand }]}>
                <AppIcon name="search" size={16} color={theme.textInverse} />
                <ThemedText type="smallBold" style={{ color: theme.textInverse }}>
                  FIND PEOPLE
                </ThemedText>
              </Pressable>
            </View>
          )
        }
        renderItem={({ item }) => (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`Open chat with ${item.otherUser?.name ?? 'unknown user'}`}
            onPress={() => openChat(item)}
            style={({ pressed }) => [
              styles.conversationRow,
              {
                backgroundColor: pressed ? theme.backgroundElement : theme.surfaceRaised,
                borderColor: theme.border,
              },
            ]}>
            <UserAvatar user={item.otherUser} size={50} showPresence />

            <View style={styles.conversationBody}>
              <View style={styles.conversationTop}>
                <ThemedText type="smallBold" numberOfLines={1} style={styles.conversationName}>
                  {item.otherUser?.name ?? 'Unknown user'}
                </ThemedText>
                <ThemedText type="small" themeColor="textSecondary" style={styles.conversationTime}>
                  {formatConversationTime(item.lastMessage?.createdAt ?? item.updatedAt)}
                </ThemedText>
              </View>

              <View style={styles.conversationBottom}>
                <ThemedText
                  type="small"
                  themeColor="textSecondary"
                  numberOfLines={1}
                  style={styles.preview}>
                  {messagePreview(item.lastMessage)}
                </ThemedText>

                {item.unreadCount > 0 && (
                  <View style={[styles.unreadBadge, { backgroundColor: theme.brand }]}>
                    <ThemedText type="small" style={[styles.unreadText, { color: theme.textInverse }]}>
                      {item.unreadCount > 99 ? '99+' : item.unreadCount}
                    </ThemedText>
                  </View>
                )}
              </View>
            </View>
          </Pressable>
        )}
        ItemSeparatorComponent={() => <View style={{ height: 6 }} />}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.two + 2,
    maxWidth: MaxContentWidth,
    width: '100%',
    alignSelf: 'center',
  },
  logo: {
    width: 42,
    height: 42,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerText: { flex: 1, gap: 0 },
  title: { fontSize: 24, lineHeight: 28, fontWeight: '700' },
  headerButton: {
    width: 40,
    height: 40,
    borderRadius: 12,
    borderWidth: StyleSheet.hairlineWidth,
    alignItems: 'center',
    justifyContent: 'center',
  },
  errorBanner: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: Spacing.two,
    marginHorizontal: Spacing.three,
    marginBottom: Spacing.two,
    padding: Spacing.two + 2,
    borderRadius: 12,
  },
  listContent: {
    paddingHorizontal: Spacing.three,
    paddingTop: Spacing.one,
    maxWidth: MaxContentWidth,
    width: '100%',
    alignSelf: 'center',
    flexGrow: 1,
  },
  listContentEmpty: {
    justifyContent: 'center',
  },
  newChatRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two + 2,
    borderRadius: 16,
    borderWidth: StyleSheet.hairlineWidth,
    padding: Spacing.two + 2,
    marginBottom: Spacing.three,
  },
  newChatIcon: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  newChatText: { flex: 1, gap: 1 },
  conversationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two + 4,
    borderRadius: 16,
    borderWidth: StyleSheet.hairlineWidth,
    padding: Spacing.two + 4,
  },
  conversationBody: { flex: 1, gap: 3 },
  conversationTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
  },
  conversationName: { flex: 1, fontSize: 15 },
  conversationTime: { fontSize: 11 },
  conversationBottom: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
  },
  preview: { flex: 1, fontSize: 13, lineHeight: 18 },
  unreadBadge: {
    minWidth: 20,
    height: 20,
    borderRadius: 10,
    paddingHorizontal: 6,
    alignItems: 'center',
    justifyContent: 'center',
  },
  unreadText: { fontSize: 10, lineHeight: 13, fontWeight: '700' },
  centerState: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.two,
    paddingHorizontal: Spacing.four,
    paddingVertical: Spacing.five,
  },
  emptyIcon: {
    width: 64,
    height: 64,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyTitle: { fontSize: 20, lineHeight: 26, fontWeight: '700', textAlign: 'center' },
  emptyBody: { textAlign: 'center', lineHeight: 20, maxWidth: 420 },
  emptyButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
    borderRadius: 999,
    paddingHorizontal: Spacing.four,
    paddingVertical: Spacing.two + 4,
    marginTop: Spacing.two,
  },
});
