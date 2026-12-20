# Spec Delta

## ADDED Requirements

### Requirement: Dump fetch

The fetch step SHALL download kaikki's raw wiktextract dump of english wiktionary and keep only the entries for the chosen languages (today arabic, `lang_code` `ar`), writing them to the local dump the build reads, with a sidecar holding the data version taken from the download's `Last-Modified` date. It SHALL write nothing but the filtered dump and its sidecar.

#### Scenario: arabic entries kept
- **WHEN** the dump is fetched
- **THEN** the local dump holds every arabic entry of the raw dump, in the raw dump's order, and no entry of another language

#### Scenario: same data as the per-language file
- **WHEN** the build runs on a dump fetched this way and on the per-language file from the same extract date
- **THEN** the generated files are byte-identical

#### Scenario: data version from the download date
- **WHEN** the download's `Last-Modified` header is `Fri, 30 Oct 2026 20:48:24 GMT`
- **THEN** the sidecar's data version is `2026.10.30`

### Requirement: Dump fetch errors

The fetch step SHALL stop with a clear error, and leave any existing dump and sidecar as they were, when the download fails, has no usable date, is not valid gzip, or holds no entries for the chosen languages.

#### Scenario: download fails
- **WHEN** the server answers with an error status or the connection drops part way
- **THEN** fetch stops with an error naming the url, and the previous dump and sidecar are unchanged

#### Scenario: no arabic entries
- **WHEN** the download completes but holds no arabic entries
- **THEN** fetch stops with an error saying no entries were found for the language, and writes no empty dump

#### Scenario: no date
- **WHEN** the download has no `Last-Modified` header, or one that is not a date
- **THEN** fetch stops with an error saying the dump date is unknown, before writing anything
