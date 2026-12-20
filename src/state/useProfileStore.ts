import { create } from 'zustand';
import { getProfile } from '../services/profileService';

interface ProfileState {
  firstName: string | null;
  lastName: string | null;
  profilePictureUrl: string | null;
  showStudentEvents: boolean;
  loadedUserId: string | null;
  isLoading: boolean;
  isLoaded: boolean;
  error: string | null;
  loadProfile: (userId: string, force?: boolean) => Promise<void>;
  reset: () => void;
}

function toMessage(error: unknown): string {
  return error instanceof Error ? error.message : 'Could not load profile';
}

/**
 * Stores the authenticated user's profile and preference data.
 * Story_001: defaults show_student_events to true until a successful load confirms its value.
 */
export const useProfileStore = create<ProfileState>((set) => ({
  firstName: null,
  lastName: null,
  profilePictureUrl: null,
  showStudentEvents: true,
  loadedUserId: null,
  isLoading: false,
  isLoaded: false,
  error: null,
  /**
   * Loads profile data once per user, skipping duplicate or concurrent requests unless forced.
   * Story_001: force supports retrying a failed profile read from the UI.
   */
  loadProfile: async (userId, force = false) => {
    const state = useProfileStore.getState();
    if (state.isLoading || (!force && state.loadedUserId === userId && state.isLoaded)) return;

    set({ isLoading: true, error: null });
    try {
      const profile = await getProfile(userId);
      set({
        firstName: profile.firstName,
        lastName: profile.lastName,
        profilePictureUrl: profile.profilePictureUrl,
        showStudentEvents: profile.showStudentEvents,
        loadedUserId: userId,
        isLoading: false,
        isLoaded: true,
        error: null,
      });
    } catch (error) {
      set({ isLoading: false, isLoaded: false, error: toMessage(error) });
    }
  },
  /**
   * Clears profile and preference data when the authenticated session ends.
   * Story_001: prevents one user's profile data from remaining in the store after logout.
   */
  reset: () =>
    set({
      firstName: null,
      lastName: null,
      profilePictureUrl: null,
      showStudentEvents: true,
      loadedUserId: null,
      isLoading: false,
      isLoaded: false,
      error: null,
    }),
}));
