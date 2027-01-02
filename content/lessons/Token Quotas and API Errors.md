# Token Quotas and API Errors

A chatbot starts returning HTTP 429 responses just after a configuration change. There are still 40 requests per minute and most replies have fewer than 200 tokens. What changed?

## Budget tokens at admission

For Bedrock Runtime requests subject to token-based admission, the initial quota deduction can include the requested maximum output. A high ceiling can reduce the number of simultaneous requests admitted even when typical replies are short.

Consider four requests arriving together with 1,000 input tokens each, no caching and identical output settings. In this example the initial reservation equals input plus maximum output.

| Maximum output per request | Initial tokens per request | Four requests |
|---|---|---|
| 4,000 | 5,000 | 20,000 |
| 500 | 1,500 | 6,000 |

The initial reservation is distinct from the final charge. Check the model’s quota rules, including output multipliers and cache behavior. Use `CountTokens` for supported input formats and record output lengths, stop reasons and throttles. Set a ceiling that covers the response distribution with room for valid outliers. Check for truncation after the change.

## Classify before retrying

- **ValidationException.** Check the request schema, supported parameters, message roles and input size. Correct the invalid request first.
- **AccessDeniedException.** Check the calling identity, resource permissions, endpoint policy and applicable restrictions.
- **ThrottlingException.** Check request and token quotas. Bound concurrency and use retries with exponential backoff and jitter for transient bursts.
- **ServiceUnavailableException.** Use a limited retry policy. If errors persist, follow a tested fallback path subject to the same data boundaries.

Set an end-to-end deadline. If the SDK already retries, avoid multiplying attempts through independent retry loops in the application and workflow.

## Check yourself

A client sends the same malformed field 30 times, then another client hits a shared quota. Separate the error types in the logs. Fix the malformed payload and put a bound on retries. Retrying both workloads immediately can intensify the burst.

## Further reading

[Token quota accounting](https://docs.aws.amazon.com/bedrock/latest/userguide/quotas-token-burndown.html) · [CountTokens](https://docs.aws.amazon.com/bedrock/latest/userguide/count-tokens.html) · [Bedrock API error codes](https://docs.aws.amazon.com/bedrock/latest/userguide/troubleshooting-api-error-codes.html) · [SDK retries](https://docs.aws.amazon.com/sdkref/latest/guide/feature-retry-behavior.html)
