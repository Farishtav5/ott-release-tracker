# Proposal

## Why

People need a place to save releases they want to follow and return to while browsing the tracker. A browser-specific watchlist adds this personal discovery feature without introducing accounts or authentication.

## What Changes

- Add a personal watchlist associated with an anonymous identifier stored by the browser.
- Let users save a release from discovery cards, view saved releases in a responsive horizontal carousel, and remove releases from the list.
- Hide the watchlist section when it has no saved releases and ensure repeated or concurrent save attempts cannot add the same release more than once to the same browser's list.
- Store watchlist entries in a separate MySQL table related to releases, and provide API operations to list, add, and remove entries.
- Keep watchlists isolated per browser; signing in and synchronizing across browsers or devices are out of scope.

## Capabilities

### New Capabilities

- `browser-watchlist`: Maintain and browse a browser-specific collection of saved releases.

### Modified Capabilities

- `release-discovery`: Allow users to add a release to their watchlist from its discovery card.

## Impact

- MySQL: add a watchlist-items table with a unique browser identifier and release pair, and a foreign key to releases.
- Express API: add browser-scoped watchlist listing, add, and remove operations.
- React SPA: add save controls to release cards and a responsive watchlist section that is hidden when empty.
- Browser storage: persist a generated anonymous browser identifier; clearing browser storage or using another browser/device results in a separate watchlist.
