import { create } from 'zustand';
import { getProfile, saveProfileNames } from '../services/profileService';

interface ProfileState {
  firstName: string | null;
  lastName: string | null;
  profilePictureUrl: string | null;
  showStudentEvents: boolean;
  loadedUserId: string | null;
  isLoading: boolean;
  isLoaded: boolean;
  error: string | null;
  isSavingNames: boolean;
  nameSaveError: string | null;
  nameSaveSuccess: boolean;
  loadProfile: (userId: string, force?: boolean) => Promise<void>;
  saveNames: (userId: string, firstName: string, lastName: string) => Promise<void>;
  reset: () => void;
}

let loadRequestSequence = 0;
let loadingUserId: string | null = null;

/**
 * Converts service failures into readable store feedback.
 * Story_001 and Story_002: supplies a clear fallback when an operation has no Error message.
 */
function toMessage(error: unknown, fallback: string): string {
  return error instanceof Error ? error.message : fallback;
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
  isSavingNames: false,
  nameSaveError: null,
  nameSaveSuccess: false,
  /**
   * Loads profile data once per user, skipping duplicate or concurrent requests unless forced.
   * Story_001: force supports retrying a failed profile read from the UI.
   */
  loadProfile: async (userId, force = false) => {
    const state = useProfileStore.getState();
    if (!force && state.loadedUserId === userId && state.isLoaded) return;
    if (state.isLoading && loadingUserId === userId) return;

    const requestSequence = ++loadRequestSequence;
    loadingUserId = userId;
    if (state.loadedUserId !== userId) {
      set({
        firstName: null,
        lastName: null,
        profilePictureUrl: null,
        showStudentEvents: true,
        loadedUserId: null,
        isLoaded: false,
      });
    }
    set({ isLoading: true, error: null });
    try {
      const profile = await getProfile(userId);
      if (requestSequence !== loadRequestSequence) return;
      loadingUserId = null;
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
      if (requestSequence !== loadRequestSequence) return;
      loadingUserId = null;
      set({
        isLoading: false,
        isLoaded: false,
        error: toMessage(error, 'Could not load profile'),
      });
    }
  },
  /**
   * Validates and persists edited names, changing stored profile data only after service confirmation.
   * On validation or service failure, retains the last persisted names and stores an error for retry.
   * Story_002: supports own-profile name editing without presenting unsaved values as persisted.
   */
  saveNames: async (userId, firstName, lastName) => {
    if (firstName.trim() === '') {
      set({
        isSavingNames: false,
        nameSaveError: 'First name cannot be empty.',
        nameSaveSuccess: false,
      });
      return;
    }
    if (lastName.trim() === '') {
      set({
        isSavingNames: false,
        nameSaveError: 'Last name cannot be empty.',
        nameSaveSuccess: false,
      });
      return;
    }

    set({ isSavingNames: true, nameSaveError: null, nameSaveSuccess: false });
    try {
      await saveProfileNames(userId, firstName, lastName);
      set({
        firstName,
        lastName,
        isSavingNames: false,
        nameSaveError: null,
        nameSaveSuccess: true,
      });
    } catch (error) {
      set({
        isSavingNames: false,
        nameSaveError: toMessage(error, 'Could not save profile names'),
        nameSaveSuccess: false,
      });
    }
  },
  /**
   * Clears profile and preference data when the authenticated session ends.
   * Story_001: prevents one user's profile data from remaining in the store after logout.
   * Also invalidates any profile request that is still in flight.
   * Story_001: prevents a stale response from restoring data after logout.
   */
  reset: () => {
    loadRequestSequence += 1;
    loadingUserId = null;
    set({
      firstName: null,
      lastName: null,
      profilePictureUrl: null,
      showStudentEvents: true,
      loadedUserId: null,
      isLoading: false,
      isLoaded: false,
      error: null,
      isSavingNames: false,
      nameSaveError: null,
      nameSaveSuccess: false,
    });
  },
}));
