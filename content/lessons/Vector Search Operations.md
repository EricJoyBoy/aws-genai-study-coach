# Vector Search Operations

Support staff can find yesterday’s policies in 80 milliseconds. A policy uploaded this morning never appears. Increasing the search capacity is tempting. First check whether the new document reached the index.

## Follow one document

1. Pick a document with a known version, a unique identifier and an expected passage. Use a test identity authorized to read it.
2. Check that the source connector includes that path. Inspect the most recent ingestion job, its completion time and failures. Verify that updates and deletions were processed.
3. Call retrieval directly. Inspect the document identifier, metadata and returned text before asking a model to generate a response.
4. Repeat with a stable set of older queries. Track retrieval quality separately from response time.

If the expected passage never reached the index, increasing the number of results cannot retrieve it. If the correct passage is already present in the retrieved context, inspect generation and prompt construction.

## Read the right operational signals

OpenSearch Serverless manages shards. Look at capacity, traffic and latency for the relevant collection or collection group before deciding to change capacity limits.

| Signal | Question it helps answer |
|---|---|
| `SearchRequestLatency` and `SearchRequestRate` | Is the search path slower at a comparable request rate? |
| `IngestionRequestLatency` | Are bulk writes taking longer? |
| `SearchOCU` and `IndexingOCU` | Which kind of capacity is being consumed? |
| Age of the newest expected document in retrieval | Is the index fresh enough for the business? |

The last check is application-specific. Compute it from a known probe document or ingestion records. Verify metric dimensions before comparing a single collection with account-wide or group-level OCU totals.

## Worked case

Search latency is unchanged. The last successful sync was at 08:15. The missing document arrived at 08:42. A 09:00 ingestion job failed. Inspect the failure, correct it, sync again and retrieve the expected passage. An alarm on HTTP success alone would miss this failure.

## Repeat the test on Aurora PostgreSQL

Suppose the team selects Aurora for an existing PostgreSQL workload. First confirm that the cluster and Region support the Bedrock integration. Check the pgvector extension, the database user's permissions, the table mapping and an HNSW index that matches the embedding distance measure. The vector dimensions must match the embedding model.

For a paper test, use two passages about returns. One applies to a camera and the other to a laptop. Query for the camera policy with a product filter. If the table contains both passages but the camera query returns no results, check the metadata mapping and filter value before changing the index. Repeat the same query after each change.

## Check yourself

If the document is present but ranked below irrelevant results, compare embedding consistency, filters and ranking. Provisioning more capacity cannot repair an inappropriate relevance rule.

## Further reading

[Aurora setup, permissions and indexing](https://docs.aws.amazon.com/AmazonRDS/latest/AuroraUserGuide/AuroraPostgreSQL.VectorDB.html)

[Serverless capacity](https://docs.aws.amazon.com/opensearch-service/latest/developerguide/serverless-scaling.html) · [CloudWatch metrics](https://docs.aws.amazon.com/opensearch-service/latest/developerguide/monitoring-cloudwatch.html) · [Sync a knowledge base](https://docs.aws.amazon.com/bedrock/latest/userguide/kb-data-source-sync-ingest.html) · [Retrieve](https://docs.aws.amazon.com/bedrock/latest/APIReference/API_agent-runtime_Retrieve.html)
