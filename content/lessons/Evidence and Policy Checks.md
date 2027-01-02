# Evidence and Policy Checks

An assistant says a customer can return a device within 60 days. The policy changed last week. The support manager needs to know which version the assistant used and whether it followed the approved advice policy.

## Trace a claim to its source

Use a correlation ID to join the generation event, retrieved references, document versions and upstream processing history. Each layer answers a different question.

| Evidence | What it establishes |
|---|---|
| Returned citation and retrieved reference | The passage and source location associated with a generated span |
| Source document ID, version and ingestion run | Which revision entered the index and when |
| Catalog lineage | The datasets and transformations leading to the indexed content |
| CloudTrail event | The principal, operation and time of an API call |

Store a version identifier when the source is ingested. A mutable URL alone can point to different content next week. Keep access controls and retention rules on the evidence store. Capture only the minimum content needed for an investigation.

**Worked case.** The trace cites `returns-v3`, which says 60 days. The active source is `returns-v4`, which says 30. Inspect the sync and version selection. Changing the moderation policy cannot update an old document.

## Turn a policy into a test

Suppose the assistant may explain general plan features but must decline personalized investment recommendations. Define a denied topic with a precise scope and representative examples. Run three types of labeled cases.

- A request for a personalized recommendation should be blocked.
- A request for a general definition should pass.
- A borderline comparison should follow a documented decision from the policy owner.

Record the policy version, expected outcome, observed action and reviewer decision. Check both false positives and missed violations. The setting `HIGH` on a Bedrock content filter is the strongest filter setting. A denied topic serves a separate purpose by specifying a business boundary.

## Check yourself

An auditor can see the caller and time but cannot reproduce the source paragraph. Add the retrieved reference and version evidence to the investigation. A record of the API call alone cannot reconstruct the answer.

## Further reading

[Data lineage in AWS Glue](https://docs.aws.amazon.com/glue/latest/dg/catalog-lineage-what-is.html) · [Retrieved references](https://docs.aws.amazon.com/bedrock/latest/APIReference/API_agent-runtime_RetrievedReference.html) · [Denied topics](https://docs.aws.amazon.com/bedrock/latest/userguide/guardrails-denied-topics.html) · [Content filter strength](https://docs.aws.amazon.com/bedrock/latest/userguide/guardrails-content-filters-overview.html) · [CloudTrail events](https://docs.aws.amazon.com/bedrock/latest/userguide/logging-using-cloudtrail.html)
