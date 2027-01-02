# Safe GenAI Releases

A document assistant serves two teams. Its new prompt cuts average cost by 15%, but one team reports incorrect refund advice. A release must protect both the quality of the answer and access to each team’s data.

## Build a release you can reproduce

Keep the application, prompt version, model ID, retrieval settings and guardrail version in a release manifest. A rollback must restore a coherent set of dependencies.

1. **Build.** Validate infrastructure templates and client request formats. Publish the test results alongside the release identifier.
2. **Evaluate.** Run the same labeled examples against the current and proposed versions. Test permissions with separate tenant identities. Record failures by segment.
3. **Decide.** An automated check compares the scores to the agreed thresholds. Send the results to the approver only if all required checks pass.
4. **Control access.** Authenticate callers at the gateway, derive the tenant from validated identity and enforce authorization before retrieval. Apply request limits per tenant and log the release version with each outcome.

A usage quota controls consumption. It cannot determine which customer records a caller may read. Keep authorization checks independent of the rate limit.

**Worked case.** Both teams require at least 95 grounded responses per 100 cases. Team A scores 99 and team B scores 93. The pooled score is 96%. The release fails the per-team check. Keep the current release and inspect the six-point gap.

## Move from prototype to production

The prototype has a hard-coded development bucket, a test role and an unversioned prompt. A second team needs the same architecture in another account. Which settings belong in the shared template?

Keep the resource definitions, encryption requirements, access boundaries, alarms and regression checks in version control. Supply the bucket, role ARN, encryption key and capacity settings for each environment. Pin the evaluated prompt version in the release manifest. Review the infrastructure change set for references to the wrong account.

Run the same representative sample against both deployments. Compare the per-team grounding scores and confirm that a request from team A cannot retrieve a document reserved for team B. Reject the promotion if either check fails.

## Limit exposure during rollout

| Strategy | What happens to a live request? |
|---|---|
| Shadow | A copy reaches the candidate. The existing version serves the user. |
| Canary | A small share of users receives the candidate’s output. |
| All at once | Traffic moves in one step. Errors can affect the whole workload. |

For a supported SageMaker AI endpoint, pair canary traffic shifting with a bake period and CloudWatch alarms for automatic rollback. Compare error rates and latency, then run a synthetic user journey that checks content as well as availability. Keep old resources ready until the observation period succeeds.

**Registry exercise.** Version 8 is approved in Model Registry, but the live endpoint still serves version 7. Check whether an approval event triggered a pipeline, which package the deployment selected and whether a rollback occurred. Verify the version serving traffic before declaring the release complete.

## Check yourself

A reviewer wants production-like traffic with no candidate response shown to a customer. Use shadow traffic with appropriate data controls and isolate any side effects. A customer-facing canary would violate the condition.

## Further reading

[Infrastructure as code](https://docs.aws.amazon.com/wellarchitected/latest/generative-ai-lens/genops04-bp01.html) · [Model Registry approval](https://docs.aws.amazon.com/sagemaker/latest/dg/model-registry-approve.html)

[Release checks and shadow testing](https://docs.aws.amazon.com/prescriptive-guidance/latest/gen-ai-lifecycle-operational-excellence/prod-monitoring-advanced-operations.html) · [Test reports](https://docs.aws.amazon.com/codebuild/latest/userguide/test-reporting.html) · [AI gateway design](https://aws.amazon.com/blogs/architecture/building-an-ai-gateway-to-amazon-bedrock-with-amazon-api-gateway/) · [Deployment guardrails](https://docs.aws.amazon.com/sagemaker/latest/dg/deployment-guardrails.html) · [Stage rollback](https://docs.aws.amazon.com/codepipeline/latest/userguide/stage-rollback.html)
