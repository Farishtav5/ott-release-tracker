# Tasks

## 1. Application Foundation

- [x] 1.1 Create the React frontend and Express backend project structure; verify both development entry points are present.
- [x] 1.2 Configure MySQL connectivity and database setup; verify the database is reachable using local configuration and expose a backend health check.

## 2. Release Catalog API

- [x] 2.1 Define the MySQL release record structure for title, image URL, release date, genre, platform, and content type; verify it matches the release card fields.
- [x] 2.2 Add release listing and filtering API behavior for platform, date, title, and genre; verify the API returns matching records from the dataset.
- [x] 2.3 Add admin API operations to create, edit, and remove release records without requiring authentication; verify changes appear in the public release listing.

## 3. Release Tracker Interface

- [x] 3.1 Build responsive release cards with image URL, title, release date, genre, platform, and content type; verify cards adapt to mobile and desktop widths.
- [x] 3.2 Add user-facing filters for platform, release date, title, and genre, including an empty-results state; verify selected filters narrow results.
- [x] 3.3 Build the admin interface for adding, editing, and removing release records, including image URL entry; verify changes are reflected in the release browse view.
- [x] 3.4 Add a fallback for unavailable release artwork; verify the card remains readable when an image cannot load.
