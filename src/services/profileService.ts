import { isRecord } from '../utils/guards';
import { supabase } from './supabase';

export interface ProfileData {
  firstName: string | null;
  lastName: string | null;
  profilePictureUrl: string | null;
  showStudentEvents: boolean;
}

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
      .select('show_student_events')
      .eq('user_id', userId)
      .maybeSingle(),
  ]);

  if (profileResult.error !== null) throw new Error(profileResult.error.message);
  if (preferenceResult.error !== null) throw new Error(preferenceResult.error.message);

  if (!isRecord(profileResult.data)) throw new Error('Profile row was not found');
  if (!isRecord(preferenceResult.data)) throw new Error('Profile preference row was not found');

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
 * Rejects blank names and propagates Supabase errors; resolves only when the returned row confirms that ID.
 * Story_002: prevents empty-name saves and limits the update to the signed-in user's row.
 */
export async function saveProfileNames(
  userId: string,
  firstName: string,
  lastName: string,
): Promise<void> {
  if (firstName.trim() === '') throw new Error('First name cannot be empty.');
  if (lastName.trim() === '') throw new Error('Last name cannot be empty.');

  const { data, error } = await supabase
    .from('users')
    .update({ first_name: firstName, last_name: lastName })
    .eq('id', userId)
    .select('id')
    .maybeSingle();

  if (error !== null) throw new Error(error.message);
  if (!isRecord(data) || data.id !== userId) {
    throw new Error('Profile update was not confirmed');
  }
}
