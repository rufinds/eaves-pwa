import { isRecord } from '../utils/guards';
import { supabase } from './supabase';

export interface ProfileData {
  firstName: string | null;
  lastName: string | null;
  profilePictureUrl: string | null;
  showStudentEvents: boolean;
}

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
