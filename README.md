<div align="center">
  <img src="assets/icon.png" alt="Eaves logo" width="120" />
  <h1>Eaves</h1>
  <p><strong>What happens in Leuven?</strong> The nightlife and event discovery app for Leuven. This repository contains the native Android build and the web (PWA) version of the same code.</p>
</div>

| | |
|---|---|
| **Android app (APK)** | `https://expo.dev/accounts/rufinds/projects/eaves-pwa/builds/852f09fb-a1bd-4d4e-a645-be927e32cd55` (EAS build `852f09fb-a1bd-4d4e-a645-be927e32cd55`) |
| **Repository** | https://github.com/rufinds/eaves-pwa |
| **Demo login** | email: `demo.jules@eaves-preview.local` · password: `EavesDemo2026!` |
| **Public PWA (previous assignment)** | https://eaves-pwa.pages.dev |
| **Course** | Mobile Applications — native app assignment |

> The demo account is a basic user on the *preview* Supabase project.

---

## Table of contents

1. [About the project](#about-the-project)
2. [Install and log in](#install-and-log-in)
3. [Native feature: camera and photo library](#native-feature-camera-and-photo-library)
4. [Assignment requirements](#assignment-requirements)
5. [Screens](#screens)
6. [Tech stack](#tech-stack)
7. [Development process (ADF)](#development-process-adf)
8. [Getting started](#getting-started)
9. [Tests](#tests)
10. [PWA details](#pwa-details)
11. [Database](#database)
12. [Project structure](#project-structure)
13. [Deploying](#deploying)
14. [Known limitations](#known-limitations)
15. [App idea](#app-idea) — target audience, roadmap, competitors

---

## About the project

Eaves helps students and young people in Leuven find out what is happening tonight and this weekend, and see what their friends are going to. The native iOS/Android app is live in the stores. This repository started as a **Progressive Web App** companion (Expo Router + React Native Web, static export) and was extended for this assignment into a **native Android app** with a camera / photo-library feature and a settings screen. The look and feel (colors, cards, chips, typography) follows the native Eaves app.

You can install the Android APK, or open the web version in any browser. Both log in, browse upcoming events, open an event and RSVP. The web version can also be installed to the home screen.

## Install and log in

1. Download the APK: `https://expo.dev/accounts/rufinds/projects/eaves-pwa/builds/852f09fb-a1bd-4d4e-a645-be927e32cd55`
2. Open the file on an Android phone and allow "install from unknown sources" when asked. The app id is `be.eaves.exam`.
3. Log in with the demo account from the table above. Signup is out of scope for this assignment.

The app does not run in Expo Go (SDK 52 and a native image-picker module). Use the APK or a development build.

## Native feature: camera and photo library

**What it is:** the user sets a profile picture with the device **camera** or the **photo library** (`expo-image-picker`). The app asks for the native permission, validates the image (JPEG, PNG or WebP, at most 5 MB), uploads it to Supabase Storage (`profile_images/<user id>/<unique name>`) and saves the public URL on the user's own profile row.

**How to test it on the phone:**

1. Log in and tap the settings icon (top right of the home screen).
2. Tap the profile picture (the square avatar with the red **+**).
3. Choose **Take photo**. Deny the permission once: a clear message is shown. Then allow it and take a photo. The new picture is shown after the upload.
4. Tap the avatar again and choose **Choose from library**. Pick a JPEG, PNG or WebP image. A GIF or a file over 5 MB is rejected with a message.
5. Close the app completely and reopen it: the picture is still there.

Failures are reported honestly: an upload failure and a profile-update failure are different messages, and the picture is only shown as saved after the database update is confirmed.

## Assignment requirements

| # | Requirement | Where / how |
|---|---|---|
| 1 | Working application | APK above; also `npm run web` |
| 2 | Login functionality | Demo account above, Supabase Auth |
| 3 | Committed ADF and agents | `.github/agents/`, `.github/skills/`, `.adf/` (see [Development process](#development-process-adf)) |
| 4–6 | Features, develop, test | Work item `profile-settings`: stories, development summary, code review, test results, documentation |
| 7 | At least one native feature | Camera / photo library ([how to test](#native-feature-camera-and-photo-library)) |
| 8 | Camera / photo upload | Settings → profile picture |
| 15 | Consistent UX and UI | Shared design tokens (`src/theme/tokens.ts`) and primitives (`src/components/primitives`) |
| 16 | Settings screen to change settings and profile | Settings: names, photo, "Show student events" switch, account details, log out |

I chose one native feature (camera / photo upload). Notifications, Bluetooth, biometrics, GPS and contacts / calendar are not implemented.

## Screens

| Screen | Route | What it shows |
|---|---|---|
| **Home** | `/` | Greeting and these sections: **Tonight** (live events are marked), **For you** (ranked on friends, follows and genres), **Coming Up**, **Friends** (full event cards), **From following** and **Artists to watch** |
| **Event detail** | `/details/[id]` | Cover, type and genre chips, start and end, location, price, age limit, ticket button, going/interested counts, friends attending, **RSVP** (going / interested), a **Lineup** tab, quick actions (calendar, directions, share), venue, organizer, nearby places and similar events |
| **Settings** | `/settings` | Profile picture (camera or library), first and last name, **Show student events** switch, account section (email, app version) and log out with confirmation |
| Login (extra) | `/login` | Email/password login through Supabase Auth |

The personalised sections need an account with friends and follows. The demo account has them, so every section is filled. When **Show student events** is switched off, student events disappear from every home section without refetching.

## Tech stack

- Expo SDK 52, Expo Router 4, React Native 0.76, React Native Web (static web export), `expo-image-picker`
- TypeScript in strict mode; database rows are validated at runtime with type guards instead of casts
- Zustand for state (`auth`, `items`, `feed`, `event social`, `profile`)
- Supabase (hosted PostgreSQL + Auth + Storage) through `@supabase/supabase-js`
- Jest (`jest-expo`) for unit tests, Cypress for the web end-to-end test
- EAS Build for the Android APK
- Design tokens and styling live in `src/theme` and in the components; screens only compose components

## Development process (ADF)

The ADF Core agents live in `.github/agents/`; their outputs for this work item are in `.adf/`.

```
.github/agents/            ADF agents (context, analysis, architecture, story-writer,
                           development, code-reviewer, testing, documenter)
.adf/project-context.md    project context
.adf/architecture/         architecture.md, ADR001-ADR003, C4 container diagram (drawio)
.adf/work-items/profile-settings/
  analysis.md              requirements and risks
  stories.md               stories 001-009 with acceptance criteria
  story-execution-tracker.md
  development-summary.md   what was built per story
  code-review.md           review findings
  test-results.md          evidence from the automated and manual tests
  documentation.md         documentation of the work item
```

Pipeline: context → analysis → architecture → story-writer → development → code-reviewer → testing → documenter. I reviewed every agent output before the next step. Stories 006–009 were added after the first implementation to align the UI and brand colors with the production look; story 009 intentionally supersedes some token values from story 006. The code-review findings were fixed afterwards (see `development-summary.md`).

## Getting started

```bash
npm install
cp .env.example .env     # fill in the Supabase URL and anon key
npm run web              # dev server
npm run typecheck        # tsc --noEmit
npm test                 # Jest unit tests
npm run build:web        # static export to ./dist
npm run serve:web        # serve ./dist locally
```

The environment variables are public by design (`EXPO_PUBLIC_*`) and must point to the **preview** Supabase project. They are inlined at build time, so set them in your hosting provider or in EAS before building. Never put a service-role key in this project.

Android build (needs an Expo account; the variables are stored as EAS environment variables for the `preview` environment):

```bash
eas build -p android --profile preview
```

## Tests

| Test | Command | Result when submitted |
|---|---|---|
| TypeScript | `npm run typecheck` | no diagnostics |
| Unit tests | `npm test` | 6 suites, 41 tests passed |
| Web build | `npm run build:web` | exported 9 static routes |
| End-to-end (web) | `npm run cypress:run -- --spec cypress/e2e/login.cy.ts` | 1 spec, 2 tests passed |
| Manual, Android | see `.adf/work-items/profile-settings/test-results.md` | checked on EAS build `852f09fb-…` |

For Cypress, copy `cypress.env.example.json` to `cypress.env.json` (ignored by git) and fill in `TEST_EMAIL` and `TEST_PASSWORD` of a valid test account, then start `npm run web` in another terminal.

## PWA details

| Requirement | Where |
|---|---|
| Web app manifest (name, standalone display, theme color, icons incl. maskable) | `public/manifest.json` |
| Service worker (cached app shell, offline fallback for pages) | `public/sw.js` |
| Manifest link, theme color, iOS standalone tags, service worker registration | `app/+html.tsx` |
| Icons 192 / 512 / maskable / Apple touch icon | `public/icons/` |
| Single-page routing for event ids on static hosting | `public/_redirects` |

The service worker only registers over HTTPS, so local development is never cached. Cross-origin requests (Supabase API, event images) are never intercepted.

To check it: open the deployed URL in Chrome → DevTools → *Application* → *Manifest* / *Service Workers*, or run a Lighthouse PWA audit. The browser shows an *Install* option once the manifest and service worker are valid.

## Database

The app reads from a hosted Supabase (PostgreSQL) project, the Eaves **preview** database.

- **Security:** access is controlled by Row Level Security. The app only uses the public anon key. Without an account only public events are readable; with an account RLS also decides which friends, follows and RSVPs are visible, and a user can only create, change or delete their own RSVP.
- **Profile and settings:** a user can only update their own `users` row and their own `user_ui_preferences` row. Profile pictures go to the `profile_images` Storage bucket (public, 5 MB, JPEG/PNG/WebP), where the policy requires the first folder to equal the user's id.
- **Student events:** `events.is_student` is validated at runtime and filtered with the user's `show_student_events` preference.
- **For you ranking:** `src/services/feedService.ts` scores events like the Eaves API does (friends' RSVPs, followed venues and organizers, genre overlap, popularity).
- **Typing without casts:** rows are validated at runtime with small type guards (`src/utils/guards.ts`) and mapped to the `Item` type in `src/services/itemMapper.ts`.

## Project structure

```
app/                      Expo Router routes
  _layout.tsx             root layout, starts the auth listener
  +html.tsx               HTML shell (PWA tags, service worker registration)
  login.tsx               login screen
  (app)/                  authenticated area
    _layout.tsx           auth guard + navigation options
    index.tsx             HomeScreen
    details/[id].tsx      EventDetailScreen
    settings.tsx          SettingsScreen (profile, photo, preference, account)
public/                   manifest, service worker, icons, _redirects
src/
  components/             ItemCard, CompactItemCard, TonightCard, EventRow, ArtistCard, ...
    home/                 HomeHeader, TonightSection, ForYouSection, ComingUpSection, FriendsSection, FollowingSection, ArtistsSection
    detail/               EventInfoBlock, EventTabs, SocialProof, RsvpActions, LineupTab, LineupSlotCard, VenueCard, OrganizerSection, NearbyPlaces, SimilarEvents
    primitives/           Text, Stack, Row, Card, Screen, Tag, SettingsRow, InlineStatus, ...
  services/               supabase client, auth, items, feed, social, rsvp, lineup, artists, profile
  state/                  zustand stores (auth, items, feed, event social, profile)
  theme/                  design tokens + shared spacing styles
  types/                  Item, Social, User
  utils/                  type guards, date / price formatting, tonight / live logic, lineup grouping, student-event filter
cypress/                  end-to-end test
.github/agents/           ADF agents
.adf/                     ADF context, architecture and work-item documents
app.json, eas.json        app identity and EAS build profiles
```

## Deploying

Any static host works for the web version. For Cloudflare Pages or Netlify:

- Build command: `npx expo export -p web`
- Output directory: `dist`
- Environment variables: `EXPO_PUBLIC_SUPABASE_URL`, `EXPO_PUBLIC_SUPABASE_ANON_KEY`

Use a subdomain (for example `pwa.eaves.be`) so the main website and its app-link files stay untouched.

## Known limitations

- English only and dark theme only.
- Android only; no iOS build was made.
- One native feature (camera / photo library); no notifications, Bluetooth, biometrics, GPS or contacts / calendar.
- The public PWA at the link above is the version from the previous assignment and was not redeployed.
- Web behavior beyond the Cypress login flow was not separately verified (see `test-results.md`).

---

## App idea

### Target audience

- **Primary:** students in Leuven (KU Leuven, UCLL) who go out regularly and mostly find events through Instagram stories, Facebook events and word of mouth.
- **Secondary:** young professionals and locals who want a quick overview of what is on.
- **Supply side:** organizers, venues and artists who want their events found by exactly this audience.

### What are we building? Roadmap

1. **Live today:** iOS and Android app with event discovery, friends' RSVPs, follows, lineups and profiles for attendees, artists, organizers and venue owners.
2. **Previous assignment:** an installable PWA with login, a personalised home (for you, friends, following, artists), event detail with RSVP, friends attending and lineup, so Eaves works from any browser without installing from a store.
3. **This assignment:** a native Android build of the same code with a camera / photo-library feature and a settings screen (profile, student-events preference, account).
4. **Next:** search and filters (date, genre, price), following venues and artists, shareable event links with previews, push notifications, more cities beyond Leuven and a self-service tool for organizers to publish events.

### Competitors

| Competitor | What it does well | Where Eaves differs |
|---|---|---|
| Facebook Events | Huge reach, organizers already post there | Weak discovery and algorithm, declining student use |
| Instagram | Where events are announced visually | Not built for events: no agenda, no filters, posts disappear |
| UiTinVlaanderen | Official, broad Flemish event database | Not social and not focused on nightlife |
| Dice / Resident Advisor | Strong for ticketed club and concert events | Ticketing focus, little local student scene, no friends layer |

**Differentiator:** a social layer for a single city. You see which of your friends are going, and the content is curated for Leuven nightlife.