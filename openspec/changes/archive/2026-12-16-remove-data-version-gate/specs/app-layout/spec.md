# Spec Delta

## REMOVED Requirements

### Requirement: Data version check

**Reason**: the manifest is built into the same bundle as the app, so the two schema versions always match in a deployed build and the screen can never show. a mismatch is a repo mistake, caught by a test instead (see `dictionary-data`, "Dataset manifest").

**Migration**: none for users. a dictionary file with an unexpected shape still shows the inline error with a retry.
