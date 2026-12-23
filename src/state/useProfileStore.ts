import { create } from 'zustand';
import {
  getProfile,
  saveProfileNames,
  saveStudentEventsPreference,
  selectAndSaveProfileImage,
} from '../services/profileService';
import type { ProfileImageSource } from '../services/profileService';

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
  isSavingStudentEvents: boolean;
  studentEventsSaveError: string | null;
  studentEventsSaveSuccess: boolean;
  isSavingProfileImage: boolean;
  profileImageError: string | null;
  profileImageSuccess: boolean;
  loadProfile: (userId: string, force?: boolean) => Promise<void>;
  saveNames: (userId: string, firstName: string, lastName: string) => Promise<void>;
  saveStudentEvents: (userId: string, showStudentEvents: boolean) => Promise<void>;
  saveProfileImage: (userId: string, source: ProfileImageSource) => Promise<void>;
  reset: () => void;
}

let loadRequestSequence = 0;
let loadingUserId: string | null = null;
let nameSaveRequestSequence = 0;
let studentEventsSaveRequestSequence = 0;
let profileImageSaveRequestSequence = 0;

/**
 * Converts service failures into readable store feedback.
 * Story_001-004: supplies a clear fallback when an operation has no Error message.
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
  isSavingStudentEvents: false,
  studentEventsSaveError: null,
  studentEventsSaveSuccess: false,
  isSavingProfileImage: false,
  profileImageError: null,
  profileImageSuccess: false,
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
    const trimmedFirstName = firstName.trim();
    const trimmedLastName = lastName.trim();
    if (trimmedFirstName === '') {
      set({
        isSavingNames: false,
        nameSaveError: 'First name cannot be empty.',
        nameSaveSuccess: false,
      });
      return;
    }
    if (trimmedLastName === '') {
      set({
        isSavingNames: false,
        nameSaveError: 'Last name cannot be empty.',
        nameSaveSuccess: false,
      });
      return;
    }
    if (Array.from(trimmedFirstName).length > 100) {
      set({
        isSavingNames: false,
        nameSaveError: 'First name cannot be longer than 100 characters.',
        nameSaveSuccess: false,
      });
      return;
    }
    if (Array.from(trimmedLastName).length > 100) {
      set({
        isSavingNames: false,
        nameSaveError: 'Last name cannot be longer than 100 characters.',
        nameSaveSuccess: false,
      });
      return;
    }

    const requestSequence = ++nameSaveRequestSequence;
    set({ isSavingNames: true, nameSaveError: null, nameSaveSuccess: false });
    try {
      await saveProfileNames(userId, trimmedFirstName, trimmedLastName);
      if (requestSequence !== nameSaveRequestSequence) return;
      set({
        firstName: trimmedFirstName,
        lastName: trimmedLastName,
        isSavingNames: false,
        nameSaveError: null,
        nameSaveSuccess: true,
      });
    } catch (error) {
      if (requestSequence !== nameSaveRequestSequence) return;
      set({
        isSavingNames: false,
        nameSaveError: toMessage(error, 'Could not save profile names'),
        nameSaveSuccess: false,
      });
    }
  },
  /**
   * Saves the requested preference and changes the visible value only after row confirmation.
   * Story_004: retains the previous value while pending or after a failure, allowing a retry.
   */
  saveStudentEvents: async (userId, showStudentEvents) => {
    if (useProfileStore.getState().isSavingStudentEvents) return;

    const requestSequence = ++studentEventsSaveRequestSequence;
    set({
      isSavingStudentEvents: true,
      studentEventsSaveError: null,
      studentEventsSaveSuccess: false,
    });
    try {
      await saveStudentEventsPreference(userId, showStudentEvents);
      if (requestSequence !== studentEventsSaveRequestSequence) return;
      set({
        showStudentEvents,
        isSavingStudentEvents: false,
        studentEventsSaveError: null,
        studentEventsSaveSuccess: true,
      });
    } catch (error) {
      if (requestSequence !== studentEventsSaveRequestSequence) return;
      set({
        isSavingStudentEvents: false,
        studentEventsSaveError: toMessage(error, 'Could not save student-event preference'),
        studentEventsSaveSuccess: false,
      });
    }
  },
  /**
   * Saves a selected profile image and changes the stored URL only after row confirmation.
   * Story_003: exposes distinct failures, keeps failed images unsaved, and ignores results after reset.
   */
  saveProfileImage: async (userId, source) => {
    const requestSequence = ++profileImageSaveRequestSequence;
    set({
      isSavingProfileImage: true,
      profileImageError: null,
      profileImageSuccess: false,
    });
    try {
      const profilePictureUrl = await selectAndSaveProfileImage(userId, source);
      if (requestSequence !== profileImageSaveRequestSequence) return;
      set({
        ...(profilePictureUrl === null ? {} : { profilePictureUrl }),
        isSavingProfileImage: false,
        profileImageError: null,
        profileImageSuccess: profilePictureUrl !== null,
      });
    } catch (error) {
      if (requestSequence !== profileImageSaveRequestSequence) return;
      set({
        isSavingProfileImage: false,
        profileImageError: toMessage(error, 'Could not save profile image'),
        profileImageSuccess: false,
      });
    }
  },
  /**
   * Clears profile and preference data when the authenticated session ends.
   * Story_001: prevents one user's profile data from remaining in the store after logout.
   * Invalidates profile, name, preference, and image operations still in flight so stale responses
   * cannot restore data. Story_001-004: protect profile state after logout.
   */
  reset: () => {
    loadRequestSequence += 1;
    nameSaveRequestSequence += 1;
    studentEventsSaveRequestSequence += 1;
    profileImageSaveRequestSequence += 1;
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
      isSavingStudentEvents: false,
      studentEventsSaveError: null,
      studentEventsSaveSuccess: false,
      isSavingProfileImage: false,
      profileImageError: null,
      profileImageSuccess: false,
    });
  },
}));
