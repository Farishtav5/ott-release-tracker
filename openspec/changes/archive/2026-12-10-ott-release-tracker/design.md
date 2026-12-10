# Design

## Context

The project is greenfield. The product behavior is described in [proposal.md](proposal.md) and [specs/release-discovery/spec.md](specs/release-discovery/spec.md). The confirmed stack is React, Node.js with Express, and MySQL.

## Goals / Non-Goals

**Goals:**
- Keep the public release browsing experience in a responsive React single-page application.
- Use an Express API to provide release data to the frontend and support dataset maintenance in an admin interface.
- Store the application-managed release catalog in MySQL.

**Non-Goals:**
- Integrate with external streaming catalogs or third-party release APIs.
- Add user-specific watchlists or recommendations in this change.

## Decisions

- **React frontend:** Use React for the public SPA and admin interface, keeping both experiences in the selected frontend stack.
- **Node.js and Express backend:** Use an Express API as the boundary between the frontend and MySQL. This keeps database access on the server and provides one place for release browsing and administrative operations.
- **MySQL catalog:** Store release records in MySQL so the application can manage its own structured dataset. Records need the fields required by the release cards: title, artwork, release date, genre, platform, and content type.
- **Admin-managed data:** Provide an admin interface for adding, editing, and removing release records. Defer authentication to a later phase; the initial version will not require login.
- **Artwork references:** Store an image URL with each release instead of uploading image files through the application.

## Risks / Trade-offs

- **Release data can become stale** -> The admin interface gives maintainers a direct way to keep dates and platform availability current.
- **Without authentication, anyone who can reach the admin interface can change the catalog** -> Accept this for the initial version and add authentication in a later phase.
- **Artwork URLs may be unavailable or inconsistent** -> Show a neutral fallback when a release image cannot be loaded.
