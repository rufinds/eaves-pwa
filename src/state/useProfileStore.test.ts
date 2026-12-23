import {
  getProfile,
  saveProfileNames,
  saveStudentEventsPreference,
  selectAndSaveProfileImage,
} from '@/services/profileService';
import type { ProfileData } from '@/services/profileService';
import { useProfileStore } from '@/state/useProfileStore';

jest.mock('@/services/profileService', () => ({
  getProfile: jest.fn(),
  saveProfileNames: jest.fn(),
  saveStudentEventsPreference: jest.fn(),
  selectAndSaveProfileImage: jest.fn(),
}));

const loadedProfile: ProfileData = {
  firstName: 'Ari',
  lastName: 'Lee',
  profilePictureUrl: null,
  showStudentEvents: false,
};

function deferred<T>() {
  let resolve!: (value: T) => void;
  let reject!: (reason?: unknown) => void;
  const promise = new Promise<T>((resolvePromise, rejectPromise) => {
    resolve = resolvePromise;
    reject = rejectPromise;
  });
  return { promise, resolve, reject };
}

describe('useProfileStore', () => {
  beforeEach(() => {
    useProfileStore.getState().reset();
    jest.mocked(getProfile).mockReset();
    jest.mocked(saveProfileNames).mockReset();
    jest.mocked(saveStudentEventsPreference).mockReset();
    jest.mocked(selectAndSaveProfileImage).mockReset();
  });

  it('loads profile data and the preference (Story_001)', async () => {
    jest.mocked(getProfile).mockResolvedValue(loadedProfile);

    await useProfileStore.getState().loadProfile('user-1');

    expect(useProfileStore.getState()).toMatchObject({
      firstName: 'Ari',
      lastName: 'Lee',
      showStudentEvents: false,
      loadedUserId: 'user-1',
      isLoaded: true,
      error: null,
    });
  });

  it('retains the default preference and exposes read failures (Story_001)', async () => {
    jest.mocked(getProfile).mockRejectedValue(new Error('offline'));

    await useProfileStore.getState().loadProfile('user-1');

    expect(useProfileStore.getState()).toMatchObject({
      showStudentEvents: true,
      isLoaded: false,
      error: 'offline',
    });
  });

  it('ignores a profile result after reset or a user change (Story_001)', async () => {
    const firstRequest = deferred<ProfileData>();
    jest.mocked(getProfile).mockReturnValueOnce(firstRequest.promise);
    const firstLoad = useProfileStore.getState().loadProfile('user-1');
    useProfileStore.getState().reset();
    firstRequest.resolve(loadedProfile);
    await firstLoad;
    expect(useProfileStore.getState()).toMatchObject({
      firstName: null,
      loadedUserId: null,
      isLoaded: false,
    });

    const oldUserRequest = deferred<ProfileData>();
    jest.mocked(getProfile).mockReturnValueOnce(oldUserRequest.promise);
    const oldUserLoad = useProfileStore.getState().loadProfile('user-1');
    jest.mocked(getProfile).mockResolvedValueOnce({ ...loadedProfile, firstName: 'Sam' });
    await useProfileStore.getState().loadProfile('user-2');
    oldUserRequest.resolve(loadedProfile);
    await oldUserLoad;
    expect(useProfileStore.getState()).toMatchObject({
      firstName: 'Sam',
      loadedUserId: 'user-2',
      isLoaded: true,
    });
  });

  it('updates persisted names only after the save succeeds (Story_002)', async () => {
    const pendingSave = deferred<void>();
    jest.mocked(saveProfileNames).mockReturnValue(pendingSave.promise);
    useProfileStore.setState({
      firstName: 'Ari',
      lastName: 'Lee',
      loadedUserId: 'user-1',
      isLoaded: true,
    });

    const save = useProfileStore.getState().saveNames('user-1', ' Arianna ', ' Leigh ');
    expect(useProfileStore.getState()).toMatchObject({
      firstName: 'Ari',
      lastName: 'Lee',
      isSavingNames: true,
      nameSaveSuccess: false,
    });

    pendingSave.resolve();
    await save;

    expect(saveProfileNames).toHaveBeenCalledWith('user-1', 'Arianna', 'Leigh');
    expect(useProfileStore.getState()).toMatchObject({
      firstName: 'Arianna',
      lastName: 'Leigh',
      nameSaveSuccess: true,
      nameSaveError: null,
    });
  });

  it('rejects blank names without a service call and retains persisted names on failure (Story_002)', async () => {
    useProfileStore.setState({
      firstName: 'Ari',
      lastName: 'Lee',
      loadedUserId: 'user-1',
      isLoaded: true,
    });
    await useProfileStore.getState().saveNames('user-1', ' \n', 'Lee');
    expect(saveProfileNames).not.toHaveBeenCalled();
    expect(useProfileStore.getState()).toMatchObject({
      nameSaveError: 'First name cannot be empty.',
      firstName: 'Ari',
      lastName: 'Lee',
    });

    await useProfileStore.getState().saveNames('user-1', 'Ari', ' \t ');
    expect(saveProfileNames).not.toHaveBeenCalled();
    expect(useProfileStore.getState().nameSaveError).toBe('Last name cannot be empty.');

    jest.mocked(saveProfileNames).mockRejectedValue(new Error('offline'));
    await useProfileStore.getState().saveNames('user-1', 'Arianna', 'Leigh');
    expect(useProfileStore.getState()).toMatchObject({
      firstName: 'Ari',
      lastName: 'Lee',
      nameSaveSuccess: false,
      nameSaveError: 'offline',
    });
  });

  it('ignores the earlier result when overlapping name saves finish out of order (Story_002)', async () => {
    const firstSave = deferred<void>();
    const secondSave = deferred<void>();
    jest.mocked(saveProfileNames)
      .mockReturnValueOnce(firstSave.promise)
      .mockReturnValueOnce(secondSave.promise);
    useProfileStore.setState({
      firstName: 'Ari',
      lastName: 'Lee',
      loadedUserId: 'user-1',
      isLoaded: true,
    });

    const firstRequest = useProfileStore.getState().saveNames('user-1', 'First', 'Save');
    const secondRequest = useProfileStore.getState().saveNames('user-1', 'Latest', 'Save');

    secondSave.resolve();
    await secondRequest;
    firstSave.resolve();
    await firstRequest;

    expect(useProfileStore.getState()).toMatchObject({
      firstName: 'Latest',
      lastName: 'Save',
      isSavingNames: false,
      nameSaveError: null,
      nameSaveSuccess: true,
    });
  });

  it('ignores a name save that completes after profile reset (Story_002)', async () => {
    const pendingSave = deferred<void>();
    jest.mocked(saveProfileNames).mockReturnValue(pendingSave.promise);

    const save = useProfileStore.getState().saveNames('user-1', 'Arianna', 'Leigh');
    useProfileStore.getState().reset();
    pendingSave.resolve();
    await save;

    expect(useProfileStore.getState()).toMatchObject({
      firstName: null,
      lastName: null,
      loadedUserId: null,
      isSavingNames: false,
      nameSaveError: null,
      nameSaveSuccess: false,
    });
  });

  it('rejects names over 100 characters without calling the service (Story_002)', async () => {
    await useProfileStore.getState().saveNames('user-1', 'A'.repeat(101), 'Lee');

    expect(saveProfileNames).not.toHaveBeenCalled();
    expect(useProfileStore.getState()).toMatchObject({
      isSavingNames: false,
      nameSaveError: 'First name cannot be longer than 100 characters.',
      nameSaveSuccess: false,
    });

    await useProfileStore.getState().saveNames('user-1', 'Ari', 'L'.repeat(101));
    expect(saveProfileNames).not.toHaveBeenCalled();
    expect(useProfileStore.getState().nameSaveError).toBe(
      'Last name cannot be longer than 100 characters.',
    );
  });

  it('keeps the previous preference while saving and updates it only after confirmation (Story_004)', async () => {
    const pendingSave = deferred<void>();
    jest.mocked(saveStudentEventsPreference).mockReturnValue(pendingSave.promise);
    useProfileStore.setState({ showStudentEvents: true });

    const save = useProfileStore.getState().saveStudentEvents('user-1', false);
    expect(useProfileStore.getState()).toMatchObject({
      showStudentEvents: true,
      isSavingStudentEvents: true,
      studentEventsSaveError: null,
      studentEventsSaveSuccess: false,
    });

    pendingSave.resolve();
    await save;

    expect(saveStudentEventsPreference).toHaveBeenCalledWith('user-1', false);
    expect(useProfileStore.getState()).toMatchObject({
      showStudentEvents: false,
      isSavingStudentEvents: false,
      studentEventsSaveError: null,
      studentEventsSaveSuccess: true,
    });
  });

  it('retains the saved preference and exposes retryable feedback after a failure (Story_004)', async () => {
    useProfileStore.setState({ showStudentEvents: true });
    jest.mocked(saveStudentEventsPreference).mockRejectedValue(new Error('offline'));

    await useProfileStore.getState().saveStudentEvents('user-1', false);

    expect(useProfileStore.getState()).toMatchObject({
      showStudentEvents: true,
      isSavingStudentEvents: false,
      studentEventsSaveError: 'offline',
      studentEventsSaveSuccess: false,
    });
  });

  it('updates the stored image only after the profile service confirms success (Story_003)', async () => {
    useProfileStore.setState({ profilePictureUrl: 'https://example.test/old.jpg' });
    const pendingSave = deferred<string | null>();
    jest.mocked(selectAndSaveProfileImage).mockReturnValue(pendingSave.promise);

    const save = useProfileStore.getState().saveProfileImage('user-1', 'camera');
    expect(useProfileStore.getState()).toMatchObject({
      profilePictureUrl: 'https://example.test/old.jpg',
      isSavingProfileImage: true,
      profileImageSuccess: false,
    });

    pendingSave.resolve('https://example.test/new.jpg');
    await save;

    expect(selectAndSaveProfileImage).toHaveBeenCalledWith('user-1', 'camera');
    expect(useProfileStore.getState()).toMatchObject({
      profilePictureUrl: 'https://example.test/new.jpg',
      isSavingProfileImage: false,
      profileImageError: null,
      profileImageSuccess: true,
    });
  });

  it('keeps the previous image and exposes failures for retry (Story_003)', async () => {
    useProfileStore.setState({ profilePictureUrl: 'https://example.test/old.jpg' });
    jest.mocked(selectAndSaveProfileImage).mockRejectedValue(
      new Error('Profile update failed: database offline'),
    );

    await useProfileStore.getState().saveProfileImage('user-1', 'library');

    expect(useProfileStore.getState()).toMatchObject({
      profilePictureUrl: 'https://example.test/old.jpg',
      isSavingProfileImage: false,
      profileImageError: 'Profile update failed: database offline',
      profileImageSuccess: false,
    });
  });

  it('ignores an image save that completes after profile reset (Story_003)', async () => {
    const pendingSave = deferred<string | null>();
    jest.mocked(selectAndSaveProfileImage).mockReturnValue(pendingSave.promise);

    const save = useProfileStore.getState().saveProfileImage('user-1', 'library');
    useProfileStore.getState().reset();
    pendingSave.resolve('https://example.test/old-user.jpg');
    await save;

    expect(useProfileStore.getState()).toMatchObject({
      profilePictureUrl: null,
      isSavingProfileImage: false,
      profileImageError: null,
      profileImageSuccess: false,
    });
  });
});
