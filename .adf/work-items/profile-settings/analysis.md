# Profile Settings Analysis

## Objective

Allow an authenticated user to manage their own profile and one app preference from a Settings/Profile screen in the native Android app.

## In Scope

- Add a Settings/Profile route reachable from the main app, using the existing design tokens and shared UI primitives.
- Load and edit the signed-in user's `first_name` and `last_name`; persist changes only to that user's row in `users`.
- Allow profile-image selection with both the device camera and photo library. Request the required permission and clearly explain denial.
- Validate images against the Storage bucket constraints (JPEG, PNG, or WebP; maximum 5 MB), upload to `profile_images/<user id>/`, update the user's `profile_picture_url` to the public URL, and display the selected/uploaded image.
- Persist exactly one app preference: `user_ui_preferences.show_student_events`. The database column is boolean, NOT NULL, and defaults to true. Every user already has a preference row, so update that row only. When false, hide events whose `is_student` value is true from event lists; when true, retain them.
- Handle offline/network failures, Storage upload failures, and invalid image files with clear feedback and without presenting a failed operation as successful.

## Out of Scope

- Signup, password changes, additional roles, push notifications, production database changes, and any schema changes.

## Constraints and Dependencies

- Expo SDK 52 / React Native Android app; Supabase Auth and direct `supabase-js` access with RLS; no custom API.
- The signed-in user's ID scopes the `users` update and is the first Storage object path segment.
- Existing preview database: public `profile_images` bucket, 5 MB limit, JPEG/PNG/WebP accepted, Storage policy requires the first folder segment to equal `auth.uid()`, and users can update only their own `users` row.
- Existing preview database: `user_ui_preferences.show_student_events` is boolean NOT NULL with default true; every user has a row; `ui_preferences_crud_own` permits all operations only on the authenticated user's own row. The app should use UPDATE only.
- Existing preview database: `events.is_student` is boolean; `mv_for_you_events` also exposes `is_student` as a boolean, alongside `is_private` and `is_user_event`.
- Use the existing design system in `src/theme` and `src/components`.
- No existing code references `user_ui_preferences` or `is_student`.

## Event-List Requirement

- Add `is_student` to `EVENT_COLUMNS`, `VIEW_COLUMNS`, the event mapper/runtime row guard, and the `Item` type so the preference can filter both table-backed and materialized-view-backed event lists.

## Assumptions

- “Invalid file” means a file with a disallowed MIME type or a file exceeding the known 5 MB bucket limit; reject it before upload and explain why.
- The existing authentication session is the source of the current user's ID; no additional identity flow is required.

## Risks

- Image upload and updating the profile row are separate operations; if the row update fails after upload, the UI must report the failure accurately and avoid showing the operation as fully saved.
