# ADR001 - Profile Domain and Screen Boundaries

**Status:** Accepted

**Context:** Profile settings require user-row reads/updates, preference updates, and native image handling. Existing patterns separate Supabase domain services from Zustand stores and Expo Router screens.

**Decision:** Add an authenticated `settings/profile` route, a dedicated profile domain service, and a dedicated Zustand profile/preferences store. Reuse auth state only as the source of the current user ID.

**Rationale:** This preserves the current architecture, keeps Supabase and image operations out of UI components, and gives save and loading state one owner.

**Consequences:** The home header and authenticated stack gain navigation integration. No custom API or auth model is added.

