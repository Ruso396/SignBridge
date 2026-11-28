import { router } from 'expo-router';
import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  StyleSheet,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppIcon } from '@/components/app-icon';
import { UserAvatar } from '@/components/chat/user-avatar';
import { ThemedText } from '@/components/themed-text';
import { BottomTabInset, MaxContentWidth, Spacing } from '@/constants/theme';
import { useAuth } from '@/context/auth-context';
import { useTheme } from '@/hooks/use-theme';
import { chatApi } from '@/services/chatService';
import { presenceLabel } from '@/utils/chatFormat';
import type { ApiUser } from '@/types/chat';

export function ContactsScreen() {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const { user } = useAuth();

  const [query, setQuery] = useState('');
  const [people, setPeople] = useState<ApiUser[]>([]);
  const [contacts, setContacts] = useState<ApiUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [openingId, setOpeningId] = useState<number | null>(null);
  const [busyContactId, setBusyContactId] = useState<number | null>(null);

  const loadPeople = useCallback(async (search: string) => {
    try {
      const [directory, savedContacts] = await Promise.all([
        chatApi.listUsers(search),
        chatApi.listContacts(),
      ]);

      setPeople(directory);
      setContacts(savedContacts);
      setError(null);
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : 'People could not be loaded.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const timer = setTimeout(
      () => {
        void loadPeople(query);
      },
      query.trim().length > 0 ? 320 : 0
    );

    return () => clearTimeout(timer);
  }, [query, loadPeople]);

  const contactIds = useMemo(() => new Set(contacts.map((contact) => contact.id)), [contacts]);

  const discoverable = useMemo(
    () => people.filter((person) => person.id !== user?.id && !contactIds.has(person.id)),
    [people, contactIds, user?.id]
  );

  const openChat = async (person: ApiUser) => {
    if (openingId !== null) {
      return;
    }

    setOpeningId(person.id);
    setError(null);

    try {
      const conversation = await chatApi.openConversation(person.id);
      router.push({ pathname: '/chat/[id]', params: { id: String(conversation.id) } });
    } catch (openError) {
      setError(openError instanceof Error ? openError.message : 'That chat could not be opened.');
    } finally {
      setOpeningId(null);
    }
  };

  const addContact = async (person: ApiUser) => {
    if (busyContactId !== null) {
      return;
    }

    setBusyContactId(person.id);

    try {
      await chatApi.addContact(person.id);
      setContacts((current) =>
        [...current, { ...person, isContact: true }].sort((a, b) => a.name.localeCompare(b.name))
      );
      setPeople((current) =>
        current.map((item) => (item.id === person.id ? { ...item, isContact: true } : item))
      );
    } catch (contactError) {
      setError(contactError instanceof Error ? contactError.message : 'Contact could not be added.');
    } finally {
      setBusyContactId(null);
    }
  };

  const renderPerson = (person: ApiUser, isSavedContact: boolean) => {
    const opening = openingId === person.id;

    return (
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`Chat with ${person.name}`}
        onPress={() => void openChat(person)}
        style={({ pressed }) => [
          styles.personRow,
          {
            backgroundColor: pressed ? theme.backgroundElement : theme.surfaceRaised,
            borderColor: theme.border,
          },
        ]}>
        <UserAvatar user={person} size={46} showPresence />

        <View style={styles.personBody}>
          <ThemedText type="smallBold" numberOfLines={1}>
            {person.name}
          </ThemedText>
          <ThemedText type="small" themeColor="textSecondary" numberOfLines={1} style={styles.personMeta}>
            {presenceLabel(person)}
          </ThemedText>
        </View>

        {opening ? (
          <ActivityIndicator color={theme.brand} />
        ) : isSavedContact ? (
          <View style={[styles.pill, { backgroundColor: theme.brandSoft }]}>
            <ThemedText type="small" style={{ color: theme.brandStrong, fontSize: 10 }}>
              CONTACT
            </ThemedText>
          </View>
        ) : (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`Add ${person.name} as a contact`}
            onPress={(event) => {
              event.stopPropagation();
              void addContact(person);
            }}
            style={[styles.addButton, { backgroundColor: theme.backgroundElement }]}>
            {busyContactId === person.id ? (
              <ActivityIndicator size="small" color={theme.brand} />
            ) : (
              <AppIcon name="plus" size={16} color={theme.text} />
            )}
          </Pressable>
        )}
      </Pressable>
    );
  };

  const header = (
    <View style={styles.headerBlock}>
      <View style={[styles.searchBox, { backgroundColor: theme.surfaceRaised, borderColor: theme.border }]}>
        <AppIcon name="search" size={18} color={theme.textSecondary} />
        <TextInput
          accessibilityLabel="Search registered people"
          value={query}
          onChangeText={setQuery}
          placeholder="Search people by name or email"
          placeholderTextColor={theme.textSecondary}
          autoCapitalize="none"
          autoCorrect={false}
          style={[styles.searchInput, { color: theme.text }]}
        />
        {query.length > 0 && (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Clear search"
            onPress={() => setQuery('')}>
            <AppIcon name="clear" size={16} color={theme.textSecondary} />
          </Pressable>
        )}
      </View>

      {contacts.length > 0 && (
        <View style={styles.section}>
          <ThemedText type="smallBold" themeColor="textSecondary" style={styles.sectionLabel}>
            YOUR CONTACTS
          </ThemedText>
          {contacts.map((contact) => (
            <View key={contact.id} style={styles.sectionItem}>
              {renderPerson(contact, true)}
            </View>
          ))}
        </View>
      )}

      <ThemedText type="smallBold" themeColor="textSecondary" style={styles.sectionLabel}>
        {query.trim().length > 0 ? 'SEARCH RESULTS' : 'PEOPLE ON SIGNBRIDGE'}
      </ThemedText>
    </View>
  );

  return (
    <SafeAreaView edges={['top']} style={[styles.safeArea, { backgroundColor: theme.background }]}>
      <View style={styles.titleRow}>
        <View style={styles.titleText}>
          <ThemedText style={styles.title}>People</ThemedText>
          <ThemedText type="small" themeColor="textSecondary">
            Find someone and start a private chat
          </ThemedText>
        </View>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Back to chats"
          onPress={() => router.push('/')}
          style={[styles.headerButton, { backgroundColor: theme.surfaceRaised, borderColor: theme.border }]}>
          <AppIcon name="back" size={18} color={theme.text} />
        </Pressable>
      </View>

      {error && (
        <View style={[styles.errorBanner, { backgroundColor: theme.dangerSoft }]}>
          <AppIcon name="alert" size={15} color={theme.danger} />
          <ThemedText type="small" style={{ color: theme.danger, flex: 1 }}>
            {error}
          </ThemedText>
        </View>
      )}

      <FlatList
        data={discoverable}
        keyExtractor={(item) => String(item.id)}
        ListHeaderComponent={header}
        contentContainerStyle={[
          styles.listContent,
          { paddingBottom: insets.bottom + BottomTabInset + Spacing.four },
        ]}
        keyboardShouldPersistTaps="handled"
        ListEmptyComponent={
          loading ? (
            <View style={styles.centerState}>
              <ActivityIndicator color={theme.brand} />
              <ThemedText type="small" themeColor="textSecondary">
                Loading people…
              </ThemedText>
            </View>
          ) : (
            <View style={styles.centerState}>
              <ThemedText type="small" themeColor="textSecondary" style={styles.emptyText}>
                {query.trim().length > 0
                  ? `No registered user matches “${query.trim()}”.`
                  : 'No other registered users yet. Ask someone to create an account, then search for them here.'}
              </ThemedText>
            </View>
          )
        }
        renderItem={({ item }) => renderPerson(item, false)}
        ItemSeparatorComponent={() => <View style={{ height: 6 }} />}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1 },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.two + 2,
    maxWidth: MaxContentWidth,
    width: '100%',
    alignSelf: 'center',
  },
  titleText: { flex: 1, gap: 0 },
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
    maxWidth: MaxContentWidth,
    width: '100%',
    alignSelf: 'center',
    flexGrow: 1,
  },
  headerBlock: { gap: Spacing.two },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
    borderRadius: 14,
    borderWidth: StyleSheet.hairlineWidth,
    paddingHorizontal: Spacing.three,
    minHeight: 46,
  },
  searchInput: { flex: 1, fontSize: 15, paddingVertical: 10 },
  section: { gap: 6, marginTop: Spacing.two },
  sectionItem: {},
  sectionLabel: {
    fontSize: 10,
    letterSpacing: 1.1,
    fontWeight: '700',
    marginTop: Spacing.three,
    marginBottom: 4,
  },
  personRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two + 4,
    borderRadius: 16,
    borderWidth: StyleSheet.hairlineWidth,
    padding: Spacing.two + 2,
  },
  personBody: { flex: 1, gap: 2 },
  personMeta: { fontSize: 12, lineHeight: 16 },
  pill: {
    borderRadius: 999,
    paddingHorizontal: Spacing.two,
    paddingVertical: 4,
  },
  addButton: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
  },
  centerState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: Spacing.five,
    gap: Spacing.two,
  },
  emptyText: { textAlign: 'center', lineHeight: 20, maxWidth: 380 },
});
