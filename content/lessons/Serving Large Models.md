# Serving Large Models

A support model works in the lab. In production, the endpoint fails to start on Monday and queues requests on Tuesday. Treat these as two investigations. On Monday you need startup events. On Tuesday you need a workload profile.

## Separate download from startup

A SageMaker AI endpoint must have room for the model, download its artifacts, and start a container that responds to health checks. Look for the last completed step in the deployment logs.

| Evidence | First check |
|---|---|
| The instance runs out of disk while extracting the weights | Check artifact size, temporary files and available storage. For an eligible EBS-backed instance, examine `VolumeSizeInGB`. |
| The download is making progress when the deadline expires | Review `ModelDataDownloadTimeoutInSeconds` and the transfer path. |
| Download finished and the container is still loading weights when the health check expires | Check the startup logs and `ContainerStartupHealthCheckTimeoutInSeconds`. |
| The process exits with a GPU memory error | Revisit instance memory, model precision and how weights are partitioned. A longer deadline cannot make the weights fit. |

**Worked case.** A model finishes downloading in 160 seconds. The container needs 420 seconds to load and warm up, but its health check expires at 300 seconds. Confirm that initialization continues normally. Increase the startup allowance with a margin and repeat the cold start. Changing the download window would leave the failure intact.

## Size for the traffic you serve

Measure input tokens, output tokens, request rate and concurrency together. Test representative prompt lengths against time to first token, end-to-end p95 latency and cost per successful request.

Imagine 60 requests per minute. Half have 500 input tokens and half have 4,500. That is 150,000 input tokens per minute. A benchmark made entirely of 500-token prompts models just 30,000. Include long responses and bursts in a second run before committing to capacity.

For Bedrock, verify the model, customization method and Region first. Supported custom Nova deployments can use on-demand inference. For predictable traffic, compare eligible reserved capacity against observed utilization.

## Check yourself

The endpoint starts reliably. Short requests are fast, but long requests queue at peak time. Which measurement would change your decision? Compare concurrent long-request latency with the same test at lower concurrency. A startup timeout change would affect neither run.

## Further reading

[Large model endpoint parameters](https://docs.aws.amazon.com/sagemaker/latest/dg/large-model-inference-hosting.html) · [Inference sizing and scaling](https://docs.aws.amazon.com/prescriptive-guidance/latest/gen-ai-inference-architecture-and-best-practices-on-aws/right-sizing-and-auto-scaling.html) · [Custom model deployment options](https://docs.aws.amazon.com/bedrock/latest/userguide/deploy-custom-model-on-demand.html)
