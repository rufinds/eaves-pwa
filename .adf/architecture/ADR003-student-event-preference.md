# ADR003 - Student Event Filtering

**Status:** Accepted

**Context:** `show_student_events` controls both table-backed and materialized-view-backed event lists. The app maps those sources to `Item`.

**Decision:** Add runtime-mapped `isStudent: boolean` to `Item` and filter all item/feed arrays from the loaded profile preference state. Default to true until a successful preference load confirms otherwise.

**Rationale:** Filtering at the common mapped-item boundary covers every event list consistently without changing database data or introducing separate filtering paths.

**Consequences:** The profile store is read by item/feed state or a shared selector. Preference changes must trigger immediate refiltering of currently loaded lists and apply after reload.
