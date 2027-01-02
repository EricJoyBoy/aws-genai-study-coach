# Tutor retrieval evaluation

**2027-01-02 · v0.1.0** · [Source queries](../../backend/coach-eval.json) · [Evaluation code](../../backend/evaluate_tutor.py) · [Raw aggregate results](retrieval.json)

The local tutor retrieved the intended section in its first three results for all 15 development queries. It also found the right section for the five additional queries, though three required looking beyond the first result. On the five unsupported queries it returned no passages. This tests retrieval and local abstention. It does not evaluate generated answers or retention.

## Reproduce the comparison

Use the [reference vault](../../README.md#connect-an-obsidian-vault) at revision `6faa4822a16d4faaeeaf01642973af459afb98e0`. Set `AIP_TEST_VAULT` to its absolute path if needed. Run from the repository root.

```bash
.venv/bin/python -m backend.evaluate_tutor --summary --repeats 5
.venv/bin/python -m backend.evaluate_tutor
ALL_NOTES=1 npm --prefix frontend run test:browser
```

The benchmark uses a temporary SQLite database, 97 notes, eight bundled lessons and the installed guide catalog. It runs both local endpoints against the same questions. The ordinary endpoint ranks documents and picks a representative line. The tutor ranks sections and can also retrieve reviewed guide summaries. This measures the two product experiences, which differ in corpus and scoring. It is not a controlled comparison of ranking algorithms.

Each positive query has a single expected note title and section. Recall@k is the fraction found in the first k results. MRR@3 averages 1/rank, scoring a miss as zero. Unsupported cases have their own denominator. Values below come from five passes over each fixed set. Repetition measures timing variation without increasing the number of unique questions.

| Set and endpoint | Recall@1 | Recall@3 | MRR@3 | Median | P95 |
| --- | ---: | ---: | ---: | ---: | ---: |
| 15 development questions · note search | 6.7% | 6.7% | 0.067 | 2.65 ms | 7.61 ms |
| 15 development questions · tutor | 100% | 100% | 1.000 | 4.70 ms | 6.96 ms |
| 5 additional questions · note search | 0% | 0% | 0.000 | 5.47 ms | 6.98 ms |
| 5 additional questions · tutor | 40% | 100% | 0.700 | 4.69 ms | 5.94 ms |

Timing uses Python 3.13 on macOS, the in-process FastAPI test client and nearest-rank percentiles. The development timing sample includes the five unsupported queries in each pass. It excludes indexing, browser rendering and network calls. Results vary by machine. The Playwright check separately opens all 15 development citations and verifies that the target line is visible.

## Limits and next experiment

- The 15 questions informed ranking changes. The five additional questions reuse topics. Use an unseen, independently annotated corpus before drawing broader conclusions.
- No live model was invoked. The [test suite](../../backend/test_coaching.py) checks budgets, invalid citations, timeout behavior and explicit abstention using stubbed responses. A [synthetic test](../../backend/test_evaluation.py) checks separation of instructions and untrusted note text and rejects an unexpected action. It cannot establish model resistance to prompt injection.
- For a model trial, use authorized synthetic data. Label each generated claim supported, contradicted or unsupported. Report the supported fraction, invalid citation rate, unsupported claims, abstentions, timeouts, token counts, actual cost and P50/P95. Keep local refusals and errors separate from model abstentions.
- A future embedding or hybrid-search experiment should freeze the passages, questions and top-k, record the model revision and compare against a section-only lexical baseline. No embedding or live Bedrock measurement is claimed here.

## Practice depth

The current practice bank has one scenario for 82 skills, two for 15 skills and three for one skill. Separate independent checks stay outside that count. Breadth of coverage is not a measure of mastery.
