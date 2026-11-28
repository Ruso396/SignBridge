import { Image } from 'expo-image';
import { StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { useTheme } from '@/hooks/use-theme';
import { initials } from '@/utils/chatFormat';
import type { ApiUser } from '@/types/chat';

type UserAvatarProps = {
  user: Pick<ApiUser, 'name' | 'profileImage' | 'status'> | null;
  size?: number;
  showPresence?: boolean;
};

export function UserAvatar({ user, size = 48, showPresence = false }: UserAvatarProps) {
  const theme = useTheme();
  const online = user?.status === 'online';
  const dot = Math.max(10, Math.round(size * 0.26));

  return (
    <View style={{ width: size, height: size }}>
      <View
        style={[
          styles.circle,
          {
            width: size,
            height: size,
            borderRadius: size / 2,
            backgroundColor: theme.brandSoft,
            borderColor: theme.border,
          },
        ]}>
        {user?.profileImage ? (
          <Image
            source={{ uri: user.profileImage }}
            style={{ width: size, height: size, borderRadius: size / 2 }}
            contentFit="cover"
            transition={120}
          />
        ) : (
          <ThemedText
            style={[styles.initials, { color: theme.brandStrong, fontSize: size * 0.36 }]}
            numberOfLines={1}>
            {initials(user?.name ?? '?')}
          </ThemedText>
        )}
      </View>

      {showPresence && (
        <View
          accessibilityLabel={online ? 'Online' : 'Offline'}
          style={[
            styles.presence,
            {
              width: dot,
              height: dot,
              borderRadius: dot / 2,
              backgroundColor: online ? theme.success : theme.textSecondary,
              borderColor: theme.surfaceRaised,
            },
          ]}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  circle: {
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: StyleSheet.hairlineWidth,
    overflow: 'hidden',
  },
  initials: {
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  presence: {
    position: 'absolute',
    right: -1,
    bottom: -1,
    borderWidth: 2,
  },
});
