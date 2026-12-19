# Profile Settings Architecture

## Baseline

Add an authenticated Expo Router Settings/Profile screen behind the existing app layout guard. Use the existing shared design system and direct `supabase-js` access; do not introduce a custom API or backend service.

## Container Context

- **Android app**: loads the authenticated session, renders profile data, validates and selects images, updates preference state, and filters event lists.
- **Expo OS integration**: provides camera and photo-library access through `expo-image-picker` and its permission prompts.
- **Supabase Auth**: remains the identity source and supplies the authenticated user ID.
- **Supabase PostgreSQL**: stores editable user fields and the one UI preference; RLS permits only the user's own rows.
- **Supabase Storage**: stores public profile images under `profile_images/<auth.uid()>/`; Storage RLS remains authoritative.
- **Existing web/PWA container**: remains on the same Supabase client and domain services; native-only image APIs must not break web builds.

See `profile-settings-container.drawio`.

## Component Boundaries

- **Route/layout**: add a Settings/Profile route to the authenticated Expo Router stack and one navigation entry from the home experience.
- **Profile service**: encapsulate reads and user-row/preference updates, image validation/upload/public URL update, and Supabase error translation.
- **Profile state**: add one Zustand profile/preferences store for loaded names, image URL, preference state, pending/error state, and save operations. The auth store remains responsible only for session identity.
- **Event mapping**: add `is_student` to `EVENT_COLUMNS`, `VIEW_COLUMNS`, `Item`, and both table/view runtime mappers.
- **Event filtering**: apply `show_student_events` consistently in item and feed state before arrays reach the home sections, including tonight, personalized, upcoming, friends, and following lists.
- **UI primitives**: compose the Settings screen from existing primitives, tokens, avatar, inputs, switches/buttons, and feedback components.

## Operation Flows

1. **Load**: after login or app start, load the profile/preferences store from the authenticated user's row before home event lists render. Read `first_name`, `last_name`, `profile_picture_url`, and `show_student_events`.
2. **Save names**: update only `users` for the authenticated ID. Report success only after Supabase returns success.
3. **Save image**: request native permission, reject disallowed MIME types or files over 5 MB, convert the selected image's base64 data to an `ArrayBuffer`, and upload to the user's folder with an explicit `contentType` and unique filename per upload. Obtain the public URL, then update `profile_picture_url`. If the row update fails, retain an explicit failure state and do not present the profile image as saved.
4. **Save preference**: issue an UPDATE for the authenticated user's existing preference row only. Show a pending state on the switch and update the preference/UI only after persistence succeeds.
5. **Filter events**: keep `isStudent` on mapped items and derive filtered lists from the preference state.

## Security and Reliability

- Never add a Supabase service-role key or perform privileged operations in the app.
- Use RLS and authenticated user ID scoping as access control; validate runtime rows and map explicitly.
- Preserve known 5 MB and MIME constraints in the client, but treat Supabase Storage policy as authoritative.
- Show permission denial, invalid file, offline/network, upload, and database update failures as separate, retryable feedback.
- Do not optimistically update the preference toggle; keep its previous value while pending and apply the new value only after the UPDATE succeeds.

## Resolved Risks

- **Two-step image save**: upload first; update profile row second. The UI must distinguish "upload failed" from "profile update failed."
- **Missing preference row**: assume every user has exactly one row and use UPDATE only, with no INSERT or schema changes.
- **Native dependencies**: isolate image picker APIs behind the profile flow and retain web-safe behavior.
- **Testing**: add a `jest-expo` unit-test setup as part of the testing step.

