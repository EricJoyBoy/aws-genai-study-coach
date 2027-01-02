# Contributing to Study Coach

Start with an [existing issue](https://github.com/EricJoyBoy/aws-genai-study-coach/issues) or [report an incorrect question](https://github.com/EricJoyBoy/aws-genai-study-coach/issues/new?template=incorrect_question.yml). For vulnerabilities follow [SECURITY.md](SECURITY.md). Follow the [community guidelines](CODE_OF_CONDUCT.md).

## Local workflow

Fork the repository, create a short-lived branch from `main` and keep each pull request focused on one change. The supported CI environment uses Python 3.13, Node.js 24 and Chrome on Linux. On macOS or Linux, start the app once with `./start.sh`, then stop it with Ctrl+C. From the project root run the following checks.

```bash
.venv/bin/python -m pip install -r backend/requirements-dev.txt -r backend/requirements-bedrock.txt
.venv/bin/python -m pip check
.venv/bin/ruff check --select E9,F63,F7,F82,F401,F841 backend
.venv/bin/python -m coverage run --source=backend --omit='backend/test_*.py' -m pytest -q backend
.venv/bin/python -m coverage report --show-missing --fail-under=80
frontend/node_modules/.bin/prettier --check 'frontend/app/**/*.{tsx,ts,css}' 'frontend/check*.mjs'
npm --prefix frontend run typecheck
NEXT_TELEMETRY_DISABLED=1 npm --prefix frontend run build
npm --prefix frontend run test:browser -- --synthetic
```

The optional SDK lets tests validate the request shape with a stub. You need no AWS account. Tests requiring the reference vault skip when it is absent. Never point a test at a personal study database. For retrieval changes, include [evaluation results](docs/evaluation/RESULTS.md). For packaging changes, try [the Docker smoke test](docs/development/docker.md).

## Reviewing study content

1. Write original English scenarios. Identify the skill and the constraint that changes the decision. Avoid real exam questions, copied course material and personal notes.
2. Check the answer and each alternative against current primary documentation. Record the URL, verification date, exact note or lesson section and rationale. Keep the question, flashcard, guide binding and source record consistent.
3. Preserve existing IDs. Increment a question’s version when its meaning or answer changes. Update matching guide and tutor references. Check old histories, suspended questions and backup imports. Keep independent checks out of the public practice bank and search index.
4. Update the [coverage matrix](MATRICE-AIP-C01.md), catalog assertions and any UI counts affected by new cases. A new scenario for an existing skill increases question depth only.
5. Explain the decision and link the primary source in the pull request. Include an example of a plausible wrong answer.

## Submitting changes

Contribute only work you are authorized to share under the relevant project terms. Original code and technical documentation are [MIT](LICENSE). Original educational materials are [CC BY 4.0](content/LICENSE.md). Document dependencies and other external works in [the notices](THIRD_PARTY_NOTICES.md).

For changes affecting lessons, site layout or public assets, run `npm --prefix frontend run build:pages` and `npm --prefix frontend run test:pages`. The latter runs against the locally generated pages in Chrome.

Write UI copy, public documentation and new issues in English. Use descriptive commit messages, include verification steps and update [the changelog](CHANGELOG.md) for user-visible changes. Keep implementation notes and historical plans in the [documentation index](docs/README.md). Never commit a vault, exported backup, credentials, local caches or generated build directory.

Review the [architecture](ARCHITECTURE.md) before changing persistence, source selection or data sent outside the app. Document decisions with material trade-offs in a short record under `docs/architecture/decisions/`.
