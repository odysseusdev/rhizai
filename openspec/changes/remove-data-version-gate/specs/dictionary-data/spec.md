# Spec Delta

## MODIFIED Requirements

### Requirement: Dataset manifest

The build SHALL emit a manifest with the dictionary data version (the dump date, e.g. `2026.10.30`), the pipeline version, the schema version, the data source and its licence. it SHALL NOT contain a build time, so rebuilds stay identical. the committed dataset's schema version SHALL match the one the code expects, checked by the tests rather than at runtime.

#### Scenario: manifest present
- **WHEN** the dataset is built
- **THEN** a manifest with all of those fields ships alongside it

#### Scenario: schema the app does not understand
- **WHEN** the committed manifest's schema version is not the one the code expects
- **THEN** the tests fail, naming both versions, so the mismatch cannot be deployed
