# root-and-pattern-inference Specification

## Purpose

defines where each word's root and pattern come from, when a root may be inferred by rule instead of taken from wiktionary, and the accuracy bar and check that stop weak inference reaching the app.

## Requirements

### Requirement: Explicit roots take priority

The build SHALL use a root stated by wiktionary for a word whenever one exists, and SHALL NOT replace it with an inferred root.

#### Scenario: wiktionary states a root
- **WHEN** a lemma carries a root in the source data
- **THEN** that root is used and marked explicit, even if a rule would infer a different one

### Requirement: Root provenance

Every root assigned to a word SHALL record whether it is explicit or inferred and, if inferred, which method produced it.

#### Scenario: inferred root is labelled
- **WHEN** a root is produced by a rule
- **THEN** the word's data marks it inferred and names the method

#### Scenario: explicit root is labelled
- **WHEN** a root comes from wiktionary
- **THEN** the word's data marks it explicit

### Requirement: Permitted inference methods

The build SHALL infer roots only by these methods: verb form rules for forms I to X, inheritance from the verb named in a verbal noun or participle, noun pattern matching, filling a single weak letter with the option whose root is attested elsewhere (verb forms II to X), and reading a form I verb's weak letter from a clear ū or ī in its non-past.

#### Scenario: verb from its form
- **WHEN** a verb lemma has no root and its form and spelling match a form rule with three clear radicals
- **THEN** a root is inferred by the verb form method

#### Scenario: verbal noun inherits
- **WHEN** a noun is described as the verbal noun or participle of a verb that has a root
- **THEN** it inherits that root, marked inferred

#### Scenario: form I weak letter from the non-past
- **WHEN** a form I verb has one hidden weak letter and its non-past shows a و after a damma or a ي after a kasra
- **THEN** that letter fills the slot, by the clear-vowel method

#### Scenario: method not on the list
- **WHEN** a word has no root and no listed method applies
- **THEN** it is left without a root

### Requirement: Accuracy bar

Each inference method SHALL score at least 95% against lemmas that already have an explicit root, and each noun pattern SHALL score at least 90% on at least 8 checkable examples, or it is not used.

#### Scenario: pattern below the bar
- **WHEN** a noun pattern scores under 90%, or has fewer than 8 checkable examples
- **THEN** it is not used to infer roots

#### Scenario: method below the bar
- **WHEN** a whole method scores under 95%
- **THEN** it is not used to infer roots

### Requirement: Accuracy check on every build

The build SHALL rescore every enabled method against the explicit roots on each run, print the scores, and fail if any enabled method is below its bar.

#### Scenario: all methods pass
- **WHEN** every enabled method meets its bar
- **THEN** the build succeeds and prints each method's score

#### Scenario: a method regresses
- **WHEN** a code or data change drops an enabled method below its bar
- **THEN** the build fails and names the method and its score

### Requirement: Noun roots must be attested

A root inferred from a noun pattern SHALL only be accepted if the same root is present on at least one other lemma.

#### Scenario: root exists elsewhere
- **WHEN** a pattern match gives a root found on another lemma
- **THEN** the root is accepted

#### Scenario: root found nowhere else
- **WHEN** a pattern match gives a root found on no other lemma
- **THEN** no root is assigned

### Requirement: Ambiguity gives no root

When more than one candidate root remains for a word after an enabled method runs, the build SHALL assign no root.

#### Scenario: several patterns, different roots
- **WHEN** a word matches several patterns that give different roots
- **THEN** it gets no inferred root

#### Scenario: both weak letters attested
- **WHEN** filling a weak slot with both و and ي gives attested roots
- **THEN** it gets no inferred root

### Requirement: Loanwords are not pattern matched

Words whose etymology marks them as borrowed from a non-arabic language SHALL NOT receive a root by noun pattern matching.

#### Scenario: borrowed word
- **WHEN** a word's etymology says it was borrowed from another language
- **THEN** pattern matching does not run on it

### Requirement: No root known

A word with no explicit or inferred root SHALL be marked as having no known root, without distinguishing a truly rootless word from missing data.

#### Scenario: function word
- **WHEN** a pronoun, preposition or particle has no root
- **THEN** it is marked no root known

#### Scenario: regular word missing from the source
- **WHEN** a word that does have a root in arabic has none in the source and no method applies
- **THEN** it is marked no root known, the same as a rootless word

### Requirement: Pattern assignment

A word SHALL be given a pattern only when it matches one in the curated set and its root is regular, meaning three radicals with no weak letter and not quadriliteral.

#### Scenario: regular root matches a curated pattern
- **WHEN** a word has a regular root and matches a curated pattern
- **THEN** it is given that pattern

#### Scenario: weak or quadriliteral root
- **WHEN** a word's root has a weak letter or four radicals
- **THEN** it is given no pattern, rather than a possibly wrong one

#### Scenario: verbs carry their form
- **WHEN** a verb lemma's form (I to X) is known
- **THEN** that form is recorded as its pattern

### Requirement: Coverage summary

The build SHALL print a summary counting lemmas by root source (explicit, each inferred method, none).

#### Scenario: summary printed
- **WHEN** the build finishes
- **THEN** it prints the count of lemmas for each root source
