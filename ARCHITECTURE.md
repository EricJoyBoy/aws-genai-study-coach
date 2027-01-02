# Study Coach architecture

A single learner uses a static Next.js interface served by FastAPI. One process owns the search indexes, preview confirmations and Bedrock spending estimates. The default launcher binds to `127.0.0.1:8765`. The app also runs in [Docker](docs/development/docker.md) with a loopback port on the host.

```mermaid
flowchart TD
    Browser["Browser · Next.js static export"] -->|same-origin JSON| API["FastAPI · backend/main.py"]
    API --> Study["Quiz grading and FSRS"]
    API --> Coach["Guided practice and independent checks"]
    API --> Reader["Reader, guides and source annotations"]
    API --> Tutor["Tutor preview"]
    Study <--> DB[("SQLite · data/study.db")]
    Coach <--> DB
    Reader <--> DB
    Catalog["Bundled lessons, guides and exercises"] --> Reader
    Catalog --> Coach
    Catalog --> Study
    Vault["Optional Markdown vault · read only"] --> Reader
    Reader --> Index["In-memory FTS5 sections"]
    Index --> Tutor
    Tutor -->|local passages| Browser
    Browser -->|confirm preview ID| Confirm["POST /api/tutor/ask"]
    Confirm -->|optional question and excerpts| AWS["Amazon Bedrock Converse"]
    AWS --> Validate["Validate claim IDs and verbatim quotes"]
    Validate --> Browser
```

## From a first answer to a seven-day check

1. [Practice](backend/study.py) snapshots the question version and option order in a transaction. The server grades the whole set of selected answers. The first submission stands, including across reloads.
2. [Coaching](backend/coaching.py) stores hints, drafts and assisted attempts separately. It chooses the next case from the available catalog, excluding exposed cases where possible. It labels a repeated question explicitly.
3. The server schedules a check 168 hours after the eligible attempt. The case is assigned only when opened. Two tabs reopening it receive the same attempt. Assisted or skipped checks stay outside the unaided score. The four reserved variants are hidden in the UI but visible in the repository.
4. Only explicit flashcard ratings update FSRS. A [backup](backend/backup.py) includes the data needed to rebuild progress. Import validation and replacement share a transaction. The browser keeps display preferences and its daily plan separately.

## From a question to a cited passage

[Library ingestion](backend/library.py) combines bundled lessons with an optional read-only vault. The app preserves file fingerprints for revision checks. Known corrections apply to matching revisions only. After a successful refresh, the reader and [section index](backend/passages.py) use the same rendered text. The ordinary note search remains separate.

`POST /api/tutor/preview` is local. It returns up to three passages, source revisions, quote locations and any editorial warnings. Conflicting or stale evidence blocks inference. A confirmed [request](backend/tutor.py) rechecks the passages, expiry and budget, consumes the preview ID and reserves the estimate before sending. Errors leave the local passages available. The response is checked against the selected excerpt IDs and quotes. These checks do not establish that the explanation is logically sound.

## Public website and demo

The [static website](frontend/website/build.tsx) renders a separate collection of lessons and practice pages for GitHub Pages. It does not publish the FastAPI server or the learner's database. Browser progress belongs to that site. The [demo profile](backend/demo.py) starts a separate local process on port 8766 with synthetic notes, a temporary database and the Bedrock configuration and invocation routes disabled.

## Operational boundaries

- Use one server process. Session settings and pending confirmations are in memory. Restarting clears them. Multiple workers would split the reservations.
- Keep the data directory private. It contains indexed text. Preserve the original notes separately. Stop the app before copying a live database.
- CI uses synthetic examples, test databases and a simulated Bedrock client. The reference-vault benchmark is a separate local check.
- [Security and disclosure](SECURITY.md) · [AWS permissions](docs/development/bedrock.md) · [Evaluation](docs/evaluation/RESULTS.md)

## Decisions

| Record | Decision |
| --- | --- |
| [001](docs/architecture/decisions/001-local-first.md) | Keep the default experience local |
| [002](docs/architecture/decisions/002-sqlite-search.md) | Use SQLite, FTS5 and BM25 |
| [003](docs/architecture/decisions/003-review.md) | Separate spaced review and transfer checks |
| [004](docs/architecture/decisions/004-bedrock.md) | Enable inference only after confirmation |
| [005](docs/architecture/decisions/005-citations.md) | Bind citations to the selected revision |
| [006](docs/architecture/decisions/006-study-home.md) | Share study recommendations across two separate progress stores |
