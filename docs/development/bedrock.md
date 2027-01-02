# Optional Amazon Bedrock access

[Local setup](../../README.md#optional-amazon-bedrock-answers) · [Docker setup](docker.md) · [Security](../../SECURITY.md)

The local app invokes the non-streaming Converse API. For a direct foundation model already enabled in one Region, ask your AWS administrator for a short-lived role session limited to that model. Replace both placeholders before use. This example assumes the standard AWS partition. [AWS inference permissions](https://docs.aws.amazon.com/bedrock/latest/userguide/inference-prereq.html) · [Resource ARN formats](https://docs.aws.amazon.com/service-authorization/latest/reference/list_amazonbedrock.html)

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Sid": "InvokeSelectedStudyModel",
      "Effect": "Allow",
      "Action": "bedrock:InvokeModel",
      "Resource": "arn:aws:bedrock:REGION::foundation-model/MODEL_ID"
    }
  ]
}
```

The example does not provision access, enable subscriptions or grant cross-Region inference. For an inference profile, review [the profile prerequisites](https://docs.aws.amazon.com/bedrock/latest/userguide/inference-profiles-prereq.html) and the permitted destination Regions first. Keep policies and actual credentials outside the repository.

1. Choose a model, Region and rates for your account. Start the server with the intended AWS profile. The profile belongs to the Python process.
2. Use synthetic text for a first check. Confirm the preview contains only what you intend to send. A question and an excerpt can themselves contain personal information.
3. Set per-request and session limits in **Settings → Source tutor**. Check separate account-level monitoring. The app estimates costs locally and does not read your bill.
4. Review the reply against the primary reference. Turn off Bedrock when finished. Do not retry an uncertain paid request without checking the account.

No production credentials or real AWS calls are needed for tests, screenshots or the offline benchmark.
