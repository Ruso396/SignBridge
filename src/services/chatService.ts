import { apiRequest } from '@/services/apiClient';
import type {
  ApiUser,
  ChatMessage,
  Conversation,
  SendMessageInput,
} from '@/types/chat';

type RawMessage = Omit<ChatMessage, 'signSequence'> & {
  signSequence: ChatMessage['signSequence'] | null;
};

function mapMessage(raw: RawMessage): ChatMessage {
  return {
    ...raw,
    id: Number(raw.id),
    conversationId: Number(raw.conversationId),
    senderId: Number(raw.senderId),
    receiverId: raw.receiverId === null ? null : Number(raw.receiverId),
    status: raw.status ?? 'sent',
  };
}

function mapConversation(raw: Conversation): Conversation {
  return {
    ...raw,
    id: Number(raw.id),
    unreadCount: Number(raw.unreadCount ?? 0),
    lastReadMessageId: Number(raw.lastReadMessageId ?? 0),
    lastMessage: raw.lastMessage ? mapMessage(raw.lastMessage as RawMessage) : null,
  };
}

export const chatApi = {
  async listConversations(): Promise<{ conversations: Conversation[]; totalUnread: number }> {
    const data = await apiRequest<{ conversations: Conversation[]; totalUnread: number }>(
      '/api/conversations/list_conversations.php'
    );

    return {
      conversations: data.conversations.map(mapConversation),
      totalUnread: Number(data.totalUnread ?? 0),
    };
  },

  async getConversation(conversationId: number): Promise<Conversation> {
    const data = await apiRequest<{ conversation: Conversation }>(
      `/api/conversations/get_conversation.php?conversation_id=${conversationId}`
    );

    return mapConversation(data.conversation);
  },

  async openConversation(userId: number): Promise<Conversation> {
    const data = await apiRequest<{ conversation: Conversation }>(
      '/api/conversations/create_conversation.php',
      { method: 'POST', body: { user_id: userId } }
    );

    return mapConversation(data.conversation);
  },

  async getMessages(
    conversationId: number,
    options: { beforeId?: number; afterId?: number; limit?: number } = {}
  ): Promise<{ messages: ChatMessage[]; hasMore: boolean }> {
    const params = new URLSearchParams({ conversation_id: String(conversationId) });

    if (options.beforeId !== undefined) {
      params.set('before_id', String(options.beforeId));
    }
    if (options.afterId !== undefined) {
      params.set('after_id', String(options.afterId));
    }
    if (options.limit !== undefined) {
      params.set('limit', String(options.limit));
    }

    const data = await apiRequest<{ messages: RawMessage[]; hasMore: boolean }>(
      `/api/conversations/get_messages.php?${params.toString()}`
    );

    return {
      messages: data.messages.map(mapMessage),
      hasMore: Boolean(data.hasMore),
    };
  },

  async poll(
    conversationId: number,
    afterId: number
  ): Promise<{
    messages: ChatMessage[];
    ownMessageStatus: Record<string, ChatMessage['status']>;
    cursor: number;
  }> {
    const data = await apiRequest<{
      messages: RawMessage[];
      ownMessageStatus: Record<string, ChatMessage['status']>;
      cursor: number;
    }>(
      `/api/messages/message_status.php?conversation_id=${conversationId}&after_id=${afterId}`
    );

    return {
      messages: data.messages.map(mapMessage),
      ownMessageStatus: data.ownMessageStatus ?? {},
      cursor: Number(data.cursor ?? afterId),
    };
  },

  async sendMessage(input: SendMessageInput): Promise<ChatMessage> {
    const body: Record<string, unknown> = {
      conversation_id: input.conversationId,
      message_type: input.messageType,
      text: input.text,
      client_uuid: input.clientUuid,
    };

    if (input.messageType === 'sign') {
      body.sign_sequence = input.signSequence;
    }

    const message = await apiRequest<RawMessage>('/api/conversations/send_message.php', {
      method: 'POST',
      body,
    });

    return mapMessage(message);
  },

  markRead(conversationId: number, upToMessageId?: number) {
    return apiRequest<{ updated: number; upToMessageId: number }>(
      '/api/conversations/mark_read.php',
      {
        method: 'POST',
        body: {
          conversation_id: conversationId,
          ...(upToMessageId !== undefined ? { up_to_message_id: upToMessageId } : {}),
        },
      }
    );
  },

  async listUsers(query?: string): Promise<ApiUser[]> {
    const path = query && query.trim().length > 0
      ? `/api/users/search_users.php?q=${encodeURIComponent(query.trim())}`
      : '/api/users/list_users.php';

    const data = await apiRequest<{ users: ApiUser[] }>(path);

    return data.users.map((user) => ({ ...user, id: Number(user.id) }));
  },

  async listContacts(): Promise<ApiUser[]> {
    const data = await apiRequest<{ contacts: ApiUser[] }>('/api/contacts/get_contacts.php');

    return data.contacts.map((contact) => ({ ...contact, id: Number(contact.id) }));
  },

  addContact(contactUserId: number) {
    return apiRequest<{ contactUserId: number; name: string; created: boolean }>(
      '/api/contacts/add_contact.php',
      { method: 'POST', body: { contact_user_id: contactUserId } }
    );
  },

  removeContact(contactUserId: number) {
    return apiRequest<{ contactUserId: number; removed: boolean }>(
      '/api/contacts/remove_contact.php',
      { method: 'POST', body: { contact_user_id: contactUserId } }
    );
  },
};
