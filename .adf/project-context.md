# Project Context

## Business Context

- Eaves is a social nightlife and event discovery app for Leuven.
- The primary audience is students and young people who want to find events tonight or this weekend and see which friends are attending.
- The secondary audience is young professionals and local residents.
- Venues, organizers, and artists are supply-side participants.
- The earlier PWA work is the baseline for this repository.
- The current assignment is a native Android app built as an APK with EAS using the `preview` profile.
- The Android application ID is `be.eaves.exam`.
- A separate production app is out of scope.
- Assignment scope: demo-account login, a settings/profile screen, at least one native feature (profile photo via camera or photo library), and a consistent UI.

## Functional Context

- The app provides event discovery sections for tonight, personalized recommendations, upcoming events, friends, followed sources, and artists to watch.
- Event details include cover and category information, schedule, location, pricing, age limits, tickets, social proof, RSVP, lineup, quick actions, venue, organizer, nearby places, and similar events.
- Authentication is email/password through Supabase Auth.
- Personalised sections require an account with friends and follows.
- A demo account is documented in `README.md` for preview use.
- The settings/profile experience must support the native profile-photo workflow.
- Native session storage uses AsyncStorage; web session storage uses localStorage.
- The PWA baseline includes a web manifest, icons, service-worker shell caching, offline fallback, and static-host routing.

## Technical Context

- Framework: Expo SDK 52 with Expo Router 4 and React Native Web.
- Language: TypeScript in strict mode.
- State: Zustand stores for authentication, items, feed, and event social state.
- Backend: hosted Supabase PostgreSQL and Supabase Auth.
- Data access: `@supabase/supabase-js`; Supabase access is client-side with the public anon key.
- Data security: Supabase Row Level Security controls read and write access. Service-role credentials must not be added to this project.
- Native runtime: Android APK built through EAS.
- Web runtime: baseline static export for PWA hosting.
- Styling: shared design tokens and component primitives in `src/theme` and `src/components`; screens compose components rather than owning styling rules.
- Build configuration lives in `app.json` and `eas.json`.
- Runtime configuration: `EXPO_PUBLIC_SUPABASE_URL` and `EXPO_PUBLIC_SUPABASE_ANON_KEY` are public environment variables provided through EAS for the `preview` environment and through a local `.env`.
- Type safety: strict TypeScript with runtime row guards and explicit mapping of validated rows to application types.
- Aliases: `@/*` maps to `./src/*`.
- Project structure:
  - `app/`: Expo Router pages and layouts.
  - `public/`: PWA manifest, service worker, icons, and static-host redirects.
  - `src/components/`: UI components, including home and event-detail sections.
  - `src/services/`: Supabase client and domain services.
  - `src/state/`: Zustand stores.
  - `src/theme/`: design tokens and shared styles.
  - `src/types/`: application types.
  - `src/utils/`: guards and domain helpers.

## Development and Validation

- Install dependencies with `npm install`.
- Copy `.env.example` to `.env` and provide preview Supabase public configuration for local development.
- Development: `npm run start` or `npm run web`.
- Type checking: `npm run typecheck`.
- Web build: `npm run build:web`.
- Android preview APK build: `eas build -p android --profile preview`.
- Storybook: `npm run storybook`.
- Browser tests: `npm run cypress:open` or `npm run cypress:run`.
- Testing coverage: Cypress for web behavior and Storybook for component documentation exist.
- There is no unit-test framework for native code yet.
- Web static output is written to `dist/`; PWA deployment is designed for static hosts such as Cloudflare Pages or Netlify.

## Known Project References

- Product and setup overview: `README.md`
- Environment variable names: `.env.example`
- TypeScript configuration: `tsconfig.json`
- Supabase client setup: `src/services/supabase.ts`
