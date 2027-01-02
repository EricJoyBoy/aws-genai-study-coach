# 001 · Local operation by default

Accepted for v0.1.0 · [Architecture](../../../ARCHITECTURE.md)

## Context

Learners need to work offline and may have private course notes.

## Decision

Serve one static export and the API from a single local process. Ship exercises and lessons with the app. Make the vault and AWS optional.

## Consequences

This avoids an account and hosted learner records. Anyone able to access the local service can act as the learner.

## When to reconsider

Design authentication, authorization and data isolation before supporting shared hosting.
