# Documentation: profile-settings

## Summary

This work item adds an authenticated Settings experience for viewing and updating the signed-in user's profile, selecting a profile image, controlling whether student events appear, viewing account details, and logging out. It also adds consistent event filtering and shared visual primitives/tokens for the Settings UI.

## Stories

### Story_001 - Open profile settings and load the signed-in profile

- Added an authenticated `/settings` route and a Settings entry from the home header.
- Added profile and preference loading for the signed-in user.
- Added a Zustand profile store with loading, retryable error, reset, duplicate-request, stale-result, and default-preference behavior.
- Profile loading is triggered from app start and login.
- Home and Settings avoid placeholder profile success data; loaded content is preserved during forced reload.

### Story_002 - Edit and save profile names

- Added editable first-name and last-name fields and a save action scoped to the signed-in user's `users` row.
- Names are trimmed and validated for blank values and the 100-character database limit.
- Persisted names change only after Supabase confirms the updated row.
- Failed saves retain entered values and expose failure feedback.
- Name-save operations are guarded against stale completions and store resets.

### Story_003 - Select and save a profile image

- Added camera and photo-library selection through `expo-image-picker`.
- Added permission requests and retryable denial feedback.
- Validates JPEG, PNG, and WebP, with a 5 MB maximum and Android MIME fallback.
- Converts the selected image to base64 and uploads it to `profile_images/<userId>/`.
- Confirms the public URL update on the user's profile row before displaying it as saved.
- Upload, profile-update, URL-length, format, and size failures are reported distinctly.

### Story_004 - Save the show-student-events preference

- Added a controlled student-events switch.
- Updates only the signed-in user's existing `user_ui_preferences` row.
- Keeps the persisted switch value unchanged while an update is pending.
- Shows success or retryable failure feedback after Supabase confirms the matching row.
- The implementation uses UPDATE only and does not insert preference rows.

### Story_005 - Filter all event lists by the student preference

- Added runtime-validated `is_student` mapping to `Item.isStudent` for table and materialized-view event data.
- Excludes student events before For You ranking and limiting when the preference is false.
- Refilters Tonight, For You, Coming Up, Friends, and Following immediately when the preference changes.
- Preserves student events when the preference is true and defaults to showing them until a preference load confirms false.

### Story_006 - Align design tokens with the production look

- Preserved existing shared token names and APIs.
- Added the requested dark background, surfaces, typography, border, spacing, and radius values.
- Uses a 12px card radius and a white 14% hairline border.
- Added placeholder and card primitives using shared tokens.
- Shared behavior, services, stores, database operations, and dependencies remain unchanged.

### Story_007 - Redesign the Settings screen

- Redesigned Settings using shared primitives and dark-theme tokens.
- Added a centered Settings title, shared back control, 80px rounded-square profile avatar, and red plus badge.
- Added compact PROFILE and APP sections with uppercase 13px labels.
- Keeps existing name, image, and preference flows intact.
- Added an inline photo action sheet without a nested Modal.
- Preserved existing Settings test IDs.

### Story_008 - View account details and log out from Settings

- Added an ACCOUNT section showing the signed-in user's email and the Expo app version.
- Added a quiet bordered logout control and inline confirmation.
- Cancel keeps the session active; confirm uses existing logout behavior and profile-store reset.
- Removed the logout action from the home header.

### Story_009 - Polish Settings rows, feedback, and brand colors

- Added shared `SettingsRow` and `InlineStatus` presentation primitives.
- Added compact status feedback, bottom-anchored dimmed photo choices, and a bordered logout card.
- Added compact Save names behavior that is disabled until a trimmed name differs from its stored value.
- Updated brand token usage across Settings and related UI components.
- Preserved existing Settings test IDs and presentation-only scope.

## Architecture Decisions

- **Authenticated Expo Router route:** `/settings` belongs to the authenticated app stack and uses the existing session to identify the user.
- **Service/store split:** Supabase access is owned by profile/feed services, while Zustand stores manage profile, preference, loading, error, and stale-operation state.
- **Own-row identity boundary:** Profile and preference reads/writes are scoped to the signed-in user ID. RLS remains the authoritative security boundary.
- **Row-confirmed writes:** Name, image URL, and preference updates show success only after Supabase returns or confirms the expected user's row.
- **Two-step image save:** Storage upload occurs before the profile-row URL update. The UI distinguishes upload and profile-update failures.
- **Controlled preference updates:** The switch retains its persisted value while saving; it changes only after a confirmed update.
- **Request isolation:** Sequence guards prevent stale loads, user switches, saves, image results, and reset/logout states from restoring old data.
- **Student-event filtering:** `is_student` is validated at the mapping boundary and applied consistently in the feed service and derived home lists.
- **Shared UI architecture:** Settings reuse existing primitives and theme tokens. Presentation polish does not change services, stores, database operations, or dependencies.
- **Existing auth behavior:** Logout reuses the existing auth-store flow and profile reset; no new authentication architecture is introduced.

## Code Review Outcome

The review identified three must-fix items, all handled in a review-fix pass:

1. Added `keyboardShouldPersistTaps="handled"` to the Settings ScrollView.
2. The Story_006 primary/success/accent values were intentionally not reverted because the Story_009 user-requested supersession governs those values.
3. Name saves now use a request-sequence guard invalidated on reset, with tests covering stale overlapping saves and saves completing after reset.

The following should-fix items were also handled:

- PROFILE, APP, and ACCOUNT section labels use 13px text with 1px letter spacing.
- Profile and preference reads validate the returned `users.id` and `user_ui_preferences.user_id`.
- Placeholder contrast was corrected to `#909090`.
- Cypress credentials now use `Cypress.env('TEST_EMAIL')` and `Cypress.env('TEST_PASSWORD')`.

No second code review was run. The fixes were validated by typecheck, 41 passing Jest tests, the Cypress spec, and manual Android checks on EAS preview build `852f09fb-a1bd-4d4e-a645-be927e32cd55`.

## Test Results

### Automated validation

- Jest: 6 suites passed, 41 tests passed, 0 failed.
- TypeScript: `npm run typecheck` passed with no diagnostics.
- Web: `npm run build:web` passed and exported 9 static routes to `dist`.
- Cypress: `login.cy.ts` passed with 1 spec and 2 tests, 0 failed.

### Cypress coverage

The login flow verifies login rendering, home and Settings navigation, ACCOUNT details, app version, trimmed-name save gating, photo action-sheet opening and cancellation, logout cancellation, and confirmed logout redirect.

### Manual Android validation

On EAS preview build `852f09fb-a1bd-4d4e-a645-be927e32cd55`, 15 primary checks and 4 additional checks were verified, including login, back navigation, keyboard-open save and switch use, name validation, camera/library selection, permission denial and retry, photo persistence, student-event filtering, logout, and visual readability.

### Not verified

- Manual web Settings layout outside the passing Cypress login flow.
- Native Settings header tint beyond the native back-arrow check.
- Any device or browser checks not listed in the test evidence.

## Known Limitations and Residual Risks

- Automated evidence is limited to one typecheck run, the Jest run, one web build, one Cypress login run, and manual Android checks on EAS preview build `852f09fb-a1bd-4d4e-a645-be927e32cd55`. No other command or manual-check evidence was provided.
- Manual web Settings layout and the native Settings header tint beyond the native back-arrow check were not verified.
- Web behavior outside the passing Cypress login flow was not separately verified.

## Operational Notes

- Cypress credentials must be supplied through `Cypress.env('TEST_EMAIL')` and `Cypress.env('TEST_PASSWORD')` for an environment-backed test account.
- The existing profile, preference, feed, auth, and Storage behavior depends on Supabase RLS and the preview database constraints.
- Profile images are limited to JPEG, PNG, or WebP and 5 MB.
- Preference filtering changes loaded lists immediately and does not require a new network request.
