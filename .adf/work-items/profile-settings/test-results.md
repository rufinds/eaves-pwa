# Test Results: profile-settings

## Evidence Status

The pasted evidence is limited to one typecheck run, the Jest run, one web build, one Cypress login run, and manual Android checks on EAS preview build `852f09fb-a1bd-4d4e-a645-be927e32cd55`. No other command or manual-check evidence was provided.

## Totals

- Jest suites: 6 passed, 0 failed
- Jest tests: 41 passed, 0 failed
- Cypress specs: 1 spec passed (login.cy.ts), containing 2 tests passed, 0 failed
- Typecheck: passed with no diagnostics emitted
- Web build: passed and exported `dist`
- Manual Android checks: 15 listed results verified
- Additional manual Android checks: 4 verified
- Manual web checks outside Cypress: not verified

## Automated Test Evidence

| Check | Result | Evidence |
|---|---|---|
| `npm run typecheck` | Passed | `tsc --noEmit` completed with no diagnostics |
| `npx jest --ci` | Passed | 6 suites passed; 41 tests passed; 0 failed |
| `npm run build:web` | Passed | Expo exported 9 static routes to `dist` |
| Cypress login flow | Passed | 1 spec (login.cy.ts) passed, containing 2 tests passed, 0 failed, 30 seconds |

## Cypress Coverage

`login.cy.ts` asserts:
- The login form renders.
- After login, the home screen shows the Settings button and no logout button.
- Settings shows the ACCOUNT section, the signed-in email, and the app version from `app.json`.
- Save names remains disabled for a whitespace-only change, becomes enabled when a name changes, and becomes disabled again when restored.
- The photo action sheet opens with "Take photo" and "Choose from library" visible and closes with Cancel.
- Logout cancellation keeps the user on `/settings`; logout confirmation lands on `/login`.

## Failures and Defects

- No automated failures were reported in the pasted evidence.
- No defects were reported from the manual Android checks.

## Manual Android Device Checks

Build: EAS preview `852f09fb-a1bd-4d4e-a645-be927e32cd55`

| Check | Result |
|---|---|
| Demo-account login | Verified |
| Native back arrow in Settings | Verified |
| Native back arrow on the detail page | Verified |
| Name change and save with the keyboard open | Verified |
| Empty-name rejection | Verified |
| Photo selection from the photo library | Verified |
| Photo capture with the camera | Verified |
| Permission denial feedback and subsequent permission grant | Verified |
| Profile photo remains after closing and reopening the app | Verified |
| Student-events switch off hides "Fred Gata" and "Welkom Terug" in every home section | Verified |
| Student-events switch on restores "Fred Gata" and "Welkom Terug" | Verified |
| Logout cancellation | Verified |
| Logout confirmation | Verified |
| Icons visible | Verified |
| Colors readable | Verified |

## Additional Manual Android Checks

Build: EAS preview `852f09fb-a1bd-4d4e-a645-be927e32cd55`

| Check | Result |
|---|---|
| Student-events switch tapped with the keyboard open | Verified |
| Save names tapped with the keyboard open | Verified |
| Photo action sheet dismissed with Cancel | Verified |
| Photo action sheet dismissed with the backdrop | Verified |

## Manual Checks Not Verified

- Native Settings header tint beyond the stated native back-arrow check
- Web Settings layout
- Any device or browser checks not listed above

## Residual Risks

- Web behavior outside the passing Cypress login flow was not separately verified.

## Next Action

No corrective action is indicated by the pasted evidence. New evidence is needed only for manual checks not listed above.
