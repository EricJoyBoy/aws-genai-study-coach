# AWS AIP-C01 Study Guide & Practice Questions — Study Coach

Study Coach is a free, open-source study guide for the **AWS Certified Generative AI Developer – Professional (AIP-C01)** exam. Practice all **98 exam skills** across five domains with **197 scenario-based questions** and **197 flashcards**. Each answer choice comes with an explanation.

[**Start studying for free**](https://ericjoyboy.github.io/aws-genai-study-coach/) · [AIP-C01 study path](https://ericjoyboy.github.io/aws-genai-study-coach/aip-c01/) · [Comparison Hub](https://ericjoyboy.github.io/aws-genai-study-coach/comparisons/) · [Practice questions](https://ericjoyboy.github.io/aws-genai-study-coach/practice-questions/) · [Flashcards](https://ericjoyboy.github.io/aws-genai-study-coach/flashcards/)

[![CI](https://github.com/EricJoyBoy/aws-genai-study-coach/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/EricJoyBoy/aws-genai-study-coach/actions/workflows/ci.yml)
[![Latest release](https://img.shields.io/github/v/release/EricJoyBoy/aws-genai-study-coach)](https://github.com/EricJoyBoy/aws-genai-study-coach/releases/latest)
[![Software license](https://img.shields.io/badge/code-MIT-blue)](LICENSE)
[![Learning material license](https://img.shields.io/badge/content-CC%20BY%204.0-276749)](content/LICENSE.md)
[![Python versions](https://img.shields.io/badge/Python-3.11%2B-3776ab)](#quick-start)
[![CI minimum coverage](https://img.shields.io/badge/Python%20coverage%20gate-80%25-276749)](.github/workflows/ci.yml)
[![Skills with practice](https://img.shields.io/badge/skills-98%2F98-6746c3)](MATRICE-AIP-C01.md)
[![Questions and cards](https://img.shields.io/badge/questions%20%2F%20cards-197%20%2F%20197-6746c3)](content/questions.json)

**Study online** without installing anything or signing in to AWS. Explore eight lessons, eight interactive comparisons, 20 practice sets and short guides to [Amazon Bedrock](https://ericjoyboy.github.io/aws-genai-study-coach/bedrock/) and [RAG](https://ericjoyboy.github.io/aws-genai-study-coach/rag/). The site tracks completed activities in your browser.

**[Install the app](#quick-start)** for offline study, quiz history and spaced repetition. Try a guided RAG case, then test the same skill in a new scenario seven days later.

**Check the sources** in the local library of 8 lessons and 58 guides. Search the bundled material without an AWS account, connect your own Obsidian vault or opt in to Amazon Bedrock for answers with citations.

[Quick start](#quick-start) · [First session](#your-first-20-minutes) · [Library](#library) · [Guided practice](#guided-practice-and-independent-checks) · [Source tutor](#source-tutor) · [Backups](#data-and-backups) · [Development](#development-and-tests) · [Changelog](CHANGELOG.md)

[![Study Coach dashboard with a five-domain quick check, a 20-minute plan and separate progress measures](docs/dashboard.png)](docs/dashboard.png)

*The local Today dashboard with a synthetic vault. Select the screenshot to view it at full resolution.*

[Watch the 67-second demo](https://github.com/EricJoyBoy/aws-genai-study-coach/releases/download/v0.1.0/Study-Coach-demo.mp4) · [Try the demo profile](docs/user-guide/demo.md) · [Architecture](ARCHITECTURE.md) · [Tutor benchmarks](docs/evaluation/RESULTS.md) · [Contributing](CONTRIBUTING.md)

## Quick start

On macOS or Linux, install Python 3.11 or later with `venv` and SQLite FTS5, Node.js 20.9 or later, and npm. The first run needs an internet connection to install dependencies.

```bash
git clone https://github.com/EricJoyBoy/aws-genai-study-coach.git
cd aws-genai-study-coach
./start.sh
```

Open [Study Coach](http://127.0.0.1:8765) in your browser. Press **Ctrl+C** in the terminal to stop the server. Run `./start.sh` again to start it. The launcher reuses the installed dependencies and the compiled interface when they are up to date.

To choose a Python interpreter for the initial setup, run `PYTHON=python3.13 ./start.sh`.

For a disposable session, run `./start.sh --demo` and open [the demo on port 8766](http://127.0.0.1:8766). It uses a synthetic note, temporary progress and no cloud inference.

If you prefer containers, use `docker compose up --build --wait` and open [port 8765](http://127.0.0.1:8765). Choose one launcher at a time for that port. Docker uses a separate volume. [Docker setup and backup instructions](docs/development/docker.md)

## Your first 20 minutes

Open [**Today**](https://ericjoyboy.github.io/aws-genai-study-coach/) and choose 10, 15 or 20 minutes. The local app also offers 30 and 45 minutes. A fresh 20-minute plan starts with these activities.

| Time | Activity | What to do |
| --- | --- | --- |
| 10 min | Quick check | [Try five scenarios](https://ericjoyboy.github.io/aws-genai-study-coach/quick-check/), one per exam domain. Read Exam Reasoning after checking each answer. |
| 5 min | Flashcards | Recall each answer before revealing it. Rate it to update your progress. The local app schedules future reviews with FSRS. |
| 5 min | Related scenario | Apply the same skill to a new case and explain which requirement changes the decision. |

**Smart Hero** resumes an unfinished quiz at the first unanswered question. When you finish, it prioritizes missed questions, then recommends practice in a weaker domain when at least two domains have enough graded answers to compare. You can still open the [RAG and hybrid search quiz](https://ericjoyboy.github.io/aws-genai-study-coach/practice-questions/) directly.

**Today’s plan** adjusts as you work. Times are estimates. Your time preference carries over to the next day. The local app also accounts for scheduled cards and independent checks.

**Your progress** shows how many of the 20 objectives you have practiced, your accuracy on the first recorded grade per question and your current or last quiz. A successful retry clears the mistake and preserves your first score. Each domain shows its exam weight separately from mastery, which uses first-try accuracy after five distinct graded questions. These measures describe practice performance only.

On GitHub Pages, quiz progress stays in this browser when storage is available. The website remembers one unfinished quiz and its most recent result. Earlier activity without grades still counts toward coverage. The offline app keeps separate data and a full quiz history.

## Exam coverage

The [practice bank](content/questions.json) contains **197 questions and 197 flashcards** across all **98 skills, 20 objectives and five domains** in the [study plan](content/tasks.json). There are 169 single-answer questions and 28 that require two answers. Each option has its own explanation.

- **Study path → Practice by skill** lets you focus on one decision.
- **[Quiz](http://127.0.0.1:8765/#quiz)** lets you choose a domain, objective and question count.
- **Statistics → Exam skills** distinguishes skills in the catalog, skills currently available for practice and skills you have attempted.

Each skill has at least two practice scenarios. Coverage measures the material available and cannot predict an exam score. Compare the [coverage matrix](MATRICE-AIP-C01.md) with the [AWS exam guide](https://docs.aws.amazon.com/aws-certification/latest/ai-professional-01/ai-professional-01.html).

### Scenario Expansion and Exam Reasoning

The 82 new cases bring 97 skills to two scenarios each. Skill 1.5.4 has three. Each scenario has its own flashcard and review history. The independent checks used by guided practice remain separate.

1. Open a [practice set](https://ericjoyboy.github.io/aws-genai-study-coach/practice-questions/#objectives) or choose a skill in the local study path.
2. Submit an answer to reveal **Exam Reasoning**. Find the highlighted constraint in the question and explain why the tempting alternative fails.
3. Use **What changed?** to try another case on the same skill. On the website, it opens in a new tab so the current quiz stays in place. In the app, you can resume previous sessions in History.

### Comparison Hub

Open the [public hub](https://ericjoyboy.github.io/aws-genai-study-coach/comparisons/) or the [local hub](http://127.0.0.1:8765/#comparisons). Highlight a column, pick a case, predict the best choice and reveal its decision diagram. Switch cases to see which requirement changes the answer. Each comparison links to two practice questions and the relevant AWS documentation.

Start with [Semantic search vs Hybrid search](https://ericjoyboy.github.io/aws-genai-study-coach/comparisons/semantic-vs-hybrid-search/) or [Grounding vs Relevance](https://ericjoyboy.github.io/aws-genai-study-coach/comparisons/grounding-vs-relevance/).

[Suggest a missing scenario or flag a question](https://github.com/EricJoyBoy/aws-genai-study-coach/issues/new/choose).

<a name="studiare-nella-libreria"></a>

## Library

| Section | What you can do |
| --- | --- |
| [Lessons](http://127.0.0.1:8765/#lessons) | Read eight offline lessons covering 15 priority skills. Search by topic or skill number, work through a scenario and launch its quiz or flashcards. |
| [Guides](http://127.0.0.1:8765/#guides) | Explore 58 English readings across seven phases. Filter by domain, objective, skill or access. The summaries and worked examples are available offline. **Open original** opens the external source. |
| [Comparisons](http://127.0.0.1:8765/#comparisons) | Compare eight design decisions, work through paired cases and launch a related quiz. |
| [Notes](http://127.0.0.1:8765/#library) | Search the optional reference vault by keyword or function name. Open a result at the matching passage, mark it as read or save it as a favorite. |

The reference vault adds 97 notes to the eight bundled lessons, bringing the Library total to **105**. Guides and comparisons have their own tabs. One guide may cover several skills, and two readings can lead to the same question. Use **Practice case** to switch between cases on a shared guide.

**Phase 4** offers two ways to practice the same 14 implementation skills. Start with [Set 1 · Core](http://127.0.0.1:8765/#guides/phase/4), then try [Set 2 · Applied](http://127.0.0.1:8765/#guides/phase/4/2) to see how a change in requirements affects your decision. Each set has 14 questions and 14 flashcards. Search for `CertUp Italian` in Guides to find optional Italian readings on agent memory, MCP tools and inference modes. The **Italian link** label identifies these three guides.

In the reader, **Sources** connects a passage to its technical reference and practice question. **Referenced by** shows where other notes link to it. Return to your quiz with the reader’s back button. Press **Esc** to close an open panel, then press it again to leave the reader.

### Connect an Obsidian vault

Download the [reference notes](https://github.com/agentslx/AWS-Generative-AI-Resources/tree/6faa4822a16d4faaeeaf01642973af459afb98e0/obsidian-vault) outside the project. By default, Study Coach looks in this directory.

```text
~/Documents/Obsidian Vault/AWS-Generative-AI-Resources/obsidian-vault
```

For a different location, copy [`.env.example`](.env.example) to `.env`, set `VAULT_PATH` to the directory containing the Markdown files and restart the server. Keep quotes around paths with spaces.

Study Coach reads the vault without changing its files. Choose **Library → Notes → Refresh library** after editing a note. **Settings** lists missing or ambiguous links. If the vault becomes unavailable, the last successful index remains available.

The [library manifest](content/library.json) applies corrections in the reader, search results and source tutor only when the file matches the reviewed revision. A [source check](content/sources.json) applies to the cited passage. If you change or remove a note after indexing, related questions may be suspended. Restore the reviewed note or review the change, increment the question version and refresh the library.

<a name="tutor-e-verifica-a-sette-giorni"></a>

## Guided practice and independent checks

1. Open **Quiz → Guided practice** and choose **Retrieval strategy** or **Retrieval granularity**. Explain your reasoning before selecting **Show choices**. You can ask for up to two hints. The scratchpad clears when you leave the page.
2. Submit your answer and compare it with the criteria and sources. **Change one constraint** gives you a related scenario. **History** keeps your selection and the hints you used.
3. Seven days after your first guided answer or eligible follow-up, **Today** offers a two-minute **Independent check**. Further practice leaves the due date unchanged. **Later** defers the check for 24 hours. Skipping an opened case uses it up.
4. **Statistics → Independent checks** counts first attempts on fresh cases completed without help. Opening study materials during a check records assistance. Select **I used help** if you consulted another source.

The [six extra cases](content/coach-cases.json) include two comparison scenarios and four independent checks. They are separate from the regular practice bank and flashcard schedule.

## Source tutor

Open **Library → Source tutor** or select **Ask about these sources** after reviewing an answer. Try asking *How does hierarchical chunking replace child chunks with a parent chunk?*

Select up to 12 sources. If you select one note, you can narrow the search to one section. **Preview sources** searches locally and returns up to three passages. Open a citation to inspect the relevant line or guide. Bundled lessons and guide summaries are searchable without a vault.

### Optional Amazon Bedrock answers

Review the [minimum permissions for direct model invocation](docs/development/bedrock.md) and [security boundaries](SECURITY.md) before enabling cloud features.

Bedrock is off whenever the server starts. To enable it, first run Study Coach once, then install the optional SDK from the project root.

```bash
.venv/bin/python -m pip install -r backend/requirements-bedrock.txt
```

1. Configure an AWS profile for the Python process. Keep credentials out of the web interface.
2. In **Settings → Source tutor**, enter the Region, a [Converse-compatible model](https://boto3.amazonaws.com/v1/documentation/api/latest/reference/services/bedrock-runtime/client/converse.html) ID, input and output rates in USD per million tokens, a per-request limit and a session budget. Enable Bedrock and save.
3. Preview the passages and check what they contain. **Send to Bedrock** sends your question, the numbered excerpts and the tutor instructions. Confirm each request separately. Verify that the cited passages support the answer.

Previews expire after five minutes. Missing sources, conflicting references and references marked for review block sending. The server estimates input cost from the byte count and reserves the cost of up to 600 output tokens. It keeps the reservation after a timeout and does not retry automatically. Tabs share the budget until the server restarts. The estimate cannot guarantee the amount AWS will bill.

<a name="dati-e-backup"></a>

## Data and backups

FastAPI serves the interface and API on `127.0.0.1`. The app stores the search index and study progress in `data/study.db`. Keep that directory private. The browser stores your daily plan, reading position and display preferences.

- **Settings → Export backup** saves quiz history, flashcard ratings, reading progress and favorites as JSON. Version 2 also preserves guided attempts, independent checks, deferrals and previously seen cases.
- **Settings → Restore backup** replaces current progress after confirmation. Connect the same vault and export your current progress first. The app accepts versions 1 and 2. Restoring version 1 clears tutor progress. If a required revision for an open exercise is missing, the restore stops.
- Keep a separate copy of the original Markdown files. Backups exclude note contents, conversations, AWS credentials and Bedrock settings.

<a name="sviluppo-e-test"></a>

## Development and tests

The Next.js frontend uses TypeScript and Tailwind CSS. The launcher builds a static export in `frontend/out`. Run `./start.sh --rebuild` to force a rebuild. Restart the server and reload the page after code changes.

### Update study material

- Edit [interface labels](frontend/app/messages.ts), [exam objectives](content/tasks.json) and [lesson files](content/lessons/) in English.
- Update [guides](content/guides.json), [questions](content/questions.json) and [source records](content/sources.json) together. In a guide binding, `phase` and `practiceSet` both default to 1. A binding can override the title, summary, decision, example or limitation for a particular case.
- The [guide validator](backend/guides.py) checks URLs, pinned GitHub revisions, skill mappings and question versions. `GET /api/guides` reports the loaded guides and question availability. If an update fails validation, the server retains the last valid guide catalog in memory. Fix the files and select **Refresh library**.

### Public website

The [Pages workflow](.github/workflows/pages.yml) publishes only the generated static site when its inputs change on `main`. Run these checks from the repository root with Python, Node.js, npm and Chrome installed.

```bash
npm --prefix frontend ci
npm --prefix frontend run build:pages
npm --prefix frontend run test:pages
```

Edit the [comparison data](frontend/app/comparisons.ts) for both builds. Every practice link must point to an existing question. Each question’s reasoning cue must appear in its prompt and its paired question must cover the same skill.

The [generator](frontend/website/build.tsx) reuses the dashboard styles and illustrations. It renders English HTML, metadata, structured data and a [sitemap](https://ericjoyboy.github.io/aws-genai-study-coach/sitemap.xml) under `frontend/website/dist/`. The build validates the public file list, page metadata and internal links. The browser test serves the generated files in an isolated Chrome session.

To connect [Google Search Console](https://search.google.com/search-console), add the URL-prefix property `https://ericjoyboy.github.io/aws-genai-study-coach/`. For HTML tag verification, save just the tag’s `content` value as the GitHub Actions repository variable `GOOGLE_SITE_VERIFICATION`. Run **Publish Study Coach** on `main`, verify the property and submit `sitemap.xml`. Keep the variable in place. Google reads `robots.txt` at the host root, outside this project’s Pages directory.

### Run the checks

After the first launch, run these commands from the project root.

```bash
.venv/bin/python -m pytest -q backend
npm --prefix frontend run typecheck
NEXT_TELEMETRY_DISABLED=1 npm --prefix frontend run build
npm --prefix frontend run test:browser
npm --prefix frontend run test:browser -- --synthetic
```

Browser tests require Google Chrome. They use an isolated database and block external requests. The synthetic vault exercises duplicate names and relative links. The Bedrock tests use a simulated service and skip the SDK contract test when the optional dependency is absent.

The following checks require the reference vault. Set `AIP_TEST_VAULT` for Python and `VAULT_PATH` for the browser tests if the vault is outside the default location.

```bash
.venv/bin/python -m backend.evaluate_tutor
ALL_NOTES=1 npm --prefix frontend run test:browser
```

The tutor evaluation reports where the expected passages ranked. The full reader test checks 360 code blocks and 1,184 internal links across all 105 notes and lessons.

## Project documentation and licenses

[Documentation index](docs/README.md) · [Contributor guide](CONTRIBUTING.md) · [Code of conduct](CODE_OF_CONDUCT.md) · [Private vulnerability reporting](SECURITY.md)

The original software and technical documentation use the [MIT license](LICENSE). Original learning materials use [CC BY 4.0](content/LICENSE.md). External references, user notes and third-party assets retain their own terms. See [third-party notices](THIRD_PARTY_NOTICES.md).

## Sources and acknowledgments

The 97 reference notes come from [agentslx/AWS-Generative-AI-Resources](https://github.com/agentslx/AWS-Generative-AI-Resources/tree/6faa4822a16d4faaeeaf01642973af459afb98e0) under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). They remain in the original repository. Study Coach identifies corrected copies in the reader.

The [guide catalog](content/guides.json) contains original summaries and examples. It links to AWS documentation, two AWS Builder Center articles by Mohamed Noordeen Alaudeen, two AWS Samples projects and a chapter by jrajath94. GitHub links point to the reviewed revisions. The AWS Samples cards link to their licenses. Running the examples in AWS may incur charges. No reuse license was verified for the jrajath94 chapter.

Study Coach is an independent project with no affiliation to Amazon Web Services. The practice questions are original and do not reproduce official exam questions.

[Coverage matrix](MATRICE-AIP-C01.md) · [Roadmap](ROADMAP.md) · [Implementation plan](PIANO-IMPLEMENTAZIONE.md) · [Tutor design](docs/PIANO-IMPLEMENTAZIONE-TUTOR.md)
