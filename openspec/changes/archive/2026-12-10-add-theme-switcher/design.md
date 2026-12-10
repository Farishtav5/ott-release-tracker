# Design

## Context

The app is a React SPA with browse and catalog-management views. Its current stylesheet uses a mix of root-level colors and hard-coded dark colors. See [proposal.md](proposal.md) for motivation and [specs/release-discovery/spec.md](specs/release-discovery/spec.md) for behavior.

## Goals / Non-Goals

**Goals:**
- Make theme changes apply consistently across the header, discovery view, filters, cards, admin forms, and status states.
- Keep release artwork visually unchanged while adapting surrounding interface surfaces and text.
- Retain the user's choice on the same browser across reloads.

**Non-Goals:**
- Add automatic system-theme detection or additional theme variants.
- Change release data, API behavior, or database schema.

## Decisions

- **Use a root theme attribute and semantic CSS variables:** Set a `data-theme` value on the document root and define dark and light values for shared surface, text, muted text, border, input, and accent tokens. This centralizes theme differences and covers both React views without duplicating components.
- **Keep dark as the default and persist explicit choices in local storage:** Load a valid saved `dark` or `light` value on startup; use dark when no valid choice exists. This preserves the app's current appearance for first-time visitors while honoring a returning user's selection.
- **Place an accessible toggle in the shared header:** Keep the control visible from both discovery and catalog management. Give it an accessible name and expose its current state to assistive technology.
- **Preserve contrast and image appearance:** Review text and controls against both palettes, including muted labels, dates, status notices, and focus indicators. Keep release artwork unfiltered; theme the card surface and overlays around it. Use WCAG AA contrast as the implementation target for text and interactive controls.

## Risks / Trade-offs

- **Hard-coded colors could leave parts of the app in dark mode** -> Replace color literals for interface surfaces and text with semantic tokens, then review all views in both themes.
- **A saved preference may be unavailable or invalid** -> Accept only the supported theme values and fall back to dark.
- **A theme palette may reduce readability for some states** -> Check normal, hover, focus, disabled, and status states against the contrast target in both palettes.

## Migration Plan

No data migration is needed. Existing users see the current dark appearance until they choose a theme; that choice is then stored locally for future visits.
