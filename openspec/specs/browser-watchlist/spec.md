# browser-watchlist Specification

## Purpose

This capability lets a person save releases in a watchlist tied to the current browser, so the collection remains available on return visits without requiring an account.

## Requirements

### Requirement: Keep a watchlist for each browser
The system SHALL keep each browser's saved releases separate and retain that browser's list across visits while its browser identifier remains available.

#### Scenario: Return to a saved watchlist
- **WHEN** a user revisits the tracker in the same browser with its saved identifier
- **THEN** the system displays the releases previously saved by that browser

#### Scenario: Use a different browser
- **WHEN** a user opens the tracker in a browser without the first browser's identifier
- **THEN** the system shows that browser's separate watchlist

### Requirement: Save and remove releases from a watchlist
The system SHALL let users add catalog releases to their browser's watchlist and remove saved releases from it without changing the catalog release.

#### Scenario: Save a release
- **WHEN** a user saves a release from discovery
- **THEN** the release is added to that browser's watchlist

#### Scenario: Avoid duplicate saved releases
- **WHEN** a user tries to save a release already in that browser's watchlist
- **THEN** the watchlist continues to contain only one entry for that release

#### Scenario: Handle simultaneous save attempts
- **WHEN** the same release is saved more than once for a browser at the same time
- **THEN** the watchlist contains exactly one entry for that release

#### Scenario: Remove a saved release
- **WHEN** a user removes a release from the watchlist
- **THEN** that release no longer appears in that browser's watchlist

### Requirement: Show the watchlist only when it contains releases
The system SHALL display saved releases in a responsive horizontal carousel and SHALL hide the watchlist section when the browser has no saved releases.

#### Scenario: Browse saved releases
- **WHEN** the browser's watchlist contains one or more releases
- **THEN** the system displays those releases in a usable horizontal collection on desktop and mobile screens

#### Scenario: Empty watchlist
- **WHEN** the browser's watchlist contains no releases
- **THEN** the system does not display the watchlist section
