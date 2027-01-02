# 004 · Explicit consent for model inference

Accepted for v0.1.0 · [Architecture](../../../ARCHITECTURE.md)

## Context

A paid cloud call may expose private notes and incur a charge.

## Decision

Keep Bedrock off on startup. Confirm each short-lived preview separately and reserve a conservative cost estimate before invoking Converse. Keep credentials on the server.

## Consequences

The confirmation adds a step. An ambiguous timeout still consumes the local reservation. A process restart resets it.

## When to reconsider

Reconsider only with persistent per-user budgets, a defined retention policy and a privacy review.
