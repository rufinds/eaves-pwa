import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Switch, View } from 'react-native';
import { LoadingScreen } from '@/components/LoadingScreen';
import { StyledButton } from '@/components/StyledButton';
import { Avatar, Card, EmptyState, Icon, InputField, Screen, Stack, Text } from '@/components/primitives';
import type { ProfileImageSource } from '@/services/profileService';
import { useAuthStore } from '@/state/useAuthStore';
import { useProfileStore } from '@/state/useProfileStore';
import { colors, radius, spacing } from '@/theme/tokens';

/**
 * Displays and edits the signed-in profile while preserving the existing profile workflows.
 * Story_007 renders the profile and preference experience with a web-safe inline image action sheet.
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
  const isSavingStudentEvents = useProfileStore((state) => state.isSavingStudentEvents);
  const studentEventsSaveError = useProfileStore((state) => state.studentEventsSaveError);
  const studentEventsSaveSuccess = useProfileStore((state) => state.studentEventsSaveSuccess);
  const saveStudentEvents = useProfileStore((state) => state.saveStudentEvents);
  const isSavingProfileImage = useProfileStore((state) => state.isSavingProfileImage);
  const profileImageError = useProfileStore((state) => state.profileImageError);
  const profileImageSuccess = useProfileStore((state) => state.profileImageSuccess);
  const saveProfileImage = useProfileStore((state) => state.saveProfileImage);
  const [editedFirstName, setEditedFirstName] = useState('');
  const [editedLastName, setEditedLastName] = useState('');
  const [isAvatarActionsVisible, setIsAvatarActionsVisible] = useState(false);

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

  /**
   * Starts the camera or library flow for the authenticated account.
   * Story_003: permission feedback is rendered inline through profileImageError.
   */
  function handleProfileImageSelection(source: ProfileImageSource): void {
    setIsAvatarActionsVisible(false);
    if (user !== null) void saveProfileImage(user.id, source);
  }

  /**
   * Requests a preference update while the controlled switch keeps showing persisted state.
   * Story_004: handles normal changes and retries without optimistic UI updates.
   */
  function handleStudentEventsChange(value: boolean): void {
    if (user !== null) void saveStudentEvents(user.id, value);
  }

  return (
    <Screen>
      <Stack gap="lg">
        <Card>
          <Stack padding="lg" gap="md" align="center">
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Change profile photo"
              onPress={() => setIsAvatarActionsVisible((visible) => !visible)}
              style={({ pressed }) => [styles.avatarAction, pressed && styles.pressed]}
            >
              <Avatar
                uri={profilePictureUrl ?? undefined}
                name={displayName || undefined}
                size="lg"
                shape="square"
              />
              <View style={styles.plusBadge}>
                <Text size="lg" weight="bold" color={colors.white}>+</Text>
              </View>
            </Pressable>
            <Text size="xl" weight="bold" align="center">
              {displayName || 'Name not set'}
            </Text>
            {isSavingProfileImage && <Text tone="muted">Saving profile photo...</Text>}
            {profileImageError !== null && <Text tone="error">{profileImageError}</Text>}
            {profileImageSuccess && (
              <Text tone="success">Profile photo saved successfully.</Text>
            )}
            {isAvatarActionsVisible && (
              <View style={styles.actionSheet}>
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
                <StyledButton
                  label="Cancel"
                  onPress={() => setIsAvatarActionsVisible(false)}
                  variant="secondary"
                />
              </View>
            )}
          </Stack>
        </Card>

        <View>
          <View style={styles.sectionLabel}>
            <Text size="sm" weight="semibold" color={colors.textMuted} style={styles.sectionLabelText}>PROFILE</Text>
          </View>
          <Card>
            <Stack padding="lg" gap="md">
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
        </View>

        <View>
          <View style={styles.sectionLabel}>
            <Text size="sm" weight="semibold" color={colors.textMuted} style={styles.sectionLabelText}>APP</Text>
          </View>
          <Card>
            <Stack padding="lg" gap="md">
              <View style={styles.preferenceRow}>
                <View style={styles.preferenceLabel}>
                  <Icon name="school-outline" size={20} color={colors.textMuted} />
                  <Text weight="medium">Show student events</Text>
                </View>
                <Switch
                  accessibilityLabel="Show student events"
                  value={showStudentEvents}
                  onValueChange={handleStudentEventsChange}
                  disabled={isSavingStudentEvents}
                  trackColor={{ false: colors.border, true: colors.primary }}
                  thumbColor={colors.white}
                  testID="show-student-events-switch"
                />
              </View>
              {isSavingStudentEvents && <Text tone="muted">Saving preference...</Text>}
              {studentEventsSaveSuccess && (
                <Text tone="success">Student-event preference saved.</Text>
              )}
              {studentEventsSaveError !== null && (
                <>
                  <Text tone="error">{studentEventsSaveError}</Text>
                  <StyledButton
                    label="Retry"
                    onPress={() => handleStudentEventsChange(!showStudentEvents)}
                    variant="secondary"
                    testID="retry-student-events-preference"
                  />
                </>
              )}
            </Stack>
          </Card>
        </View>
      </Stack>
    </Screen>
  );
}

const styles = StyleSheet.create({
  avatarAction: {
    position: 'relative',
  },
  pressed: {
    opacity: 0.85,
  },
  plusBadge: {
    position: 'absolute',
    right: -spacing.sm,
    bottom: -spacing.xs,
    width: 28,
    height: 28,
    borderRadius: radius.full,
    backgroundColor: colors.primary,
    borderWidth: 2,
    borderColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionSheet: {
    width: '100%',
    gap: spacing.sm,
    paddingTop: spacing.sm,
  },
  sectionLabel: {
    marginBottom: spacing.sm,
  },
  sectionLabelText: {
    fontSize: 13,
    letterSpacing: 1,
  },
  preferenceRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  preferenceLabel: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
});
