# Agent Reliability

A shipping assistant quotes the correct price. It also calls the carrier twice for the same package and takes six seconds. Reading the final answer alone hides both defects.

## Measure the tool boundary

Record the session identifier, tool name, target, elapsed time, success status and attempt number for each call. Exclude secrets and sensitive parameters. Compare equivalent operations over similar time windows.

| Observation | Next investigation |
|---|---|
| The same tool appears twice with the same inputs | Check retry behavior and whether the agent recognized the first result. |
| One target gets slower while model calls remain stable | Inspect the target span and downstream service metrics. |
| Target execution is stable while the gateway slows | Inspect authorization, routing, request processing and queuing. |

For AgentCore Gateway, `TargetExecutionTime` isolates time spent executing the target. Correlate that signal with gateway latency and call traces. A model token counter cannot show which downstream service is slow.

## Grade the outcome and the path

Define the expected behavior before reading the trace. For a quote, the agent must look up the order and call the pricing service once. No purchase should be created.

- Expected sequence · `lookup → quote`
- Actual sequence · `lookup → quote → quote`
- Returned price · correct

A price-only outcome check passes. Exact trajectory matching fails because of the extra call. In-order matching can pass because the required tools occurred in order and it permits extra calls. The right rule depends on whether repeats are allowed.

Add checks for the chosen tool and its arguments. The right function invoked with the wrong order ID is still a failure. For operations with side effects, enforce authorization and idempotency in the application.

## Check yourself

A trace contains the expected tools in reverse order. A check that ignores order can pass even if the workflow is wrong. Choose an order-sensitive evaluator and verify that the lookup result supplies the identifier for the second call.

## Further reading

[AgentCore reference trajectories](https://docs.aws.amazon.com/bedrock-agentcore/latest/devguide/ground-truth-evaluations.html) · [Gateway metrics and spans](https://docs.aws.amazon.com/bedrock-agentcore/latest/devguide/observability-gateway-metrics.html) · [Automated evaluation in CI](https://aws.amazon.com/blogs/machine-learning/automated-agent-evaluation-with-amazon-bedrock-agentcore-and-github-actions/)
