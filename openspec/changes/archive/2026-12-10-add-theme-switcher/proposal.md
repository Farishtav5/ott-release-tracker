# Proposal

## Why

The release tracker currently uses a dark-only interface, which does not suit every user's viewing preference. Add a clear theme control so users can switch between dark and light appearances while keeping release information easy to read.

## What Changes

- Add a visible dark/light theme control to the application UI.
- Apply the selected theme consistently to discovery and catalog-management views.
- Remember the user's selected theme across page reloads.
- Maintain readable text, controls, release cards, and status messages in both themes.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `release-discovery`: Users can choose and retain a dark or light theme, and all release-tracker views remain readable in either theme.

## Impact

- React UI navigation and theme state.
- CSS color tokens and component styling across browse, filters, cards, and admin views.
- Browser-local storage for the user's theme preference.
- No backend API or database changes.
