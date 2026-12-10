# Spec Delta

## ADDED Requirements

### Requirement: Select and retain a theme
The system SHALL provide a visible control for switching between dark and light themes and SHALL remember the user's selection across page reloads.

#### Scenario: Switch themes
- **WHEN** a user selects the other theme from the visible control
- **THEN** the application immediately displays the selected theme

#### Scenario: Restore the selected theme
- **WHEN** a user reloads the application after choosing a theme
- **THEN** the application opens using the previously selected theme

### Requirement: Keep the interface readable in both themes
The system SHALL maintain readable text, controls, release cards, and status messages in dark and light themes across discovery and catalog-management views.

#### Scenario: Use the discovery view in either theme
- **WHEN** a user views release cards and filters in either theme
- **THEN** titles, release details, filter controls, and status messages remain distinguishable from their backgrounds

#### Scenario: Use the catalog-management view in either theme
- **WHEN** a user manages releases in either theme
- **THEN** form labels, inputs, catalog entries, and actions remain distinguishable from their backgrounds
