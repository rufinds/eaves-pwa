import { useEffect, useState } from 'react';
import { View, StyleSheet } from 'react-native';
import { LoadingScreen } from '@/components/LoadingScreen';
import { StyledButton } from '@/components/StyledButton';
import { Avatar, Card, EmptyState, InputField, Screen, Stack, Text } from '@/components/primitives';
import type { ProfileImageSource } from '@/services/profileService';
import { useAuthStore } from '@/state/useAuthStore';
import { useProfileStore } from '@/state/useProfileStore';

/**
 * Displays and edits the signed-in user's profile and student-event preference.
 * Story_001, Story_002, and Story_003: loads through auth identity and reports persisted profile updates.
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
  const isSavingNames = useProfileStore((state) => state.isSavingNames);
  const nameSaveError = useProfileStore((state) => state.nameSaveError);
  const nameSaveSuccess = useProfileStore((state) => state.nameSaveSuccess);
  const saveNames = useProfileStore((state) => state.saveNames);
  const isSavingProfileImage = useProfileStore((state) => state.isSavingProfileImage);
  const profileImageError = useProfileStore((state) => state.profileImageError);
  const profileImageSuccess = useProfileStore((state) => state.profileImageSuccess);
  const saveProfileImage = useProfileStore((state) => state.saveProfileImage);
  const [editedFirstName, setEditedFirstName] = useState('');
  const [editedLastName, setEditedLastName] = useState('');

  useEffect(() => {
    if (user !== null && !isLoaded && !isLoading) void loadProfile(user.id);
  }, [user, isLoaded, isLoading, loadProfile]);

  useEffect(() => {
    if (isLoaded) {
      setEditedFirstName(firstName ?? '');
      setEditedLastName(lastName ?? '');
    }
  }, [firstName, isLoaded, lastName]);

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

  /**
   * Starts the camera or library flow for the authenticated account.
   * Story_003: permission feedback is rendered inline through profileImageError.
   */
  function handleProfileImageSelection(source: ProfileImageSource): void {
    if (user !== null) void saveProfileImage(user.id, source);
  }

  return (
    <Screen>
      <Stack gap="lg">
        <Card>
          <Stack padding="lg" gap="md" align="center">
            <Avatar uri={profilePictureUrl ?? undefined} name={displayName || undefined} size="lg" />
            <Text size="xl" weight="bold">{displayName || 'Name not set'}</Text>
            <StyledButton
              label="Take photo"
              onPress={() => handleProfileImageSelection('camera')}
              isLoading={isSavingProfileImage}
              variant="secondary"
              testID="take-profile-photo"
            />
            <StyledButton
              label="Choose from library"
              onPress={() => handleProfileImageSelection('library')}
              isLoading={isSavingProfileImage}
              variant="secondary"
              testID="choose-profile-photo"
            />
            {profileImageError !== null && <Text tone="error">{profileImageError}</Text>}
            {profileImageSuccess && (
              <Text tone="success">Profile photo saved successfully.</Text>
            )}
          </Stack>
        </Card>
        <Card>
          <Stack padding="lg" gap="md">
            <Text size="lg" weight="bold">Edit profile</Text>
            <InputField
              label="First name"
              value={editedFirstName}
              onChangeText={setEditedFirstName}
              placeholder="First name"
              testID="profile-first-name"
            />
            <InputField
              label="Last name"
              value={editedLastName}
              onChangeText={setEditedLastName}
              placeholder="Last name"
              testID="profile-last-name"
              onSubmitEditing={() => {
                if (user !== null) void saveNames(user.id, editedFirstName, editedLastName);
              }}
            />
            <StyledButton
              label="Save names"
              onPress={() => {
                if (user !== null) void saveNames(user.id, editedFirstName, editedLastName);
              }}
              isLoading={isSavingNames}
              testID="save-profile-names"
            />
            {nameSaveError !== null && <Text tone="error">{nameSaveError}</Text>}
            {nameSaveSuccess &&
              editedFirstName === firstName &&
              editedLastName === lastName && (
                <Text tone="success">Names saved successfully.</Text>
              )}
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
