import * as ImagePicker from 'expo-image-picker';
import { supabase } from '@/services/supabase';
import {
  getProfile,
  saveProfileNames,
  saveStudentEventsPreference,
  selectAndSaveProfileImage,
} from '@/services/profileService';

jest.mock('expo-image-picker', () => ({
  MediaTypeOptions: { Images: 'Images' },
  requestCameraPermissionsAsync: jest.fn(),
  requestMediaLibraryPermissionsAsync: jest.fn(),
  launchCameraAsync: jest.fn(),
  launchImageLibraryAsync: jest.fn(),
}));
jest.mock('@/services/supabase', () => ({
  supabase: { from: jest.fn(), storage: { from: jest.fn() } },
}));

interface QueryResult {
  data: unknown;
  error: { message: string } | null;
}

function createQuery(result: QueryResult) {
  const query = {
    select: jest.fn(),
    update: jest.fn(),
    eq: jest.fn(),
    maybeSingle: jest.fn().mockResolvedValue(result),
  };
  query.select.mockReturnValue(query);
  query.update.mockReturnValue(query);
  query.eq.mockReturnValue(query);
  return query;
}

const mockFrom = (supabase as unknown as { from: jest.Mock }).from;
const mockStorageFrom = (supabase as unknown as { storage: { from: jest.Mock } }).storage.from;
const mockImagePicker = ImagePicker as unknown as {
  requestCameraPermissionsAsync: jest.Mock;
  requestMediaLibraryPermissionsAsync: jest.Mock;
  launchCameraAsync: jest.Mock;
  launchImageLibraryAsync: jest.Mock;
};
const mockStorageUpload = jest.fn();
const mockGetPublicUrl = jest.fn();

function createImageAsset(overrides: Record<string, unknown> = {}) {
  return {
    assetId: 'asset-1',
    base64: 'AQID',
    duration: null,
    exif: null,
    fileName: 'portrait.webp',
    fileSize: 3,
    height: 1,
    mimeType: null,
    type: 'image',
    uri: 'file:///portrait.webp',
    width: 1,
    ...overrides,
  };
}

function selectLibraryImage(asset = createImageAsset()) {
  mockImagePicker.requestMediaLibraryPermissionsAsync.mockResolvedValue({ granted: true });
  mockImagePicker.launchImageLibraryAsync.mockResolvedValue({
    canceled: false,
    assets: [asset],
  });
  mockStorageFrom.mockReturnValue({
    upload: mockStorageUpload,
    getPublicUrl: mockGetPublicUrl,
  });
}

function selectCameraImage(asset = createImageAsset()) {
  mockImagePicker.requestCameraPermissionsAsync.mockResolvedValue({ granted: true });
  mockImagePicker.launchCameraAsync.mockResolvedValue({
    canceled: false,
    assets: [asset],
  });
  mockStorageFrom.mockReturnValue({
    upload: mockStorageUpload,
    getPublicUrl: mockGetPublicUrl,
  });
}

describe('profileService', () => {
  beforeEach(() => {
    mockFrom.mockReset();
    mockStorageFrom.mockReset();
    mockStorageUpload.mockReset().mockResolvedValue({ data: { path: 'user-1/image.webp' }, error: null });
    mockGetPublicUrl.mockReset().mockReturnValue({
      data: { publicUrl: 'https://example.test/profile.webp' },
    });
    mockImagePicker.requestCameraPermissionsAsync.mockReset();
    mockImagePicker.requestMediaLibraryPermissionsAsync.mockReset();
    mockImagePicker.launchCameraAsync.mockReset();
    mockImagePicker.launchImageLibraryAsync.mockReset();
  });

  it('loads the signed-in user profile and preference (Story_001)', async () => {
    const profileQuery = createQuery({
      data: {
        id: 'user-1',
        first_name: 'Ari',
        last_name: 'Lee',
        profile_picture_url: 'https://example.test/profile.jpg',
      },
      error: null,
    });
    const preferenceQuery = createQuery({
      data: { user_id: 'user-1', show_student_events: false },
      error: null,
    });
    mockFrom.mockImplementation((table: string) => (
      table === 'users' ? profileQuery : preferenceQuery
    ));

    await expect(getProfile('user-1')).resolves.toEqual({
      firstName: 'Ari',
      lastName: 'Lee',
      profilePictureUrl: 'https://example.test/profile.jpg',
      showStudentEvents: false,
    });
    expect(profileQuery.eq).toHaveBeenCalledWith('id', 'user-1');
    expect(profileQuery.select).toHaveBeenCalledWith('id, first_name, last_name, profile_picture_url');
    expect(preferenceQuery.eq).toHaveBeenCalledWith('user_id', 'user-1');
    expect(preferenceQuery.select).toHaveBeenCalledWith('user_id, show_student_events');
  });

  it('rejects a failed profile read (Story_001)', async () => {
    const profileQuery = createQuery({ data: null, error: { message: 'read failed' } });
    const preferenceQuery = createQuery({
      data: { user_id: 'user-1', show_student_events: true },
      error: null,
    });
    mockFrom.mockImplementation((table: string) => (
      table === 'users' ? profileQuery : preferenceQuery
    ));

    await expect(getProfile('user-1')).rejects.toThrow('read failed');
  });

  it('rejects an invalid loaded preference (Story_001)', async () => {
    const profileQuery = createQuery({ data: { id: 'user-1' }, error: null });
    const preferenceQuery = createQuery({
      data: { user_id: 'user-1', show_student_events: 'false' },
      error: null,
    });
    mockFrom.mockImplementation((table: string) => (
      table === 'users' ? profileQuery : preferenceQuery
    ));

    await expect(getProfile('user-1')).rejects.toThrow('Invalid student-event preference');
  });

  it('rejects profile and preference rows that do not match the requested user (Story_001)', async () => {
    const mismatchedProfileQuery = createQuery({
      data: { id: 'user-2', first_name: 'Sam' },
      error: null,
    });
    const matchingPreferenceQuery = createQuery({
      data: { user_id: 'user-1', show_student_events: true },
      error: null,
    });
    mockFrom.mockImplementation((table: string) => (
      table === 'users' ? mismatchedProfileQuery : matchingPreferenceQuery
    ));

    await expect(getProfile('user-1')).rejects.toThrow(
      'Profile row did not match the requested user',
    );

    const matchingProfileQuery = createQuery({ data: { id: 'user-1' }, error: null });
    const mismatchedPreferenceQuery = createQuery({
      data: { user_id: 'user-2', show_student_events: true },
      error: null,
    });
    mockFrom.mockImplementation((table: string) => (
      table === 'users' ? matchingProfileQuery : mismatchedPreferenceQuery
    ));

    await expect(getProfile('user-1')).rejects.toThrow(
      'Profile preference row did not match the requested user',
    );
  });

  it('updates both names for the authenticated user and waits for row confirmation (Story_002)', async () => {
    const updateQuery = createQuery({ data: { id: 'user-1' }, error: null });
    mockFrom.mockReturnValue(updateQuery);

    await expect(saveProfileNames('user-1', ' Ari ', ' Lee ')).resolves.toBeUndefined();
    expect(mockFrom).toHaveBeenCalledWith('users');
    expect(updateQuery.update).toHaveBeenCalledWith({ first_name: 'Ari', last_name: 'Lee' });
    expect(updateQuery.eq).toHaveBeenCalledWith('id', 'user-1');
    expect(updateQuery.select).toHaveBeenCalledWith('id');
  });

  it.each([
    ['', 'Lee', 'First name cannot be empty.'],
    ['Ari', ' \t ', 'Last name cannot be empty.'],
  ] as const)('rejects an empty name before updating (Story_002)', async (firstName, lastName, message) => {
    await expect(saveProfileNames('user-1', firstName, lastName)).rejects.toThrow(message);
    expect(mockFrom).not.toHaveBeenCalled();
  });

  it.each([
    ['A'.repeat(101), 'Lee', 'First name cannot be longer than 100 characters.'],
    ['Ari', 'L'.repeat(101), 'Last name cannot be longer than 100 characters.'],
  ])('rejects a name longer than the database column limit (Story_002)', async (
    firstName,
    lastName,
    message,
  ) => {
    await expect(saveProfileNames('user-1', firstName, lastName)).rejects.toThrow(message);
    expect(mockFrom).not.toHaveBeenCalled();
  });

  it('rejects failed or unconfirmed updates (Story_002)', async () => {
    mockFrom.mockReturnValueOnce(createQuery({ data: null, error: { message: 'write failed' } }));
    await expect(saveProfileNames('user-1', 'Ari', 'Lee')).rejects.toThrow('write failed');

    mockFrom.mockReturnValueOnce(createQuery({ data: null, error: null }));
    await expect(saveProfileNames('user-1', 'Ari', 'Lee')).rejects.toThrow(
      'Profile update was not confirmed',
    );
  });

  it('updates and confirms only the authenticated user preference row (Story_004)', async () => {
    const updateQuery = createQuery({ data: { user_id: 'user-1' }, error: null });
    mockFrom.mockReturnValue(updateQuery);

    await expect(saveStudentEventsPreference('user-1', false)).resolves.toBeUndefined();

    expect(mockFrom).toHaveBeenCalledWith('user_ui_preferences');
    expect(updateQuery.update).toHaveBeenCalledWith({ show_student_events: false });
    expect(updateQuery.eq).toHaveBeenCalledWith('user_id', 'user-1');
    expect(updateQuery.select).toHaveBeenCalledWith('user_id');
  });

  it('rejects failed or unconfirmed preference updates without inserting (Story_004)', async () => {
    const failedQuery = createQuery({ data: null, error: { message: 'write failed' } });
    mockFrom.mockReturnValueOnce(failedQuery);
    await expect(saveStudentEventsPreference('user-1', false)).rejects.toThrow('write failed');

    const unconfirmedQuery = createQuery({ data: null, error: null });
    mockFrom.mockReturnValueOnce(unconfirmedQuery);
    await expect(saveStudentEventsPreference('user-1', false)).rejects.toThrow(
      'Student-event preference update was not confirmed',
    );
    expect(unconfirmedQuery.update).toHaveBeenCalledTimes(1);
    expect(mockFrom).toHaveBeenCalledTimes(2);
  });

  it('uploads a supported image with explicit options and updates the own profile row (Story_003)', async () => {
    selectLibraryImage();
    const updateQuery = createQuery({ data: { id: 'user-1' }, error: null });
    mockFrom.mockReturnValue(updateQuery);

    await expect(selectAndSaveProfileImage('user-1', 'library')).resolves.toBe(
      'https://example.test/profile.webp',
    );

    expect(mockImagePicker.requestMediaLibraryPermissionsAsync).toHaveBeenCalledTimes(1);
    expect(mockImagePicker.launchImageLibraryAsync).toHaveBeenCalledWith({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      base64: true,
      quality: 0.7,
    });
    expect(mockStorageFrom).toHaveBeenCalledWith('profile_images');
    expect(mockStorageUpload).toHaveBeenCalledWith(
      expect.stringMatching(/^user-1\/profile-.+\.webp$/),
      expect.any(ArrayBuffer),
      { contentType: 'image/webp', upsert: false },
    );
    expect(mockStorageUpload.mock.calls[0][1].byteLength).toBe(3);
    expect(updateQuery.update).toHaveBeenCalledWith({
      profile_picture_url: 'https://example.test/profile.webp',
    });
    expect(updateQuery.eq).toHaveBeenCalledWith('id', 'user-1');
  });

  it('requests camera permission before opening the camera (Story_003)', async () => {
    selectCameraImage(createImageAsset({
      fileName: 'portrait.jpg',
      mimeType: 'image/jpeg',
    }));
    mockFrom.mockReturnValue(createQuery({ data: { id: 'user-1' }, error: null }));

    await expect(selectAndSaveProfileImage('user-1', 'camera')).resolves.toBe(
      'https://example.test/profile.webp',
    );

    expect(mockImagePicker.requestCameraPermissionsAsync).toHaveBeenCalledTimes(1);
    expect(mockImagePicker.launchCameraAsync).toHaveBeenCalledWith({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      base64: true,
      quality: 0.7,
    });
    expect(mockStorageUpload).toHaveBeenCalledWith(
      expect.stringMatching(/^user-1\/profile-.+\.jpg$/),
      expect.any(ArrayBuffer),
      { contentType: 'image/jpeg', upsert: false },
    );
  });

  it('rejects an unsupported MIME type before uploading (Story_003)', async () => {
    selectLibraryImage(createImageAsset({ mimeType: 'image/gif', fileName: 'portrait.gif' }));

    await expect(selectAndSaveProfileImage('user-1', 'library')).rejects.toThrow(
      'Only JPEG, PNG, and WebP profile images are supported.',
    );
    expect(mockStorageUpload).not.toHaveBeenCalled();
  });

  it('rejects an image over 5 MB before uploading (Story_003)', async () => {
    selectLibraryImage(createImageAsset({
      mimeType: 'image/jpeg',
      fileName: 'portrait.jpg',
      fileSize: 5 * 1024 * 1024 + 1,
    }));

    await expect(selectAndSaveProfileImage('user-1', 'library')).rejects.toThrow(
      'Profile images must be 5 MB or smaller.',
    );
    expect(mockStorageUpload).not.toHaveBeenCalled();
  });

  it('reports denied photo permission without opening the picker (Story_003)', async () => {
    mockImagePicker.requestMediaLibraryPermissionsAsync.mockResolvedValue({ granted: false });

    await expect(selectAndSaveProfileImage('user-1', 'library')).rejects.toThrow(
      'Photo library permission was denied. Allow photo library access, then try again.',
    );
    expect(mockImagePicker.launchImageLibraryAsync).not.toHaveBeenCalled();
    expect(mockStorageUpload).not.toHaveBeenCalled();
  });

  it('distinguishes a Storage upload failure (Story_003)', async () => {
    selectLibraryImage();
    mockStorageUpload.mockResolvedValue({ data: null, error: { message: 'storage offline' } });

    await expect(selectAndSaveProfileImage('user-1', 'library')).rejects.toThrow(
      'Image upload failed: storage offline',
    );
    expect(mockFrom).not.toHaveBeenCalled();
  });

  it('distinguishes a profile-row update failure after upload (Story_003)', async () => {
    selectLibraryImage();
    mockFrom.mockReturnValue(createQuery({ data: null, error: { message: 'database offline' } }));

    await expect(selectAndSaveProfileImage('user-1', 'library')).rejects.toThrow(
      'Profile update failed: database offline',
    );
    expect(mockStorageUpload).toHaveBeenCalledTimes(1);
    expect(mockFrom).toHaveBeenCalledWith('users');
  });

  it('rejects a public URL that exceeds the database column limit (Story_003)', async () => {
    selectLibraryImage();
    mockGetPublicUrl.mockReturnValue({
      data: { publicUrl: `https://example.test/${'p'.repeat(240)}` },
    });

    await expect(selectAndSaveProfileImage('user-1', 'library')).rejects.toThrow(
      'Profile update failed: the public image URL exceeds the 255-character limit.',
    );
    expect(mockFrom).not.toHaveBeenCalled();
  });
});
