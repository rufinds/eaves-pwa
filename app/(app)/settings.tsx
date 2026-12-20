import { useEffect } from 'react';
import { View, StyleSheet } from 'react-native';
import { LoadingScreen } from '@/components/LoadingScreen';
import { StyledButton } from '@/components/StyledButton';
import { Avatar, Card, EmptyState, Screen, Stack, Text } from '@/components/primitives';
import { useAuthStore } from '@/state/useAuthStore';
import { useProfileStore } from '@/state/useProfileStore';

/**
 * Displays the signed-in user's profile and student-event preference.
 * Story_001: loads through the existing auth identity and provides retryable loading feedback.
 */
export default function SettingsScreen() {
  const user = useAuthStore((state) => state.user);
  const firstName = useProfileStore((state) => state.firstName);
  const lastName = useProfileStore((state) => state.lastName);
  const profilePictureUrl = useProfileStore((state) => state.profilePictureUrl);
  const showStudentEvents = useProfileStore((state) => state.showStudentEvents);
  const isLoading = useProfileStore((state) => state.isLoading);
  const isLoaded = useProfileStore((state) => state.isLoaded);
  const error = useProfileStore((state) => state.error);
  const loadProfile = useProfileStore((state) => state.loadProfile);

  useEffect(() => {
    if (user !== null && !isLoaded && !isLoading) void loadProfile(user.id);
  }, [user, isLoaded, isLoading, loadProfile]);

  if (isLoading && !isLoaded) return <LoadingScreen />;

  if (error !== null) {
    return (
      <Screen>
        <EmptyState
          title="Couldn't load profile"
          description={error}
          action={
            <StyledButton
              label="Try again"
              onPress={() => {
                if (user !== null) void loadProfile(user.id, true);
              }}
              variant="secondary"
            />
          }
        />
      </Screen>
    );
  }

  if (!isLoaded) return <LoadingScreen />;

  const displayName = [firstName, lastName].filter((name): name is string => name !== null).join(' ');
  const preferenceLabel = showStudentEvents ? 'Shown' : 'Hidden';

  return (
    <Screen>
      <Stack gap="lg">
        <Text size="title" weight="bold">Profile</Text>
        <Card>
          <Stack padding="lg" gap="md" align="center">
            <Avatar uri={profilePictureUrl ?? undefined} name={displayName || undefined} size="lg" />
            <Text size="xl" weight="bold">{displayName || 'Name not set'}</Text>
          </Stack>
        </Card>
        <Card>
          <Stack padding="lg" gap="md">
            <Text size="lg" weight="bold">Profile details</Text>
            <View style={styles.detailRow}>
              <Text tone="muted">First name</Text>
              <Text weight="medium">{firstName ?? 'Not set'}</Text>
            </View>
            <View style={styles.detailRow}>
              <Text tone="muted">Last name</Text>
              <Text weight="medium">{lastName ?? 'Not set'}</Text>
            </View>
            <View style={styles.detailRow}>
              <Text tone="muted">Student events</Text>
              <Text weight="medium">{preferenceLabel}</Text>
            </View>
          </Stack>
        </Card>
      </Stack>
    </Screen>
  );
}

const styles = StyleSheet.create({
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: 16,
  },
});
