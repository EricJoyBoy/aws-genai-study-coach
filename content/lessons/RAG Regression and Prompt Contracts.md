# RAG Regression and Prompt Contracts

A travel assistant still replies in under two seconds after a prompt release, yet customers see more unsupported refund amounts. The client also reports occasional parsing failures. Treat factual quality and output format as separate properties.

## Isolate a quality regression

Create a versioned set of representative questions. For each, save the expected source passages, accepted facts and any required refusal. Record the model, prompt version, index and retrieval settings for both runs.

| What changed? | Evidence to collect | First action |
|---|---|---|
| The relevant exception is missing | Retrieved text against reference passages | Check freshness, segmentation and ranking. |
| The exception is present but the answer ignores it | Answer claims against the actual retrieved text | Replay the saved context with each prompt version. |
| The answer is supported but the application fails | Raw response and parser error | Check the output contract. |

In Bedrock RAG evaluations, context coverage needs reference text. Faithfulness checks the answer against the context supplied. An answer can be faithful to an incomplete context. Test retrieval and generation independently.

## Test the output contract

Suppose a client expects an integer number of cents and a currency string. Compare the candidate response against this schema before applying business checks.

```json
{
  "type": "object",
  "properties": {
    "amountCents": { "type": "integer" },
    "currency": { "type": "string" }
  },
  "required": ["amountCents", "currency"],
  "additionalProperties": false
}
```

A response with a field named `amount` violates the contract. A response with `amountCents` set to 1200 can satisfy the schema and still be wrong if the policy allows only 900. On supported models use structured outputs, then validate the value against the authorized source.

## Make the check repeatable

Store the prompt ID, version, model settings and schema version with a fixed set of cases. Test a valid amount, a missing currency, a quoted number and an amount above the allowed maximum. Decide the expected outcome for each case before running either version.

For this payment client, reject a release if any case can pass an invalid amount to the next service. If a candidate returns perfectly structured JSON for all four cases but accepts an excessive amount, keep the current version. Add the failing case to the release report and require a passing rerun before approval.

## Check yourself

Replay both prompt versions with identical retrieved text. If only one produces the wrong field name, compare template changes and the schema version. Save that input as a regression case before the next release.

## Further reading

[Prompt catalog](https://docs.aws.amazon.com/wellarchitected/latest/generative-ai-lens/genrel04-bp01.html) · [Automated checks](https://docs.aws.amazon.com/wellarchitected/latest/agentic-ai-lens/agentops02-bp01.html) · [Deploy a prompt version](https://docs.aws.amazon.com/bedrock/latest/userguide/prompt-management-deploy.html)

[Bedrock RAG metrics](https://docs.aws.amazon.com/bedrock/latest/userguide/knowledge-base-evaluation-metrics.html) · [Structured outputs](https://docs.aws.amazon.com/bedrock/latest/userguide/structured-output.html) · [Compare prompt versions](https://docs.aws.amazon.com/bedrock/latest/userguide/prompt-management-version-compare.html)
