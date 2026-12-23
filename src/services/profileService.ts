import * as ImagePicker from 'expo-image-picker';
import { isRecord } from '../utils/guards';
import { supabase } from './supabase';

const MAX_PROFILE_IMAGE_SIZE = 5 * 1024 * 1024;
const MAX_PROFILE_IMAGE_URL_LENGTH = 255;

export interface ProfileData {
  firstName: string | null;
  lastName: string | null;
  profilePictureUrl: string | null;
  showStudentEvents: boolean;
}

export type ProfileImageSource = 'camera' | 'library';

/**
 * Maps an optional profile field to a usable display value.
 * Story_001: treats missing or whitespace-only database strings as unset.
 */
function readNullableString(row: Record<string, unknown>, key: string): string | null {
  const value = row[key];
  return typeof value === 'string' && value.trim() !== '' ? value : null;
}

/**
 * Loads the signed-in user's profile and UI preference.
 * Story_001: reads only the authenticated user's own row and existing preference row.
 */
export async function getProfile(userId: string): Promise<ProfileData> {
  const [profileResult, preferenceResult] = await Promise.all([
    supabase
      .from('users')
      .select('id, first_name, last_name, profile_picture_url')
      .eq('id', userId)
      .maybeSingle(),
    supabase
      .from('user_ui_preferences')
      .select('user_id, show_student_events')
      .eq('user_id', userId)
      .maybeSingle(),
  ]);

  if (profileResult.error !== null) throw new Error(profileResult.error.message);
  if (preferenceResult.error !== null) throw new Error(preferenceResult.error.message);

  if (!isRecord(profileResult.data)) throw new Error('Profile row was not found');
  if (!isRecord(preferenceResult.data)) throw new Error('Profile preference row was not found');
  if (profileResult.data.id !== userId) {
    throw new Error('Profile row did not match the requested user');
  }
  if (preferenceResult.data.user_id !== userId) {
    throw new Error('Profile preference row did not match the requested user');
  }

  const preference = preferenceResult.data.show_student_events;
  if (typeof preference !== 'boolean') throw new Error('Invalid student-event preference');

  return {
    firstName: readNullableString(profileResult.data, 'first_name'),
    lastName: readNullableString(profileResult.data, 'last_name'),
    profilePictureUrl: readNullableString(profileResult.data, 'profile_picture_url'),
    showStudentEvents: preference,
  };
}

/**
 * Updates first_name and last_name for the row identified by userId.
 * Trims both values, rejects blank or over-100-character names, and resolves only after the row is confirmed.
 * Story_002: prevents empty-name saves and limits the update to the signed-in user's row.
 */
export async function saveProfileNames(
  userId: string,
  firstName: string,
  lastName: string,
): Promise<void> {
  const trimmedFirstName = firstName.trim();
  const trimmedLastName = lastName.trim();
  if (trimmedFirstName === '') throw new Error('First name cannot be empty.');
  if (trimmedLastName === '') throw new Error('Last name cannot be empty.');
  if (Array.from(trimmedFirstName).length > 100) {
    throw new Error('First name cannot be longer than 100 characters.');
  }
  if (Array.from(trimmedLastName).length > 100) {
    throw new Error('Last name cannot be longer than 100 characters.');
  }

  const { data, error } = await supabase
    .from('users')
    .update({ first_name: trimmedFirstName, last_name: trimmedLastName })
    .eq('id', userId)
    .select('id')
    .maybeSingle();

  if (error !== null) throw new Error(error.message);
  if (!isRecord(data) || data.id !== userId) {
    throw new Error('Profile update was not confirmed');
  }
}

/**
 * Saves the requested student-event visibility for the user's existing preference row.
 * The returned row confirms persistence; no row is created when the UPDATE matches nothing.
 * Story_004: scopes the write to the authenticated user and reports unconfirmed updates as failures.
 */
export async function saveStudentEventsPreference(
  userId: string,
  showStudentEvents: boolean,
): Promise<void> {
  const { data, error } = await supabase
    .from('user_ui_preferences')
    .update({ show_student_events: showStudentEvents })
    .eq('user_id', userId)
    .select('user_id')
    .maybeSingle();

  if (error !== null) throw new Error(error.message);
  if (!isRecord(data) || data.user_id !== userId) {
    throw new Error('Student-event preference update was not confirmed');
  }
}

/**
 * Selects an image after requesting the source permission, validates it, uploads it,
 * then links its public URL to the authenticated user's profile row.
 * Story_003: reports permission, upload, and profile-update failures separately;
 * a canceled picker returns null without changing the saved profile image.
 */
export async function selectAndSaveProfileImage(
  userId: string,
  source: ProfileImageSource,
): Promise<string | null> {
  const permission = source === 'camera'
    ? await ImagePicker.requestCameraPermissionsAsync()
    : await ImagePicker.requestMediaLibraryPermissionsAsync();
  if (!permission.granted) {
    const sourceName = source === 'camera' ? 'Camera' : 'Photo library';
    throw new Error(
      `${sourceName} permission was denied. Allow ${source === 'camera' ? 'camera' : 'photo library'} access, then try again.`,
    );
  }

  const pickerResult = source === 'camera'
    ? await ImagePicker.launchCameraAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      base64: true,
      quality: 0.7,
    })
    : await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      base64: true,
      quality: 0.7,
    });
  if (pickerResult.canceled) return null;

  const asset = pickerResult.assets[0];
  if (asset === undefined) throw new Error('No image was selected. Please try again.');

  const contentType = getProfileImageContentType(asset);
  if (typeof asset.fileSize === 'number' && asset.fileSize > MAX_PROFILE_IMAGE_SIZE) {
    throw new Error('Profile images must be 5 MB or smaller.');
  }
  if (asset.base64 === null || asset.base64 === undefined) {
    throw new Error('Could not read the selected image. Please try again.');
  }

  const body = decodeBase64Image(asset.base64);
  if (body.byteLength > MAX_PROFILE_IMAGE_SIZE) {
    throw new Error('Profile images must be 5 MB or smaller.');
  }

  const extension = contentType === 'image/jpeg' ? 'jpg' : contentType.slice('image/'.length);
  const filename = `profile-${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}.${extension}`;
  const path = `${userId}/${filename}`;

  let uploadError: { message: string } | null;
  try {
    const result = await supabase.storage
      .from('profile_images')
      .upload(path, body, { contentType, upsert: false });
    uploadError = result.error;
  } catch (error) {
    throw new Error(
      `Image upload failed: ${error instanceof Error ? error.message : 'Please try again.'}`,
    );
  }
  if (uploadError !== null) {
    throw new Error(`Image upload failed: ${uploadError.message}`);
  }

  let publicUrlData: { publicUrl: string };
  try {
    ({ data: publicUrlData } = supabase.storage.from('profile_images').getPublicUrl(path));
  } catch (error) {
    throw new Error(
      `Image upload failed: ${error instanceof Error ? error.message : 'Please try again.'}`,
    );
  }
  const publicUrl = publicUrlData.publicUrl;
  if (typeof publicUrl !== 'string' || publicUrl.trim() === '') {
    throw new Error('Image upload failed: Supabase did not return a public image URL.');
  }
  if (publicUrl.length > MAX_PROFILE_IMAGE_URL_LENGTH) {
    throw new Error('Profile update failed: the public image URL exceeds the 255-character limit.');
  }

  let data: unknown;
  let error: { message: string } | null;
  try {
    const result = await supabase
      .from('users')
      .update({ profile_picture_url: publicUrl })
      .eq('id', userId)
      .select('id')
      .maybeSingle();
    data = result.data;
    error = result.error;
  } catch (updateError) {
    throw new Error(
      `Profile update failed: ${
        updateError instanceof Error ? updateError.message : 'Please try again.'
      }`,
    );
  }
  if (error !== null) throw new Error(`Profile update failed: ${error.message}`);
  if (!isRecord(data) || data.id !== userId) {
    throw new Error('Profile update failed: the profile row update was not confirmed.');
  }

  return publicUrl;
}

/**
 * Determines the supported image MIME type, using the filename when Android omits it.
 * Story_003: rejects unknown and unsupported formats before any Storage request.
 */
function getProfileImageContentType(asset: ImagePicker.ImagePickerAsset): string {
  const mimeType = asset.mimeType?.trim().toLowerCase();
  if (mimeType !== undefined && mimeType !== '') {
    if (mimeType === 'image/jpeg' || mimeType === 'image/png' || mimeType === 'image/webp') {
      return mimeType;
    }
    throw new Error('Only JPEG, PNG, and WebP profile images are supported.');
  }

  const filename = asset.fileName ?? asset.uri;
  const extension = filename.split(/[?#]/, 1)[0].split('.').pop()?.toLowerCase();
  if (extension === 'jpg' || extension === 'jpeg') return 'image/jpeg';
  if (extension === 'png') return 'image/png';
  if (extension === 'webp') return 'image/webp';
  throw new Error('Only JPEG, PNG, and WebP profile images are supported.');
}

/**
 * Decodes the picker-provided base64 payload without adding a binary conversion dependency.
 * Story_003: produces the ArrayBuffer required by Supabase Storage.
 */
function decodeBase64Image(base64: string): ArrayBuffer {
  let binary: string;
  try {
    binary = atob(base64);
  } catch {
    throw new Error('Could not read the selected image. Please try again.');
  }

  const buffer = new ArrayBuffer(binary.length);
  const bytes = new Uint8Array(buffer);
  for (let index = 0; index < binary.length; index += 1) {
    bytes[index] = binary.charCodeAt(index);
  }
  return buffer;
}
