# 002 · SQLite persistence and FTS5 section retrieval

Accepted for v0.1.0 · [Architecture](../../../ARCHITECTURE.md)

## Context

The catalog and optional vault fit on a personal computer. A result must open the specific passage a learner can check.

## Decision

Keep study history and a note index in SQLite. Build an in-memory FTS5 index of rendered sections and guide summaries. Rank candidates using BM25 with title and heading signals.

## Consequences

Refreshes rebuild the section index. Vocabulary mismatches can still miss a passage. Notes are duplicated locally.

## When to reconsider

Measure misses on new questions and compare embeddings at equal corpus, candidate count and latency budget before adding another service.
