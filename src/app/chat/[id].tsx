import { useLocalSearchParams } from 'expo-router';

import { ChatScreen } from '@/screens/ChatScreen';

export default function ChatRoute() {
  const params = useLocalSearchParams<{ id: string | string[] }>();
  const raw = Array.isArray(params.id) ? params.id[0] : params.id;
  const conversationId = Number(raw);

  return <ChatScreen conversationId={Number.isFinite(conversationId) ? conversationId : 0} />;
}
