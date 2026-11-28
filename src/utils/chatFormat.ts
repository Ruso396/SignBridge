import type { ApiUser, ChatMessage } from '@/types/chat';

/**
 * MySQL DATETIME values come back as "YYYY-MM-DD HH:MM:SS" in UTC. Parsing them
 * directly in JS treats them as local time, so append the zone explicitly.
 */
export function parseServerDate(value: string | null | undefined): Date | null {
  if (!value) {
    return null;
  }

  const normalized = value.includes('T') ? value : value.replace(' ', 'T');
  const withZone = /Z$|[+-]\d{2}:?\d{2}$/.test(normalized) ? normalized : `${normalized}Z`;
  const parsed = new Date(withZone);

  return Number.isNaN(parsed.getTime()) ? null : parsed;
}

export function formatMessageTime(value: string): string {
  const date = parseServerDate(value);

  if (!date) {
    return '';
  }

  return date.toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' });
}

export function formatConversationTime(value: string | null | undefined): string {
  const date = parseServerDate(value);

  if (!date) {
    return '';
  }

  const now = new Date();
  const sameDay = date.toDateString() === now.toDateString();

  if (sameDay) {
    return date.toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' });
  }

  const yesterday = new Date(now);
  yesterday.setDate(now.getDate() - 1);

  if (date.toDateString() === yesterday.toDateString()) {
    return 'Yesterday';
  }

  if (now.getTime() - date.getTime() < 6 * 24 * 60 * 60 * 1000) {
    return date.toLocaleDateString(undefined, { weekday: 'short' });
  }

  return date.toLocaleDateString(undefined, { day: '2-digit', month: 'short' });
}

export function formatLastSeen(value: string | null | undefined): string {
  const date = parseServerDate(value);

  if (!date) {
    return 'Offline';
  }

  const minutes = Math.max(0, Math.round((Date.now() - date.getTime()) / 60000));

  if (minutes < 1) {
    return 'Last seen just now';
  }
  if (minutes < 60) {
    return `Last seen ${minutes} min ago`;
  }

  const hours = Math.round(minutes / 60);
  if (hours < 24) {
    return `Last seen ${hours} h ago`;
  }

  return `Last seen ${date.toLocaleDateString(undefined, { day: '2-digit', month: 'short' })}`;
}

/**
 * Presence is only reported as "Online" when the server saw the user very
 * recently; otherwise the last-seen time is shown instead of guessing.
 */
export function presenceLabel(user: ApiUser | null): string {
  if (!user) {
    return 'Offline';
  }

  const lastSeen = parseServerDate(user.lastSeenAt);
  const recentlyActive = lastSeen ? Date.now() - lastSeen.getTime() < 2 * 60 * 1000 : false;

  if (user.status === 'online' && recentlyActive) {
    return 'Online';
  }

  return formatLastSeen(user.lastSeenAt);
}

export function messagePreview(message: ChatMessage | null): string {
  if (!message) {
    return 'Say hello 👋';
  }

  if (message.messageType === 'sign') {
    return `✋ Sign: ${message.text ?? 'Sign language message'}`;
  }

  return message.text ?? '';
}

export function initials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);

  if (parts.length === 0) {
    return '?';
  }

  if (parts.length === 1) {
    return parts[0].slice(0, 2).toUpperCase();
  }

  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export function statusGlyph(status: ChatMessage['status']): string {
  switch (status) {
    case 'sending':
      return '◌';
    case 'failed':
      return '!';
    case 'read':
      return '✓✓';
    case 'delivered':
      return '✓✓';
    default:
      return '✓';
  }
}
