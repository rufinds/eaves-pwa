import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Switch, View } from 'react-native';
import Constants from 'expo-constants';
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
 * Story_008 adds account details and confirmed logout without changing auth or profile behavior.
 */
export default function SettingsScreen() {
  const user = useAuthStore((state) => state.user);
  const logout = useAuthStore((state) => state.logout);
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
  const [isLogoutConfirmationVisible, setIsLogoutConfirmationVisible] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [logoutError, setLogoutError] = useState<string | null>(null);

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

  /**
   * Opens the inline logout confirmation and clears any prior attempt's error.
   * Story_008: requires explicit confirmation before ending the authenticated session.
   */
  function handleRequestLogout(): void {
    setLogoutError(null);
    setIsLogoutConfirmationVisible(true);
  }

  /**
   * Closes the confirmation without invoking logout.
   * Story_008: cancel leaves the signed-in session and profile store untouched.
   */
  function handleCancelLogout(): void {
    if (isLoggingOut) return;
    setLogoutError(null);
    setIsLogoutConfirmationVisible(false);
  }

  /**
   * Runs the existing auth-store logout and keeps failures visible for retry.
   * Story_008: the auth store performs the existing session and profile reset.
   */
  async function handleConfirmLogout(): Promise<void> {
    if (isLoggingOut) return;
    setIsLoggingOut(true);
    setLogoutError(null);
    try {
      await logout();
    } catch (error) {
      setLogoutError(
        error instanceof Error ? error.message : 'Could not log out. Please try again.',
      );
      setIsLoggingOut(false);
    }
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

        <View>
          <View style={styles.sectionLabel}>
            <Text size="sm" weight="semibold" color={colors.textMuted} style={styles.sectionLabelText}>ACCOUNT</Text>
          </View>
          <Card>
            <Stack padding="lg" gap="md">
              <View style={styles.accountRow}>
                <Icon name="mail-outline" size={20} color={colors.textMuted} />
                <View style={styles.accountDetails}>
                  <Text size="sm" tone="muted">Email</Text>
                  <Text>{user?.email ?? 'Unavailable'}</Text>
                </View>
              </View>
              <View style={styles.accountDivider} />
              <View style={styles.accountRow}>
                <Icon name="phone-portrait-outline" size={20} color={colors.textMuted} />
                <View style={styles.accountDetails}>
                  <Text size="sm" tone="muted">App version</Text>
                  <Text>{Constants.expoConfig?.version ?? 'Unavailable'}</Text>
                </View>
              </View>
            </Stack>
          </Card>
        </View>

        {!isLogoutConfirmationVisible ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Log out"
            onPress={handleRequestLogout}
            style={({ pressed }) => [styles.logoutButton, pressed && styles.pressed]}
            testID="logout-button"
          >
            <Icon name="log-out-outline" size={20} color={colors.errorText} />
            <Text weight="medium" color={colors.errorText}>Log out</Text>
          </Pressable>
        ) : (
          <Card>
            <Stack padding="lg" gap="md">
              <Text size="lg" weight="semibold">Log out of Eaves?</Text>
              {logoutError !== null && <Text tone="error">{logoutError}</Text>}
              <View style={styles.confirmationActions}>
                <Pressable
                  accessibilityRole="button"
                  disabled={isLoggingOut}
                  onPress={() => void handleConfirmLogout()}
                  style={({ pressed }) => [
                    styles.confirmationAction,
                    styles.confirmationLogout,
                    pressed && styles.pressed,
                    isLoggingOut && styles.disabled,
                  ]}
                  testID="confirm-logout-button"
                >
                  <Text weight="semibold" color={colors.errorText}>
                    {isLoggingOut ? 'Logging out...' : 'Log out'}
                  </Text>
                </Pressable>
                <Pressable
                  accessibilityRole="button"
                  disabled={isLoggingOut}
                  onPress={handleCancelLogout}
                  style={({ pressed }) => [
                    styles.confirmationAction,
                    styles.confirmationCancel,
                    pressed && styles.pressed,
                    isLoggingOut && styles.disabled,
                  ]}
                >
                  <Text weight="semibold">Cancel</Text>
                </Pressable>
              </View>
            </Stack>
          </Card>
        )}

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
  accountRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  accountDetails: {
    flex: 1,
    gap: spacing.xs,
  },
  accountDivider: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: colors.hairline,
  },
  logoutButton: {
    width: '100%',
    minHeight: 48,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    borderWidth: 1,
    borderColor: colors.hairline,
    borderRadius: radius.md,
  },
  confirmationActions: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  confirmationAction: {
    flex: 1,
    minHeight: 48,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.md,
    borderWidth: 1,
    borderRadius: radius.md,
  },
  confirmationLogout: {
    borderColor: colors.error,
  },
  confirmationCancel: {
    borderColor: colors.border,
  },
  disabled: {
    opacity: 0.6,
  },
});
