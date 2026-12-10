# Design

## Context

The React client currently browses releases from an Express API backed by a MySQL `releases` table. There is no user account or identity service. See [proposal.md](proposal.md) for the motivation and [the specs](specs/) for required behavior.

## Goals / Non-Goals

**Goals:**
- Isolate saved release membership by a stable identifier generated and retained by each browser.
- Keep catalog release details authoritative in the existing `releases` table.
- Make duplicate saves idempotent and remove saved rows automatically when an administrator deletes a release.
- Add a horizontally browsable watchlist without a new frontend dependency.

**Non-Goals:**
- Accounts, authentication, recovery, or synchronization between browsers and devices.
- User-created multiple/named lists or editing catalog release details from the watchlist.

## Decisions

- **One implicit list per browser:** Generate a UUID in the client and store it in `localStorage`; create the list implicitly when its first release is saved. This avoids a separate parent `watchlists` table because there is no list name or other list-level metadata. A dedicated `watchlist_items` table is sufficient. A session-only identifier was considered but would lose the list when the browser session ends; account-based ownership is out of scope.
- **Relational item model:** Add `watchlist_items` with `browser_id`, `release_id`, and `created_at`. Use `(browser_id, release_id)` as the composite primary key and reference `releases(id)` with `ON DELETE CASCADE`. The database key is the final guard against duplicate entries, including concurrent requests; the client should also disable or reflect the save action while a request is pending. The browser identifier column should use a fixed UUID representation and indexed comparison.
- **Browser identity on API requests:** Send the identifier in an `X-Watchlist-ID` header for watchlist list/add/remove endpoints. Validate its UUID format server-side and scope every query by it. Missing or malformed identifiers receive a client error. The identifier is an anonymous partition key, not authentication; it is not a substitute for authorization for sensitive data.
- **Idempotent save and direct removal:** Add an entry with an insert that ignores a duplicate composite key, returning the current saved state. Remove by release ID scoped to the browser identifier. List by joining `watchlist_items` to `releases`, so cards always use current catalog details and saved releases remain visible even after their release date passes.
- **Responsive carousel:** Render saved releases in a horizontal scroll container using the existing release card presentation, with visible save/remove state and accessible scroll controls. Native scrolling avoids adding a carousel dependency and works on touch screens; controls provide a discoverable option on desktop and keyboard navigation remains available.
- **Empty state and deletion behavior:** Do not create an empty parent row. The client renders the section only when the API returns at least one saved release. The foreign key cascade removes entries for catalog releases deleted by an administrator, after which the section hides if no entries remain.

## Risks / Trade-offs

- **Clearing browser storage or switching browsers makes the existing list unavailable to the user** → Explain that the list is browser-specific; account-based recovery and sync can be added in a later change.
- **Anyone who obtains a browser identifier could act as that browser's anonymous list** → Treat it only as a partition key, avoid logging it, validate input, and do not store sensitive user data in watchlists.
- **Anonymous identifiers do not prove a person owns a browser** → Keep watchlist operations limited to adding and removing catalog references; do not use this mechanism for privileged operations.
- **A future migration to account ownership changes the data model** → Keep the ownership key isolated in the watchlist table so a later migration can associate browser lists with accounts.

## Migration Plan

1. Create `watchlist_items` with the composite key and release foreign key using the project's schema setup/migration approach; existing release rows require no changes.
2. Deploy the API endpoints and client together. Existing clients that do not send a watchlist identifier continue using the existing release endpoints.
3. For rollback, stop serving the new UI and endpoints while leaving the table in place to preserve saved items. Drop the table only if permanent deletion of watchlist data is intended.
