# Tasks

## 1. Watchlist Data and API

- [x] 1.1 Add the `watchlist_items` MySQL table with a composite browser/release key and cascading release foreign key; verify the schema contains the uniqueness and cleanup constraints.
- [x] 1.2 Add browser-scoped API operations to list, save, and remove watchlist releases, including UUID validation and duplicate-safe saves; verify repeated and simultaneous save requests create exactly one entry, plus isolation, missing-release, and removal behavior through API requests.

## 2. Browser Identity and Discovery Actions

- [x] 2.1 Generate and persist a browser-specific watchlist identifier and attach it to watchlist API requests; verify the same browser retains its identifier across reloads and a separate browser receives another identifier.
- [x] 2.2 Add save and saved-state controls to release cards; verify a release can be saved from discovery, duplicate saves remain a single entry, and the saved state updates after API responses.

## 3. Watchlist Presentation and Management

- [x] 3.1 Add the responsive horizontal watchlist carousel with accessible scrolling and remove actions; verify saved release cards display current catalog details and can be removed.
- [x] 3.2 Hide the watchlist section when its list is empty and after its final entry is removed; verify deleting a catalog release also removes it from the browser's watchlist and hides the section when appropriate.
- [x] 3.3 Verify the complete watchlist flow in dark and light themes and at desktop and mobile widths, including keyboard operation of save, remove, and carousel controls.
