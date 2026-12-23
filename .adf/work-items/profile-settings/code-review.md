# Code Review: profile-settings

## Recommendation

**Rework required.** The implementation is structurally consistent with ADR001-ADR003 and covers the nine stories, but the Android keyboard behavior, exact Story_006 values, section-label size, and name-save stale-result protection need correction before release.

## Must-fix findings

1. **Android Settings ScrollView cannot consistently persist taps while the keyboard is open.**
   - Evidence: [app/(app)/settings.tsx](/D:/eaves-pwa/app/(app)/settings.tsx:156) renders a nested `ScrollView` without `keyboardShouldPersistTaps`.
   - Impact: Android users can lose tap intent or need to dismiss the keyboard before activating controls below an input.
   - Required change: Set `keyboardShouldPersistTaps="handled"` (or the stricter project-approved behavior) on the Settings ScrollView and verify Enter/save, switch, button, and action-sheet taps.

2. **Story_006 production token values do not match the exact acceptance values.**
   - Evidence: [src/theme/tokens.ts](/D:/eaves-pwa/src/theme/tokens.ts:17) uses `primary: '#8B0000'`; [src/theme/tokens.ts](/D:/eaves-pwa/src/theme/tokens.ts:24) uses `accentText: '#3FA544'` and `success: '#1B5E20'`.
   - Story_006 requires primary `#9A0A0A`, success `#2E8B32`, with `accentText` as the requested readable success text rather than reusing the exact success fill.
   - The tests currently encode the wrong primary/success implementation values in [src/theme/tokens.test.ts](/D:/eaves-pwa/src/theme/tokens.test.ts:5), so they do not catch the Story_006 mismatch.

3. **Name-save completion can restore stale or post-reset data.**
   - Evidence: [src/state/useProfileStore.ts](/D:/eaves-pwa/src/state/useProfileStore.ts:116) has no name-save request sequence or reset guard, unlike load, preference, and image operations.
   - Impact: Two overlapping name saves can finish out of order and the last completion can overwrite the earlier/latest persisted value in local state. A save finishing after logout/reset can also restore names into a signed-out store.
   - Required change: Add a name-save sequence guard and invalidate it in `reset`; verify that stale completions are ignored, while keeping the persisted names unchanged on failure.

## Should-fix findings

1. **PROFILE/APP/ACCOUNT section labels are 12px instead of the Story_007 requirement of 13px.**
   - Evidence: [app/(app)/settings.tsx](/D:/eaves-pwa/app/(app)/settings.tsx:194) and [app/(app)/settings.tsx](/D:/eaves-pwa/app/(app)/settings.tsx:412) set a 12px override.
   - Change to a 13px style or add a shared 13px typography size, while retaining semibold and 1px letter spacing.

2. **Own-row profile reads and preference reads are not fully row-validated.**
   - Evidence: [src/services/profileService.ts](/D:/eaves-pwa/src/services/profileService.ts:27) uses `.eq('id', userId)` and `.eq('user_id', userId)` but does not verify the returned `users.id` or returned `user_ui_preferences.user_id`.
   - The preference query does not select `user_id`, so an unexpected row cannot be distinguished.
   - RLS remains the authoritative security boundary, and no privileged key or unscoped write is present. Nevertheless, select `id`/`user_id` and validate both returned IDs for defense in depth and a clear row-confirmation error.

3. **Contrast and boundary visibility are not covered thoroughly enough after the token changes.**
   - Evidence: [src/components/primitives/InputField.tsx](/D:/eaves-pwa/src/components/primitives/InputField.tsx:35) uses `colors.placeholder` over `colors.inputBackground`, and [src/components/primitives/InputField.tsx](/D:/eaves-pwa/src/components/primitives/InputField.tsx:55) uses `colors.inputBorder` for the 1.5px boundary.
   - Retry/cancel controls also use `colors.border` in [src/components/StyledButton.tsx](/D:/eaves-pwa/src/components/StyledButton.tsx:80) and [app/(app)/settings.tsx](/D:/eaves-pwa/app/(app)/settings.tsx:539).
   - The existing token test validates a limited set of foreground/background pairs but not placeholder text, input-border contrast, control-border contrast, card visibility, or Settings text. Review the actual contrast and use `primaryText` or a stronger border token where text/control boundaries are intentionally visible.

4. **Cypress logout coverage still depends on placeholder credentials and is validation-blocked.**
   - Evidence: [cypress/e2e/login.cy.ts](/D:/eaves-pwa/cypress/e2e/login.cy.ts:8) uses `test@example.com` / `password123`.
   - Replace with a valid test account or environment-backed credentials before running. Do not commit real credentials.

## Optional findings

1. **The profile action sheet behavior should receive explicit Android/web manual verification.**
   - The inline overlay and web dismissal are implemented correctly, but the story's native/web/manual behaviors are still unverified in the work-item evidence.

2. **Name-save success may remain visible longer than useful when the user starts a second edit.**
   - It is hidden by `!hasNameChanges`, which is reasonable. An explicit `nameSaveSuccess=false` on edit could make feedback state more deterministic, but this is UX polish rather than a correctness defect.

## Acceptance coverage

- **Story_001-004:** Own-row service queries and row-confirmed writes are present; stale load/reset protection exists for reads, preference, and image writes. Name-write stale/reset protection is incomplete.
- **Story_005:** Runtime `isStudent` mapping and common item/feed filtering are present, and the home derives all requested sections from the preference.
- **Story_006:** Token APIs and card radius/hairline are present, but exact primary/success values are wrong.
- **Story_007:** Header, 80px square avatar, inline photo sheet, existing testIDs, and native/web back-button branches are present. Keyboard and 13px label acceptance are incomplete.
- **Story_008:** Account details and inline cancellation/confirmation/logout reset behavior are present. Logout errors remain visible and retryable.
- **Story_009:** Compact rows, status feedback, compact Save, and change-aware Enter/save behavior are present.

## Validation status

The development summary states unit, typecheck, build, Cypress, and native/web verification were not run. A code review cannot substitute for those checks. Re-run the smallest relevant suite after fixes, then the full commands listed in the summary.
