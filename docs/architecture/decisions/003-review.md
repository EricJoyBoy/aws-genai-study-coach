# 003 · Separate flashcard scheduling and unaided checks

Accepted for v0.1.0 · [Architecture](../../../ARCHITECTURE.md)

## Context

Recognizing a reviewed card and solving a new case are different tasks.

## Decision

FSRS schedules flashcards from explicit ratings. Independent scenarios use a distinct 168-hour deadline and exclude assisted attempts from the unaided score.

## Consequences

A fixed delay makes pilot results easier to compare. It does not adapt to every learner. The small reserve can run out.

## When to reconsider

Revisit the delay using delayed performance and completion data after more independent cases exist.
