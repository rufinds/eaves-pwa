# Profile Settings - MVP Stories

## MVP

### Epic: Profile Settings

**Purpose:** Give an authenticated user a reachable, reliable place to view and update their own profile.

**Scope:** Settings route and loading, editable names, and native profile-image selection and saving. It does not include signup, password changes, roles, or schema changes.

**Relevant source requirements:** Profile Settings Objective, In Scope, Constraints and Dependencies, Risks, and Architecture Baseline/Component Boundaries/Operation Flows.

#### Story_001 - Open profile settings and load the signed-in profile

- **Epic:** Profile Settings
- **Delivery Context:** MVP
- **Layer Tags:** Front-End, Persistency, Security
- **Dependencies:** None
- **Description:**
  > As a signed-in user,
  > I want to open a Settings/Profile screen and see my loaded profile,
  > So that I can manage only my own account information.
- **Deliverables:** An authenticated Settings/Profile route reachable from the main app, initial profile loading for the authenticated user's ID, display of first name, last name, profile image URL, and the student-event preference, plus clear loading/error feedback.
- **Business Rules:**
  - Use the existing session to identify the user.
  - Load and update only the authenticated user's `users` row.
  - Default `show_student_events` to true until a successful preference load confirms otherwise.
- **Acceptance Criteria:**
  - Given a signed-in user, when they open Settings/Profile, then the route renders using the existing design system.
  - Given valid profile data, when loading completes, then the screen shows the user's first name, last name, profile image, and preference state.
  - Given a successful login or app start with an authenticated session, then the profile/preferences store is loaded with `show_student_events` before home event lists render.
  - Given an offline or database read failure, when loading fails, then the screen shows retryable error feedback and does not show placeholder data as successfully loaded.
- **Test Scenarios:**
  - Open Settings/Profile from the authenticated home experience.
  - Load an existing profile and preference successfully.
  - Reject or fail the profile read when the session is unavailable or the network is offline.
- **Regression Suite:** Yes - route guard/navigation and profile loading are core regression coverage.
- **Requirement Traceability:**
  - Analysis — Objective and In Scope: Settings route; load/edit `first_name` and `last_name`; preference loading.
  - Analysis — Assumptions: session is the identity source.
  - Architecture — Baseline, Operation Flow 1, and Security/Reliability.
  - ADR001 — authenticated route, profile service, and profile/preferences store.
- **Demo Scope:** Sign in, open Settings/Profile from the app, and show that the signed-in user's existing profile data loads.
- **Business Value:** Provides a protected entry point and a reliable source of truth for all subsequent profile actions.

#### Story_002 - Edit and save profile names

- **Epic:** Profile Settings
- **Delivery Context:** MVP
- **Layer Tags:** Front-End, Business, Persistency, Security
- **Dependencies:** Story_001
- **Description:**
  > As a signed-in user,
  > I want to edit and save my first and last names,
  > So that my profile reflects my current identity.
- **Deliverables:** Editable first-name and last-name fields and a save action that updates only the authenticated user's `users` row and reports success or failure.
- **Business Rules:**
  - Scope the update to the authenticated user's ID.
  - Report success only after Supabase confirms the update.
  - Do not present unsaved fields as persisted after an offline or database failure.
- **Acceptance Criteria:**
  - Given valid changed names, when the user saves, then the `users` row for the authenticated user is updated and the screen shows success.
  - Given an empty or whitespace-only first name or last name, when the user saves, then the app rejects the value with a clear message and saves nothing.
  - Given a failed save or offline connection, when saving completes unsuccessfully, then the screen shows retryable failure feedback and retains the entered values.
  - Given any user identity, the save is limited to that user's own row and cannot update another user's row.
- **Test Scenarios:**
  - Save valid first-name and last-name values.
  - Attempt a save while offline.
  - Attempt a database update that fails and verify the success state is not shown.
- **Regression Suite:** Yes - own-row profile updates are security-sensitive behavior.
- **Requirement Traceability:**
  - Analysis — In Scope: load and edit `first_name` and `last_name`; persist only to the authenticated user's row.
  - Analysis — In Scope and Risks: clear feedback for offline/network failures.
  - Architecture — Operation Flow 2 and Security/Reliability.
  - ADR001 — profile service owns Supabase user-row updates.
- **Demo Scope:** Change one or both names, save successfully, and demonstrate that a failed save leaves the operation visibly unsuccessful.
- **Business Value:** Lets users keep their basic profile identity accurate.

#### Story_003 - Select and save a profile image

- **Epic:** Profile Settings
- **Delivery Context:** MVP
- **Layer Tags:** Front-End, Integration, Persistency, Security
- **Dependencies:** Story_001
- **Description:**
  > As a signed-in user,
  > I want to select a profile image from my camera or photo library,
  > So that my profile can represent me visually.
- **Deliverables:** Native camera and photo-library selection, required Android permission handling, client-side image validation, upload under `profile_images/<authenticated user id>/`, public URL retrieval, and `users.profile_picture_url` update.
- **Business Rules:**
  - Accept JPEG, PNG, and WebP only and reject files larger than 5 MB before upload.
  - Request and explain native image permissions; permission denial must be clear and retryable.
  - Upload first, then update the authenticated user's profile row.
  - If the row update fails after upload, report a profile-update failure and do not show the image as saved.
- **Acceptance Criteria:**
  - Given camera or photo-library permission, when the user selects a valid JPEG, PNG, or WebP no larger than 5 MB, then the app uploads the image, links its public URL to the user's profile row, and displays the saved image.
  - Given permission denial, an invalid MIME type, or a file over 5 MB, then the app shows specific retryable feedback and performs no successful save.
  - Given an upload failure or profile-row update failure, then the app distinguishes the failure and does not present a failed operation as successful.
- **Test Scenarios:**
  - Select a valid image through the photo library.
  - Capture a valid image through the camera.
  - Deny camera/library permission.
  - Reject GIF or another disallowed MIME type.
  - Reject a file larger than 5 MB.
  - Fail the Storage upload and fail the profile-row update separately.
- **Regression Suite:** Yes - native permissions and two-step profile image saving are high-risk MVP behavior.
- **Requirement Traceability:**
  - Analysis — In Scope: camera/photo-library selection, permissions, 5 MB/MIME validation, upload path, public URL update, and clear failures.
  - Analysis — Assumptions and Risks: image validity and two-step partial success.
  - Architecture — Operation Flow 3 and Security/Reliability.
  - ADR002 — validated two-step profile image save.
- **Demo Scope:** Deny and retry permission, reject an invalid image, then select or capture a valid image and show it saved to the profile.
- **Business Value:** Adds the required native camera/photo-library capability and lets users personalize their profile.
- **Out of Scope:** Cropping, image editing, image deletion, and production Storage changes.

### Epic: Student Event Preference

**Purpose:** Let an authenticated user control whether student events appear in event lists.

**Scope:** Persist one preference, apply it to all item/feed lists, and map `is_student` consistently from both event data sources.

**Relevant source requirements:** Objective, In Scope preference and filtering requirements, Event-List Requirement, Architecture Operation Flows 4-5, and ADR003.

#### Story_004 - Save the show-student-events preference

- **Epic:** Student Event Preference
- **Delivery Context:** MVP
- **Layer Tags:** Front-End, Business, Persistency, Security
- **Dependencies:** Story_001
- **Description:**
  > As a signed-in user,
  > I want to change my show-student-events setting,
  > So that the app only presents event results appropriate to my preference.
- **Deliverables:** One switch for `show_student_events`, pending state, `UPDATE` of the authenticated user's existing preference row only, and clear success/error feedback.
- **Business Rules:**
  - The preference value is boolean, NOT NULL, defaults to true, and the user already has exactly one row.
  - Use UPDATE only; do not insert preference rows or change the schema.
  - Do not optimistically change or display the switch value until persistence succeeds.
- **Acceptance Criteria:**
  - Given the loaded true or false value, when the user changes the switch, then the app shows pending state and leaves the displayed value unchanged until the UPDATE succeeds.
  - Given a successful update, when Supabase confirms the row, then the switch reflects the requested value.
  - Given an offline or database failure, then the switch retains its previous persisted value and shows retryable feedback.
- **Test Scenarios:**
  - Change the setting from true to false successfully.
  - Change the setting from false to true successfully.
  - Attempt a change while offline.
  - Force a preference UPDATE failure and verify no optimistic state change.
- **Regression Suite:** Yes - preference persistence affects app-wide event behavior.
- **Requirement Traceability:**
  - Analysis — In Scope: persist exactly one `show_student_events` boolean and UPDATE only.
  - Analysis — Constraints and Dependencies: existing row and RLS.
  - Analysis — In Scope: clear offline/network failures.
  - Architecture — Operation Flow 4 and Security/Reliability.
  - ADR003 — preference state and successful-load default behavior.
- **Demo Scope:** Toggle the student-events setting, show pending behavior, confirm persistence, and demonstrate offline failure without a false success.
- **Business Value:** Gives users direct control over a key event-discovery preference.

#### Story_005 - Filter all event lists by the student preference

- **Epic:** Student Event Preference
- **Delivery Context:** MVP
- **Layer Tags:** Front-End, Persistency, Business
- **Dependencies:** Story_001, Story_004
- **Description:**
  > As a signed-in user,
  > I want student events hidden or shown consistently across event lists,
  > So that my preference is respected wherever I browse events.
- **Deliverables:** `is_student` mapped as a runtime-validated boolean on `Item` from table and materialized-view data, and consistent filtering for currently loaded item/feed arrays whenever the persisted preference is loaded or changed.
- **Business Rules:**
  - When `show_student_events` is false, exclude events where `is_student` is true.
  - When it is true, retain student events.
  - Default filtering to show student events until a successful preference load confirms false.
  - Apply filtering consistently to tonight, personalized, upcoming, friends, and following event lists.
- **Acceptance Criteria:**
  - Given table-backed event data, when the preference is false, then mapped student events are absent from all event-list arrays.
  - Given materialized-view data, when the preference is false, then mapped student events are absent from all event-list arrays.
  - Given the preference true, then student events remain in the lists.
  - Given a successfully saved preference change, then currently loaded lists are refiltered immediately without changing database data.
- **Test Scenarios:**
  - Filter mixed table-backed events with the preference false.
  - Filter mixed materialized-view events with the preference false.
  - Verify the preference true retains student events.
  - Verify the default true state before preference loading completes.
  - Verify tonight, personalized, upcoming, friends, and following lists share the same result.
- **Regression Suite:** Yes - cross-view event filtering is core discovery behavior.
- **Requirement Traceability:**
  - Analysis — Event-List Requirement: add `is_student` to `EVENT_COLUMNS`, `VIEW_COLUMNS`, mappers, runtime guards, and `Item`.
  - Analysis — In Scope: hide `is_student` events when false and retain them when true.
  - Analysis — Constraints and Dependencies: table and `mv_for_you_events` expose `is_student`.
  - Architecture — Operation Flow 5, Component Boundaries, and ADR003.
- **Demo Scope:** Load mixed student/non-student events, switch the preference off, and show each event list update consistently.
- **Business Value:** Applies one understandable preference across the entire event-discovery experience.

### Epic: Profile Settings Experience Polish

**Purpose:** Give the existing Settings experience a consistent dark visual design and a clear, compact interaction model.

**Scope:** Update existing design-token values and redesign only the Settings screen presentation. Existing profile, image, and preference behavior remains in place; no service, store, or database changes are included.

**Relevant source requirements:** Analysis — Use the existing design system in `src/theme` and `src/components`; this work item's requested Story_006, Story_007, and Story_009 UI/UX requirements.

#### Story_006 - Align design tokens with the production look

- **Epic:** Profile Settings Experience Polish
- **Delivery Context:** MVP
- **Layer Tags:** Front-End
- **Dependencies:** None
- **Description:**
  > As a user,
  > I want the app's shared design tokens to reflect the specified dark Eaves visual style,
  > So that screens have a consistent appearance without screen-specific color values.
- **Deliverables:** Update values in `src/theme/tokens.ts` while preserving existing token names and APIs. Use background `#0A0A0A`, card surface `#141414` with a `rgba(255,255,255,0.14)` hairline border and 12px radius, secondary surface `#1E1E1E`, primary red `#9A0A0A`, text `#F5F5F5`, secondary text `#E0E0E0`, tertiary text `#8A8A8A`, border `#333333`, success `#2E8B32`, and error `#BC0101`. Provide the specified spacing values (4, 8, 16, 24, 32px) and radius values (4, 8, 12, 16, 24px) through the existing token API. Screen styling uses tokens rather than hard-coded colors.
- **Business Rules:**
  - Keep existing exported token names and APIs available to their current consumers.
  - Use the dark theme only; do not add theme selection or light-theme behavior.
- **Acceptance Criteria:**
  - Given a screen reads the background token, when rendered, then its background resolves to `#0A0A0A`.
  - Given the card-surface token is used, then its value is `#141414`, its hairline border is `rgba(255,255,255,0.14)`, and its radius is 12px.
  - Given the remaining semantic color tokens are used, then they resolve to the exact specified secondary surface, primary, text, secondary text, tertiary text, border, success, and error values.
  - Given spacing and radius tokens are used, then the available scales include exactly the requested values while existing token names and APIs remain usable.
  - Given screen styling is inspected, then colors are referenced through theme tokens rather than hard-coded color literals.
  - Existing unit tests continue to pass; this story adds no dependency and changes no service, store, or database behavior.
- **Test Scenarios:**
  - Verify semantic token values and that existing token exports remain available.
  - Run the existing unit-test suite and type check after token values are updated.
  - Inspect screen styling for hard-coded colors.
- **Regression Suite:** Yes - shared tokens affect the visual appearance of screens throughout the app.
- **Requirement Traceability:**
  - Analysis — Constraints and Dependencies: use the existing design system in `src/theme` and `src/components`.
  - User request — Story_006: exact dark-theme colors, card border/radius, spacing and radius scales, unchanged token names/APIs, token-only screen colors, UI-only scope, and no new dependencies.
- **Demo Scope:** Show the dark background, card and secondary surfaces, typography, and shared spacing/radius styling using the updated tokens.
- **Business Value:** Establishes a consistent visual foundation for the Settings redesign and other token-driven screens.
- **Out of Scope:** New theme modes, changes to service/store/database behavior, and changes to profile or preference workflows.

#### Story_007 - Redesign the Settings screen

- **Epic:** Profile Settings Experience Polish
- **Delivery Context:** MVP
- **Layer Tags:** Front-End
- **Dependencies:** Story_001, Story_002, Story_003, Story_004, Story_006
- **Description:**
  > As a signed-in user,
  > I want profile and app-preference controls presented in a clear, consistent Settings screen,
  > So that I can recognize my profile, update my information, and manage the student-event setting easily.
- **Deliverables:** Restyle the existing Settings screen using shared primitives and design tokens, with a centered title bar and round arrow back button; a hero card with an 80px rounded-square avatar, red plus badge, full name, and visible image saving, permission, and upload feedback; and uppercase PROFILE and APP sections above bordered cards. The PROFILE card contains first-name and last-name fields and one Save button, without the duplicate read-only Profile details card. The APP card contains a Show student events icon row with its controlled switch, pending feedback, and visible error/retry feedback. Tapping the avatar opens an inline action sheet with Take photo, Choose from library, and Cancel; it must work on web without a nested Modal. Preserve every existing settings-control testID.
- **Business Rules:**
  - Reuse the existing profile, image-selection, name-save, and preference behavior; do not change services, stores, or database behavior.
  - Preserve the persisted preference display and pending, error, and retry behavior already provided by the preference flow.
  - Keep all copy in English and the screen dark-theme-only.
- **Acceptance Criteria:**
  - Given the Settings screen is open, then it shows a centered title bar with a round arrow back button consistent with other screens, rather than a plain Back text control.
  - Given the hero card is displayed, then it shows an 80px rounded-square avatar with a small red plus badge, the full name, a visible pending indication while an image is saving, and visible existing feedback for permission denial, upload failure, profile-update failure, and success when applicable.
  - Given the user taps the avatar, then an inline action sheet presents Take photo, Choose from library, and Cancel; selecting either source continues to the existing image flow, Cancel dismisses the sheet, and this works on web without opening a nested Modal.
  - Given the PROFILE section is displayed, then its bordered card contains the first-name and last-name fields and one Save button, and the duplicate read-only Profile details card is absent.
  - Given the APP section is displayed, then its bordered card has an icon row labeled Show student events, a controlled switch with a red on-track and white thumb, and visible pending feedback while saving.
  - Given preference saving fails, then the error and retry control remain visible and the switch continues to reflect the existing persisted state.
  - Given section labels are rendered, then they are uppercase, 13px, semibold, letter-spaced by 1, use the tertiary text token, and appear above bordered cards; list rows use icons, labels, hairline separators, and consistent spacing.
  - Given existing settings controls are exercised, then their testIDs remain: `take-profile-photo`, `choose-profile-photo`, `profile-first-name`, `profile-last-name`, `save-profile-names`, `show-student-events-switch`, and `retry-student-events-preference`.
  - Given the redesign is complete, then existing Stories 001–005 behaviors and the existing unit tests continue to work; no service, store, or database changes or new dependencies are introduced.
- **Test Scenarios:**
  - Verify the header, avatar dimensions/badge, section labels, cards, row separators, switch colors, and removal of the duplicate details card.
  - Tap the avatar on native and web; select each image source and dismiss using Cancel, confirming the existing image flow is invoked for both sources.
  - Verify profile-name edits and save feedback, image pending/permission/upload feedback, and preference pending, failure, and retry behavior.
  - Verify all listed testIDs are present on their corresponding controls and run the existing unit-test suite.
- **Regression Suite:** Yes - this screen composes the existing profile, image, and preference controls whose behavior must remain intact.
- **Requirement Traceability:**
  - Analysis — In Scope: Settings/Profile screen uses existing design tokens and shared UI primitives.
  - Story_001–004 — Existing profile loading, name editing, image selection/save, and preference behavior retained by this UI-only redesign.
  - User request — Story_007: header, hero/avatar/action sheet, profile and app sections, typography/layout, switch states, existing testIDs, English-only dark theme, UI-only scope, and no new dependencies.
- **Demo Scope:** Open Settings, navigate back with the round arrow, view the profile hero and statuses, invoke and cancel the inline photo action sheet, save profile names, and observe the student-events switch's pending and retryable error states.
- **Business Value:** Makes key profile and preference actions easier to discover and gives Settings a cohesive, polished presentation without changing existing behavior.
- **Out of Scope:** New profile or preference capabilities, changes to data flows, additional languages or themes, and native-only nested modal presentation.

#### Story_009 - Polish Settings rows, feedback, and brand colors

- **Epic:** Profile Settings Experience Polish
- **Delivery Context:** MVP
- **Layer Tags:** Front-End
- **Dependencies:** Story_006, Story_007, Story_008
- **Description:**
  > As a signed-in user,
  > I want Settings to use compact, consistent rows and clear status feedback with the Eaves brand colors,
  > So that I can scan account details and settings and understand the result of my actions.
- **Deliverables:** Refine the existing Settings UI only. Keep every existing token name and API, including `colors.primaryLight` unchanged, and add `colors.primaryDark` as the sole new token. Set `colors.primary` to `#8B0000`, `colors.primaryDark` to `#6B0000`, and `colors.primaryText` and `colors.errorText` to `#E05555`. Set `colors.accent` to `#1B5E20` for non-text accents such as the genre Tag border, `colors.success` to `#1B5E20` for Badge fills and other intended green fills, and `colors.accentText` to `#3FA544` for success and Tag text/icons. Keep green text on dark surfaces at a minimum 4.5:1 contrast against `#141414`. Update `src/theme/tokens.test.ts` expectations for these values and assert that `colors.primaryLight` is unchanged. Add a reusable list-row primitive with an icon and label on the left, optional right-side value/control, and optional hairline separator; use it for the ACCOUNT email and app-version rows (right-aligned, truncated when long) and the APP student-events switch row. Put Log out in its own bordered card as a compact row with danger-toned icon and text; preserve the existing inline confirmation behavior. Present the avatar choices in a screen-bottom inline overlay with dimmed backdrop, icon-and-label rows for Take photo and Choose from library, and a separate Cancel row; do not use a Modal, and keep it working on web. Render existing saving, success, and error messages through one compact inline status component with a small icon and semantic color. Disable Save names unless either edited name, after trimming whitespace, differs from its stored value; use the compact button size. Apply consistent section spacing, label styling, and card padding. Preserve all existing Settings testIDs and behavior.
- **Business Rules:**
  - This is a presentation-only change: do not modify services, stores, or the database, and do not add dependencies.
  - Preserve all existing token exports and APIs, including the current `colors.primaryLight` value; add only the requested `colors.primaryDark` token.
  - Use `colors.accentText` for green text and icons on dark surfaces; use `colors.accent` for the genre Tag border and `colors.success` for green fills such as the success Badge. Do not use the darker green fill value for text.
  - Determine whether names have changed by comparing the trimmed edited values to the corresponding stored names.
  - Keep all copy in English and the interface dark-theme-only.
  - Preserve the existing logout confirmation, image selection, name saving, and student-event preference behavior.
  - Preserve every existing Settings testID, including `take-profile-photo`, `choose-profile-photo`, `profile-first-name`, `profile-last-name`, `save-profile-names`, `show-student-events-switch`, `retry-student-events-preference`, `logout-button`, and `confirm-logout-button`.
- **Acceptance Criteria:**
  - Given the existing token exports are inspected, then `colors.primary` is `#8B0000`, the new `colors.primaryDark` is `#6B0000`, and `colors.primaryLight` remains `#B01212`; `colors.primaryText` and `colors.errorText` are `#E05555`.
  - Given green styling is inspected, then `colors.success` is `#1B5E20` for Badge fills, `colors.accent` is `#1B5E20` for non-text accents including the genre Tag border, and `colors.accentText` is `#3FA544` for success and Tag text/icons. Green text on `#141414` has contrast of at least 4.5:1.
  - Given `src/theme/tokens.test.ts` and the existing unit-test suite are run, then their expectations cover the new and changed values, verify `colors.primaryLight` remains `#B01212`, and all tests pass.
  - Given the ACCOUNT and APP cards are inspected, then they use the same compact row primitive: icon and label on the left, email/app version value or student-events switch on the right, and optional hairline separators. Long account values truncate instead of displacing the row layout.
  - Given the user taps Log out, then a danger-toned icon and label appear in their own bordered card, and the existing inline confirmation still supports cancel and confirm without changing logout behavior.
  - Given the user opens avatar actions, then an inline overlay is anchored at the bottom of Settings over a dimmed backdrop, shows icon-and-label rows for Take photo and Choose from library plus a separate Cancel row, and works on web without opening a Modal.
  - Given an existing save or logout operation is pending, succeeds, or fails, then its status is shown in the same compact inline component with a small icon and the appropriate semantic color; existing retry and confirmation behavior remains available.
  - Given the trimmed edited names match their stored values, then Save names is disabled; when either trimmed name differs, it becomes available, uses the compact button size, and retains its existing save behavior.
  - Given Settings is inspected, then section spacing, section-label styling, and card padding are consistent, and every existing Settings testID listed above remains unchanged.
  - Given the presentation changes are complete, then the UI remains English-only and dark-theme-only, with no service, store, database, or dependency changes.
- **Test Scenarios:**
  - Inspect token values and run `src/theme/tokens.test.ts` with the existing unit-test suite, including the `colors.primaryLight` expectation of `#B01212` and the green text contrast requirement.
  - Inspect ACCOUNT and APP rows at normal and long email/version lengths; confirm right-side values truncate and the switch remains aligned.
  - Open and dismiss the avatar action sheet on web, and verify both source rows invoke the existing image-selection flows.
  - Verify each existing operation's pending, success, and error feedback uses the compact status presentation; verify logout confirmation and preference retry remain functional.
  - Verify Save names is disabled when trimmed edited names match stored values (including whitespace-only edits), enabled when either trimmed name differs, and retains the `save-profile-names` testID.
  - Inspect section rhythm, label styles, card padding, dark-theme colors, and all existing Settings testIDs.
- **Regression Suite:** Yes - shared token changes affect existing screens, and the Settings rows, name saving, image actions, preference switch, and logout must retain their current behavior.
- **Requirement Traceability:**
  - User request — Story_009 items 1–7: token values and mapping, green usage and contrast, compact shared rows, logout card and confirmation, bottom inline avatar action sheet, compact status component, trimmed changed-name-only save button, consistent vertical rhythm, UI-only scope, existing testIDs and tests.
  - Story_006 — existing shared token names and APIs.
  - Story_007 and Story_008 — existing Settings presentation, image actions, account details, and logout behavior.
  - Architecture — Component Boundaries: reuse shared UI primitives and design tokens; no service, state, or data-layer changes.
- **Demo Scope:** Show the compact ACCOUNT and APP rows, truncated account value, avatar action sheet on web, danger-toned logout card with working inline confirmation, compact status feedback, and Save names enabled only after a name changes.
- **Business Value:** Makes Settings faster to scan and its feedback easier to understand while preserving the existing profile and account workflows.
- **Out of Scope:** Service, store, database, authentication, and preference-flow changes; new dependencies; new token exports; additional languages or themes; and changes to existing testIDs.

### Epic: Settings Account Access

**Purpose:** Make essential signed-in account information visible in Settings and provide a clear, deliberate way to end the session.

**Scope:** Display the authenticated user's email and app version, and provide confirmed logout from Settings while keeping logout behavior in the existing auth flow. Remove the logout action from the home header. No changes to services, stores, database, or dependencies.

**Relevant source requirements:** User request — Story_008 account information and logout behavior.

#### Story_008 - View account details and log out from Settings

- **Epic:** Settings Account Access
- **Delivery Context:** MVP
- **Layer Tags:** Front-End
- **Dependencies:** Story_007
- **Description:**
  > As a signed-in user,
  > I want to see my account details and log out from Settings,
  > So that I can identify the active account and end my session deliberately.
- **Deliverables:** An ACCOUNT section with icon rows showing the authenticated user's read-only email and app version from the existing `expo-constants` dependency; a full-width, bordered, quiet danger-toned Log out control with an icon; and an inline confirmation offering “Log out” and “Cancel.” Remove the logout control from the home header, leaving its Settings button. Reuse existing logout and profile-store reset behavior. Keep the `logout-button` testID on the new control and add `confirm-logout-button` to the confirmation action. Update the Cypress spec that clicks the former header logout control to open Settings first.
- **Business Rules:**
  - Read the email from the authenticated user; do not make it editable.
  - Require explicit confirmation before logging out. Cancel leaves the user signed in.
  - Confirmation invokes the existing logout behavior, resets the profile store as it does today, and takes the user to the login screen.
  - Use existing UI primitives and design tokens, with English copy and dark theme only. Do not add dependencies or change services, stores, or the database.
  - The confirmation is inline, not a Modal, and must work on web.
- **Acceptance Criteria:**
  - Given a signed-in user opens Settings, then the ACCOUNT section uses the same label and bordered-card style as PROFILE and APP, and shows the authenticated user's email and app version in icon rows.
  - Given the user has not initiated logout, then Settings shows a full-width bordered Log out control with an icon and quiet danger-toned text or icon styling, not a loud filled button.
  - Given the user taps Log out, then an inline “Log out of Eaves?” confirmation with Log out and Cancel is shown without a Modal, including on web.
  - Given the user cancels, then the confirmation closes and the user remains signed in.
  - Given the user confirms, then existing logout behavior runs, the profile store resets, and the user lands on the login screen.
  - Given the home screen is shown, then its header has the Settings button and no Log out button.
  - Given the new logout and confirmation controls are rendered, then their testIDs are `logout-button` and `confirm-logout-button`; all existing Settings-control testIDs remain unchanged.
  - Given the Cypress spec previously clicked the home-header logout control, then it opens Settings before exercising logout.
- **Test Scenarios:**
  - Verify the authenticated email and app version appear in their ACCOUNT icon rows.
  - Tap Log out and verify the inline confirmation appears on web; cancel and verify the session remains active.
  - Confirm logout and verify the user reaches login and the existing profile-store reset occurs.
  - Verify the home header has Settings but no logout action, and verify both new testIDs and all existing Settings-control testIDs.
  - Update and run the affected Cypress spec to open Settings before interacting with logout.
- **Regression Suite:** Yes - logout, session transition, and profile-store reset are authentication regressions; Settings rendering and navigation are also regression coverage.
- **Requirement Traceability:**
  - User request — Story_008: ACCOUNT section and read-only authenticated email; app version from `expo-constants`; quiet bordered logout control; inline confirmation and cancel/confirm behavior; existing logout and profile-store reset; home-header change; testIDs and Cypress update; UI-only constraints.
  - Story_001 and Story_007 — existing authenticated Settings route and Settings presentation extended by this capability.
  - ADR001 — the authenticated session remains the source of user identity; reuse existing auth boundaries without adding services or stores.
- **Demo Scope:** Open Settings to show the email and app version, start and cancel logout, then confirm logout and show the login screen; also show that the home header has only the Settings action.
- **Business Value:** Helps users verify which account is active and gives them a discoverable, deliberate logout path without expanding the app's data or auth architecture.
- **Out of Scope:** Editing account email, changing logout/session implementation, adding auth or profile state, additional account settings, new dependencies, and changes to services, stores, or database.
