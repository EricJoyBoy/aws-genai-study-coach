# 005 · Revision-bound evidence

Accepted for v0.1.0 · [Architecture](../../../ARCHITECTURE.md)

## Context

A paragraph can move or change between preview and answer. A plausible citation can refer to an unrelated note.

## Decision

Resolve references on the server. Recheck excerpts before and after generation. Require each claim to name a previewed passage and quote an exact substring. Block conflicting or stale evidence.

## Consequences

A changed passage requires another preview. Matching a quotation cannot prove that the interpretation follows from it.

## When to reconsider

Add independent human review and a held-out support test before advertising factual accuracy.
