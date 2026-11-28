import type { SignId } from '@/types/sign';

export type PresenceStatus = 'online' | 'away' | 'offline';

export type ApiUser = {
  id: number;
  name: string;
  email: string | null;
  profileImage: string | null;
  status: PresenceStatus;
  lastSeenAt: string | null;
  createdAt: string | null;
  isContact?: boolean;
};

export type MessageType = 'text' | 'sign';

export type MessageStatus = 'sending' | 'sent' | 'delivered' | 'read' | 'failed';

/**
 * Wire format of a sign message.
 *
 * The payload carries the original sentence plus the sign engine's token list.
 * Each token references a bundled animation clip by key; the receiver resolves
 * that key against its own copy of the clip library, so no animation files are
 * uploaded or duplicated. `clips` is a compact index used for diagnostics and
 * to detect a receiver missing a clip.
 */
export type SignSequenceToken = {
  index: number;
  input: string;
  signId: SignId | null;
  label: string;
  animationKey: string | null;
  animationAvailable: boolean;
  vocabularySupported: boolean;
  source: 'phrase' | 'word' | 'unknown';
  matchedPhrase?: string | null;
};

export type SignSequencePayload = {
  version: number;
  sequenceVersion: string;
  text: string;
  language: 'en' | 'ta' | 'mixed';
  targetSignLanguage: string;
  tokens: SignSequenceToken[];
  clips: string[];
  supportedCount: number;
  unsupportedCount: number;
  totalDurationMs: number;
  createdAt?: string;
};

export type ChatMessage = {
  id: number;
  conversationId: number;
  senderId: number;
  receiverId: number | null;
  messageType: MessageType;
  text: string | null;
  signLanguage: string | null;
  signSequence: SignSequencePayload | null;
  status: MessageStatus;
  clientUuid: string | null;
  createdAt: string;
  updatedAt: string;
};

export type Conversation = {
  id: number;
  type: 'direct';
  createdAt: string;
  updatedAt: string;
  otherUser: ApiUser | null;
  lastMessage: ChatMessage | null;
  unreadCount: number;
  lastReadMessageId: number;
};

export type SendMessageInput = {
  conversationId: number;
  messageType: MessageType;
  text: string;
  clientUuid: string;
  signSequence?: SignSequencePayload;
};
