# ADR002 - Validated Two-Step Profile Image Save

**Status:** Accepted

**Context:** The public `profile_images` bucket accepts JPEG, PNG, and WebP up to 5 MB. Storage upload and the `users.profile_picture_url` update are separate operations.

**Decision:** Use `expo-image-picker` for camera/library selection. Reject invalid MIME or size before upload, upload to `profile_images/<auth.uid()>/`, obtain the public URL, and then update only the authenticated user's `users` row.

**Rationale:** This enforces known constraints early while retaining Supabase Storage policy and RLS as the authoritative checks. Separating the operations makes partial success detectable.

**Consequences:** An uploaded-but-unlinked image can remain in Storage if the row update fails. The UI must report the profile update failure and avoid success or saved-image state.

