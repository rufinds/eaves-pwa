# Development Summary

## Story_001

Implemented the authenticated profile settings route, profile/profile-preference loading service, Zustand profile store, retryable loading/error UI, and app-start/login profile load sequencing.

### Acceptance criteria

- Added `/settings` to the authenticated Expo Router stack and a settings entry from the home header.
- Added a profile service that reads `users.first_name`, `users.last_name`, `users.profile_picture_url`, and `user_ui_preferences.show_student_events` for the signed-in user ID.
- The profile service also selects and verifies the returned `users.id` and preference `user_id`, and rejects mismatched rows with a clear error.
- Added a profile/preferences store with `show_student_events` defaulting to true until a successful load.
- Added loading and retryable error states without placeholder success data.
- Home item and feed loading now waits until the profile store is successfully loaded.
- Login and auth-session initialization trigger profile store loading.
- The store tracks the successfully loaded user ID, skips duplicate requests for that user, and supports retrying a failed profile read.
- Home and Settings show the loading screen only before the initial profile load succeeds, preserving already-loaded content during a forced reload.
- Removed the duplicate raw profile image URL row; the avatar displays the image.
- Added Story_001 JSDoc to the profile load and reset methods.

### Files

- `src/services/profileService.ts`
- `src/state/useProfileStore.ts`
- `src/state/useAuthStore.ts`
- `src/state/index.ts`
- `src/services/index.ts`
- `src/components/home/HomeHeader.tsx`
- `app/(app)/index.tsx`
- `app/(app)/settings.tsx`
- `app/(app)/_layout.tsx`
- `.adf/work-items/profile-settings/story-execution-tracker.md`

## Story_002

Implemented editable first- and last-name fields and a save action scoped to the signed-in user's `users` row. Empty or whitespace-only names are rejected in both the store and service, persisted store values change only after Supabase returns the updated row, and save failures remain visible while the entered form values are retained. The Settings screen no longer repeats the Profile heading already shown by the navigation header.

Added a request sequence guard so profile reads that finish after a store reset or a different user's load are ignored.

### Acceptance criteria and tests

- Valid name updates are issued as one user-row UPDATE with `.eq('id', userId)` and only report success after Supabase returns that user's row.
- Blank first or last names are rejected before any database update.
- Names are trimmed before validation and persistence; first and last names longer than the database column limit of 100 characters are rejected in both the store and service.
- Failed or unconfirmed updates do not alter the persisted profile names or show success.
- Jest/jest-expo is configured with the `@/` TypeScript alias mapped to `src/`.
- Supabase is mocked in service tests; the tests do not access the network.
- Service and store tests cover Story_001 loading success, invalid preference/read failures, reset/user-switch stale results, and Story_002 save success, validation, length limits, trimming, and failures.
- Name saves now use a request sequence guard so older overlapping saves and saves completing after reset cannot update local state; tests cover both cases and preserve persisted names after failures.

### Files

- `src/services/profileService.ts`
- `src/services/profileService.test.ts`
- `src/state/useProfileStore.ts`
- `src/state/useProfileStore.test.ts`
- `app/(app)/settings.tsx`
- `jest.config.js`
- `package.json`
- `.adf/work-items/profile-settings/story-execution-tracker.md`

## Story_003

Implemented camera and photo-library profile image selection with permission requests, supported-format and 5 MB validation, Storage upload, and own-row URL persistence. Permission denial is shown as retryable inline screen feedback. The store displays the new image and success state only after the profile-row update is confirmed, and distinguishes upload failures from profile-update failures.

### Acceptance criteria and tests

- Added the `expo-image-picker` app plugin with explicit camera and photo-library permission copy; no dependency was added.
- Each selection requests its corresponding permission before opening the picker. Android assets without a MIME type use their file extension; unknown and unsupported formats are rejected.
- Both camera and library picker requests use image quality 0.7.
- JPEG, PNG, and WebP files up to 5 MB are converted from base64 with global `atob` and uploaded to `profile_images/<userId>/<unique filename>` using `contentType` and `upsert: false`.
- A public URL longer than the `users.profile_picture_url` 255-character limit is not persisted.
- Image service tests mock the picker and Supabase Storage; tests cover library and camera selection, Android filename MIME fallback, wrong MIME type, oversized file, denied permission, upload failure, profile-row update failure, and the URL length limit. Store tests cover pending/success/error state, retaining the previous image on failure, and ignoring a result after reset.
- Tests could not be run as requested; run the commands listed in Verification.

### Files

- `app.json`
- `app/(app)/settings.tsx`
- `src/services/profileService.ts`
- `src/services/profileService.test.ts`
- `src/state/useProfileStore.ts`
- `src/state/useProfileStore.test.ts`
- `.adf/work-items/profile-settings/story-execution-tracker.md`

## Story_004

Implemented a controlled settings switch for `show_student_events`. The profile store retains the persisted value while an own-row preference UPDATE is pending, changes it only after Supabase returns the matching `user_id`, and shows success confirmation or retry feedback after completion. The update uses `.eq('user_id', userId)` and `.select('user_id')`; no insert path was added.

### Acceptance criteria and tests

- The settings switch is disabled while saving and continues to display the stored value until the update succeeds.
- Successful confirmation updates the switch and displays a saved message.
- Failed or unconfirmed updates retain the previous value and expose a Retry action.
- Service tests mock Supabase and cover confirmed own-row updates, database failures, and updates that return no row. Store tests cover pending/no-optimistic-change, success, and failure.

### Files

- `app/(app)/settings.tsx`
- `src/services/profileService.ts`
- `src/services/profileService.test.ts`
- `src/state/useProfileStore.ts`
- `src/state/useProfileStore.test.ts`
- `.adf/work-items/profile-settings/story-execution-tracker.md`

## Story_005

Added `is_student` to table and view selections, runtime-validated it, and exposed it as `Item.isStudent`. The For You query maps `mv_for_you_events` rows with `toItemFromView`; it previously ranked and limited the unfiltered candidate pool, leaving student events in the service result. The loaded preference is now passed into `getForYou`, which removes student candidates before scoring and limiting. The home screen also continues to derive all visible lists from the current preference, so a saved preference change refilters loaded lists immediately without a network request.

### Acceptance criteria and tests

- Table and materialized-view mappers return the validated `isStudent` value and reject non-boolean data.
- For You excludes mapped student events before ranking/limiting when the preference is false, and retains them when true.
- The home screen filters Tonight, For You, Coming Up, Friends, and Following immediately from the current preference.
- Home event lists derive their visible arrays from the current preference; all section data is filtered consistently.
- Mapper, filter-helper, and feed-service tests cover student classification, both preference values, mixed feed results, and both event sources.

### Files

- `app/(app)/index.tsx`
- `src/services/feedService.ts`
- `src/services/feedService.test.ts`
- `src/services/itemMapper.ts`
- `src/services/itemMapper.test.ts`
- `src/state/useFeedStore.ts`
- `src/types/Item.ts`
- `src/utils/filterStudentEvents.ts`
- `src/utils/filterStudentEvents.test.ts`
- `.adf/work-items/profile-settings/story-execution-tracker.md`

## Story_006

Updated the shared dark-theme tokens while preserving all existing exported names and types. The placeholder color is `#8A8A8A` and its contrast against `inputBackground` is asserted in the token test. The card border and radius use the 12px and white 14% hairline design values, and the shared spacing/radius APIs include the requested scales.
Correction: the placeholder is `#909090` (4.80:1 against `inputBackground`), and `tokens.test.ts` expects this value.

**User-requested supersession:** The primary, accent, success, and related values are superseded by Story_009 on the user's request; these token values were not changed during this review-fix pass.

### Acceptance criteria and tests

- Background, card/secondary surfaces, text, tertiary text, border, and error values match the story specification. Primary, accent, success, and related values are superseded by Story_009 at the user's request.
- Existing token names remain available, including `colors`, `avatarColors`, `spacing`, `radius`, `fontSize`, `layout`, and `SpacingStep`.
- Spacing includes 4, 8, 16, 24, and 32px through `xs`, `sm`, `md`, `lg`, and `xl`; radius includes 4, 8, 12, 16, and 24px through `xs`, `sm`, `md`, `lg`, and `xl`.
- The card primitive uses the shared hairline and 12px radius.
- No service, store, database, or dependency behavior changed.

### Files

- `src/theme/tokens.ts`
- `src/theme/tokens.test.ts`
- `src/components/primitives/Card.tsx`
- `.adf/work-items/profile-settings/story-execution-tracker.md`

## Story_007

Redesigned the authenticated Settings screen using existing primitives and tokens. The navigation title is centered as Settings, the shared back control is a round arrow, and the profile hero uses an 80px rounded-square avatar with a red plus badge and inline image feedback. PROFILE, APP, and ACCOUNT sections use uppercase 13px semibold labels with 1px letter spacing above bordered cards. The Settings ScrollView keeps handled taps active while the keyboard is open. The avatar action sheet is inline and has no nested Modal.

### Acceptance criteria and tests

- Existing profile loading, name-save, image-save, and preference stores/services remain unchanged.
- The name card contains only first name, last name, and one Save action; the duplicate read-only details card is removed.
- The APP card retains the controlled switch, pending text, success feedback, error feedback, and retry action.
- The switch uses the primary red on-track and white thumb; its persisted value remains unchanged while preference saving is pending.
- Existing testIDs `take-profile-photo`, `choose-profile-photo`, `profile-first-name`, `profile-last-name`, `save-profile-names`, `show-student-events-switch`, and `retry-student-events-preference` remain available.
- Manual UI verification is required for native/web action-sheet behavior and visual states.
- On web, the custom round back button remains in the header and retains its fallback to home when there is no history. On native, details and settings use the native back arrow with minimal display mode; the existing theme-token header tint remains in effect. This avoids the non-functional custom `Pressable` in Android native-stack headers under the new architecture.
- No dependencies or profile/settings behavior changed. Native and web UI verification remains pending.

### Files

- `app/(app)/settings.tsx`
- `app/(app)/_layout.tsx`
- `src/components/HeaderBackButton.tsx`
- `src/components/primitives/Avatar.tsx`
- `src/components/primitives/Card.tsx`
- `src/components/primitives/Text.tsx`
- `src/theme/tokens.ts`
- `src/theme/tokens.test.ts`
- `.adf/work-items/profile-settings/story-execution-tracker.md`
- `.adf/work-items/profile-settings/development-summary.md`

## Story_008

Added authenticated account details and a quiet, bordered logout control to Settings. Logout now requires an inline confirmation; cancellation keeps the session active, and confirmation reuses the existing auth-store behavior to clear the profile and redirect to login. Removed logout from the home header, leaving its Settings action.

### Acceptance criteria and tests

- The ACCOUNT card displays the signed-in user's read-only email and the Expo app version from `expo-constants`.
- The Settings logout control uses `logout-button`; the inline confirmation includes the `confirm-logout-button` control and an explicit Cancel action.
- Failed logout attempts remain visible in the confirmation and can be retried. The auth and profile stores/services are unchanged.
- The home header exposes Settings without a logout action.
- The Cypress login flow now opens Settings before exercising logout, verifies cancellation preserves the Settings session, and confirms the redirect to login. No pre-existing Cypress step clicked the former home-header logout control.
- Cypress, typecheck, and build validation were not run as requested.

### Files

- `app/(app)/settings.tsx`
- `app/(app)/index.tsx`
- `src/components/home/HomeHeader.tsx`
- `cypress/e2e/login.cy.ts`
- `.adf/work-items/profile-settings/story-execution-tracker.md`
- `.adf/work-items/profile-settings/development-summary.md`

## Story_009

Polished the Settings presentation without changing services, stores, database behavior, dependencies, or existing testIDs. Added compact shared rows and status feedback, a dimmed bottom-anchored inline photo-choice overlay, a bordered logout card, and a compact Save names action disabled until trimmed values differ from stored names.

### Token usage and contrast review

- `colors.primary` remains on primary filled buttons, the Settings avatar badge and student-events switch track, section headers, live/pulsing indicators, and RSVP accent bars. Their white foregrounds on primary fills retain strong contrast. Border and thin-indicator usages were moved to `colors.primaryText` to keep outlines visible on dark surfaces: outline buttons, type Tags, active EventTabs, active NearbyPlaces tabs, live lineup borders, and LiveIndicator pills.
- `colors.primaryText` is used for urgent metadata and event-row text, card/friend text, Tonight headings, active detail tabs and nearby-place labels, retry text, RSVP status/actions, social-proof icons, spinner defaults, type Tag text, primary Text tone, button outlines, and the red text/icons used for Settings errors/logout.
- `colors.errorText` is used by Settings logout and confirmation, LiveIndicator error tags, RSVP errors, error Text tone, and compact error feedback.
- `colors.accent` is used only for the genre Tag outline; it remains a non-text accent as required.
- `colors.accentText` is used for success text/icons in OrganizerSection, SocialProof, RSVP status/actions, genre Tag text, success Text tone, and compact success feedback. The contrast test verifies at least 4.5:1 against `colors.surface` (`#141414`).
- `colors.success` is used for the success Badge fill. Its default text remains readable on the changed green fill; the contrast test covers it.
- The token tests assert every changed value, the new `colors.primaryDark`, unchanged `colors.primaryLight` (`#B01212`), and relevant foreground/background contrast.

### Acceptance criteria and tests

- Added the reusable `SettingsRow` for ACCOUNT values and the APP switch, with right-side truncation and optional separators.
- Reused `InlineStatus` for compact saving, success, and error messages while retaining retry and logout confirmation behavior.
- Kept the photo action sheet inline, dimmed, screen-bottom anchored, and dismissible on web; existing photo-choice testIDs are unchanged.
- Added compact/disabled support to `StyledButton`; Save names compares trimmed edits to trimmed stored values and is disabled when unchanged. Enter-to-save is also gated when there are no changes.
- Updated the Cypress login flow to check trimmed-name gating and open/dismiss the photo choices, while retaining the account/logout assertions.
- Cypress login credentials now come from `Cypress.env('TEST_EMAIL')` and `Cypress.env('TEST_PASSWORD')`; `cypress.env.json` is ignored and `cypress.env.example.json` provides placeholders.
- No services, stores, database, dependencies, or existing Settings testIDs were changed.
- Tests and builds were not run as requested.

### Files

- `app/(app)/settings.tsx`
- `cypress/e2e/login.cy.ts`
- `src/components/StyledButton.tsx`
- `src/components/LiveIndicator.tsx`
- `src/components/detail/EventTabs.tsx`
- `src/components/detail/LineupSlotCard.tsx`
- `src/components/detail/NearbyPlaces.tsx`
- `src/components/primitives/InlineStatus.tsx`
- `src/components/primitives/SettingsRow.tsx`
- `src/components/primitives/Tag.tsx`
- `src/components/primitives/index.ts`
- `src/theme/tokens.ts`
- `src/theme/tokens.test.ts`
- `.adf/work-items/profile-settings/story-execution-tracker.md`
- `.adf/work-items/profile-settings/development-summary.md`

## Verification

Commands were not run, as requested. Run these exact commands to validate the review fixes and the existing suite:

- `npm test -- --runInBand src/state/useProfileStore.test.ts src/services/profileService.test.ts src/theme/tokens.test.ts`
- `npm test -- --runInBand`
- `npm run typecheck`
- `npm run build:web`
- Copy `cypress.env.example.json` to the ignored `cypress.env.json` and set `TEST_EMAIL` and `TEST_PASSWORD` to a valid Supabase test account.
- In one terminal, start the web app with `npm run web`.
- In a second terminal, run `npm run cypress:run -- --spec cypress/e2e/login.cy.ts`.

Also verify Settings tap behavior with the keyboard open on Android; check name-save, switch, buttons, and the photo action sheet.
