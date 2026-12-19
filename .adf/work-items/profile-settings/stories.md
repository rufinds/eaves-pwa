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
