# Changelog

This log tracks changes to [AWS GenAI Study Coach](README.md) by date, newest first.

## Unreleased

- Updated Today in the local app and [on GitHub Pages](https://ericjoyboy.github.io/aws-genai-study-coach/). Smart Hero offers a five-domain quick check, resumes interrupted quizzes and targets mistakes or weaker domains.
- Personalized Today’s plan to fit the selected study time and recent activity. Smart Progress separates objective coverage, first-try accuracy, quiz results and domain mastery. Existing public activity still counts toward coverage.
- Updated the [AIP-C01 study guide](README.md) with direct links to free online practice and a comparison of online and offline study options.
- Added 82 practice questions and matching flashcards. All 98 skills now have at least two scenarios, with 197 questions in total.
- Added Exam Reasoning after grading. Each review highlights the decisive wording, identifies a distractor and links to a different case on the same skill.
- Added the [Comparison Hub](https://ericjoyboy.github.io/aws-genai-study-coach/comparisons/) to the local app and GitHub Pages with eight comparisons, 16 worked examples and links to practice questions and AWS references.

## v0.1.0 · 2027-01-02

### First public release

- Study online with the [public lessons and practice sets](https://ericjoyboy.github.io/aws-genai-study-coach/) or use the local app for private notes and spaced repetition.
- Run `./start.sh --demo` for a disposable profile with synthetic notes and cloud calls disabled. Docker Compose is now an alternative to the local launcher.
- Added CI for the app, study materials, public site and container, plus a repeatable local search benchmark.
- Original software is available under MIT. Original learning materials use CC BY 4.0. See the [third-party notices](https://github.com/EricJoyBoy/aws-genai-study-coach/blob/main/THIRD_PARTY_NOTICES.md).

### Upgrading

- Start the app with `./start.sh`. The launcher was previously named `avvia.sh`. Update any shortcuts or scripts that use the old name. The `--rebuild` option still works.
- Study Coach upgrades the local database on startup. [Backup format v2](https://github.com/EricJoyBoy/aws-genai-study-coach#data-and-backups) preserves guided attempts, check deadlines, deferrals and previously seen cases. You can still import v1 backups. Restoring one clears tutor progress.

### Practice and review

- Expanded the practice bank from 25 to **115 questions**, each with a matching flashcard and explanations for every option. The [coverage matrix](MATRICE-AIP-C01.md) maps the exercises to 98 skills across 20 objectives and five domains.
- Added two sets of 14 Phase 4 scenarios. Choose **Core** or **Applied** to practice the same implementation skills under different constraints.
- Added [guided practice](README.md#guided-practice-and-independent-checks) for retrieval strategy and chunking. Try a case before revealing the choices, request up to two hints and test a different decision in a follow-up scenario.
- Added four reserved scenarios for independent checks. **Today** schedules a new case seven days after practice. **Statistics** separates unaided results from assisted attempts and ordinary quiz scores.
- Switched the interface and bundled study material to English. Existing bookmarks and study history remain usable.

### Library and source tutor

- Added eight offline lessons and 58 guides with local summaries, worked examples and links to practice. The optional reference vault adds 97 notes.
- Updated the reader with section links, backlinks, source annotations, code highlighting and saved reading positions.
- Added a [source tutor](README.md#source-tutor) that previews up to three local passages and opens citations at the relevant line or guide.
- Added optional Amazon Bedrock answers. Bedrock starts disabled. Each request requires a preview, explicit confirmation and configured spending limits.

## 2026-12-31

### Initial local app

- Introduced daily study plans, 25 scenario questions, 25 FSRS flashcards, quiz history, statistics and JSON backups.
- Added read-only indexing and search for a local Obsidian vault.
- Published the [roadmap](ROADMAP.md), [implementation plan](PIANO-IMPLEMENTAZIONE.md) and initial exam coverage matrix.

[View the initial app on GitHub](https://github.com/EricJoyBoy/aws-genai-study-coach/tree/1b0d920)
