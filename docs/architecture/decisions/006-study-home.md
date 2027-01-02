# 006 · Share study recommendations across two separate progress stores

## Context

The local dashboard has graded quiz history in SQLite. The public website originally stored one completion flag per activity. A flag cannot establish whether an answer was correct.

## Decision

Both interfaces use the same [selection and scoring rules](../../../frontend/app/studyPlan.ts). The local adapter derives first and latest answers from session snapshots. The public adapter keeps the original flags and stores first and latest grades, one unfinished quiz, the latest completed quiz, a day counter and a time preference in browser storage. A queue consists of public question IDs and grade outcomes. The site assembles tailored sets from existing same-origin objective pages.

## Consequences

Earlier public attempts count toward coverage. Accuracy starts with the first known grade for each question. Retrying a question can clear it from review while leaving that grade intact. The website works without an account. Clearing site data removes its progress, and private browsing or blocked storage can prevent resumption. The two versions do not synchronize.
