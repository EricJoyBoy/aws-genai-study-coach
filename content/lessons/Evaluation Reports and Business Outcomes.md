# Evaluation Reports and Business Outcomes

A service team is choosing between two configurations for a support assistant. The finance team prefers the cheaper model. The support team cares about cases resolved without escalation. Build a report in which both teams can check the decision.

## Connect operations to customer outcomes

Choose the unit of success before the comparison. Here a successful outcome is a verified resolution within the service target. Include the cost of unsuccessful attempts and retries in the total.

| Same 1,000 cases | Current A | Candidate B |
|---|---|---|
| Total inference cost | $90 | $75 |
| Verified resolutions | 900 | 625 |
| Cost per resolution | $0.10 | $0.12 |
| p95 latency | 1.8 s | 1.4 s |
| Mean context coverage | 0.97 | 0.97 |
| Mean faithfulness | 0.96 | 0.91 |

The amounts are illustrative. Divide total cost by verified resolutions. B uses fewer dollars per request but spends more per resolution. Use a consistent time window, release identifier and cohort for all values. Keep a request identifier for drill-down.

## Make a decision from the report

Assume the release requires mean faithfulness of at least 0.95 and p95 latency of at most two seconds. Both versions meet the latency target. Only A meets the quality target.

**Recommendation.** Keep A. Inspect the cases that B fails before another release. A lower average cost per request would conceal the rise in escalations.

**Example for engineering.** In case R-17 both versions retrieved the correct 30-day return policy. B promised 60 days. Hold that passage fixed and replay both prompts. The aggregate coverage scores alone cannot tell you whether the two versions used identical evidence for this case.

For the product owner, show the threshold, the observed result, the number of cases and the proposed action. For engineering, include prompt and model versions, sample identifiers, score distributions and links to representative failures. Use protected references instead of exposing customer text.

A score distribution can reveal a group of very poor responses hidden by the average. Check whether a high value is desirable for the specific metric. A higher harmful-content score can signal a problem.

## Check yourself

Two configurations have the same mean. One fails frequently on a high-impact category. Break down the results by category and compare the failure rates against the agreed limits before recommending either configuration.

## Further reading

[RAG report cards and distributions](https://docs.aws.amazon.com/bedrock/latest/userguide/knowledge-base-eval-llm-results.html) · [CloudWatch dashboards](https://docs.aws.amazon.com/AmazonCloudWatch/latest/monitoring/CloudWatch_Dashboards.html) · [Business success criteria](https://docs.aws.amazon.com/prescriptive-guidance/latest/gen-ai-lifecycle-operational-excellence/dev-architecting.html)
