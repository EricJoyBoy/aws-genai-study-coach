// The dashboard and the static site use the same examples and practice IDs.
type Pair<T> = [T, T];
export type Comparison = {
  slug: string;
  topic: string;
  choices: Pair<string>;
  summary: string;
  rows: [string, string, string][];
  cases: Pair<{
    label: string;
    prompt: string;
    answer: 0 | 1;
    why: string;
    flow: [string, string, string];
  }>;
  caution: string;
  practice: Pair<[string, string]>;
  sources: [string, string][];
  lessons: string[];
};

export const comparisonTitle = (item: Comparison) => item.choices.join(" vs ");
const bedrock = "https://docs.aws.amazon.com/bedrock/latest/userguide/";
const stepFunctions = "https://docs.aws.amazon.com/step-functions/latest/dg/";

export const comparisons: Comparison[] = [
  {
    slug: "converse-vs-invokemodel",
    topic: "Model APIs",
    choices: ["Converse", "InvokeModel"],
    summary:
      "Choose an Amazon Bedrock inference API for a shared chat interface or a model that requires its own request format.",
    rows: [
      [
        "Request",
        "Send messages with roles and typed content blocks.",
        "Encode the request body according to the selected model’s contract.",
      ],
      [
        "Portability",
        "Reuse a chat adapter across compatible models.",
        "Adapt payloads and response parsing for each native schema.",
      ],
      [
        "Streaming",
        "Use ConverseStream and process events.",
        "Use InvokeModelWithResponseStream on a supported model.",
      ],
      [
        "Before launch",
        "Check supported inputs and optional features.",
        "Validate the native request and output format.",
      ],
    ],
    cases: [
      {
        label: "Chat prototype",
        prompt:
          "A team wants one message format for two supported chat models. It must compare the same conversation across providers.",
        answer: 0,
        why: "Both models support the same message contract. Replay identical turns and measure quality and latency separately.",
        flow: ["Chat history", "Converse", "Model A or B"],
      },
      {
        label: "Native payload",
        prompt:
          "The team adds a model that supports the native Invoke API only. Its adapter already builds the required request body.",
        answer: 1,
        why: "Model support is decisive. Send the native payload and parse the response using that model’s documented schema.",
        flow: ["Model adapter", "InvokeModel", "Native response"],
      },
    ],
    caution:
      "Converse can pass additional model fields on supported models. A provider-specific setting alone does not force a switch of API.",
    practice: [
      ["design-01", "Compare two providers"],
      ["aip-1-3-3-02", "Check image support"],
    ],
    sources: [
      ["Converse API", bedrock + "conversation-inference.html"],
      ["Invoke API", bedrock + "inference-api.html"],
    ],
    lessons: ["RAG Regression and Prompt Contracts"],
  },
  {
    slug: "rag-vs-fine-tuning",
    topic: "Customization",
    choices: ["RAG", "Fine-tuning"],
    summary:
      "Decide whether a support assistant needs current, attributable evidence or a change in how it performs a repeatable task.",
    rows: [
      [
        "What changes",
        "Retrieved context enters the request.",
        "Training examples modify the model’s parameters.",
      ],
      [
        "Input",
        "Indexed documents with provenance and access rules.",
        "Representative examples of the desired behavior.",
      ],
      [
        "Updates",
        "Refresh sources and verify retrieval after changes.",
        "Evaluate a new training run and version the result.",
      ],
      [
        "Evaluation",
        "Check evidence coverage, citations and faithfulness.",
        "Score behavior on unseen cases and check regressions.",
      ],
    ],
    cases: [
      {
        label: "Changing policy",
        prompt:
          "Return rules change every Friday. Each answer must link to the current clause so staff can verify it.",
        answer: 0,
        why: "Retrieve the latest approved passages, preserve source references and test the citations after each sync.",
        flow: ["Policy update", "Retrieve evidence", "Cited reply"],
      },
      {
        label: "Stable behavior",
        prompt:
          "All facts are in each input. A supported model still misses an internal classification convention after prompt trials. Thousands of reviewed examples are available.",
        answer: 1,
        why: "The gap is consistent task behavior. Train a candidate on representative examples and compare it with the prompt baseline on held-out data.",
        flow: ["Labeled tickets", "Fine-tune", "Test new tickets"],
      },
    ],
    caution:
      "The techniques can coexist. A customized model may still need fresh documents and verifiable sources.",
    practice: [
      ["aip-1-1-1-01", "Cite changing policies"],
      ["aip-1-6-5-01", "Test a prompt baseline"],
    ],
    sources: [
      ["Knowledge Bases", bedrock + "knowledge-base.html"],
      ["Model fine-tuning", bedrock + "custom-model-fine-tuning.html"],
    ],
    lessons: ["RAG Regression and Prompt Contracts", "Safe GenAI Releases"],
  },
  {
    slug: "semantic-vs-hybrid-search",
    topic: "Retrieval",
    choices: ["Semantic search", "Hybrid search"],
    summary:
      "Compare meaning-based retrieval with combined text and vector search for paraphrases, product codes and technical manuals.",
    rows: [
      [
        "Signal",
        "Vector similarity between a query and indexed passages.",
        "A combination of vector similarity and text matching.",
      ],
      [
        "Useful test",
        "Questions that describe the same symptom in different words.",
        "Codes, exact phrases and descriptions in the same workload.",
      ],
      [
        "Requirement",
        "A compatible vector search configuration.",
        "A supported store and a filterable text field.",
      ],
      [
        "Measure",
        "Check top results on paraphrased questions.",
        "Report exact-code and natural-language results separately.",
      ],
    ],
    cases: [
      {
        label: "Symptom search",
        prompt:
          "Customers describe symptoms in everyday language. A paraphrase benchmark already passes, and the index lacks a filterable text field.",
        answer: 0,
        why: "The existing vector search covers this need. The missing field rules out hybrid search in this configuration.",
        flow: ["Won’t charge", "Vector similarity", "Battery guide"],
      },
      {
        label: "Product codes",
        prompt:
          "The same assistant now misses rare part numbers. Its OpenSearch Serverless store has a filterable text field. Descriptions still matter.",
        answer: 1,
        why: "Test the added text signal on codes and verify that results for descriptions still meet the target.",
        flow: ["Code + symptom", "Text + vectors", "Ranked manuals"],
      },
    ],
    caution:
      "Reranking can help if the right manual is already among the candidates. An edition or tenant restriction belongs in the access and retrieval controls.",
    practice: [
      ["rag-01", "Find a product code"],
      ["rag-02", "Rerank candidates"],
    ],
    sources: [
      ["Retrieval settings", bedrock + "kb-test-config.html"],
      ["Reranking", bedrock + "rerank.html"],
    ],
    lessons: ["Vector Search Operations"],
  },
  {
    slug: "bedrock-agents-vs-step-functions",
    topic: "Orchestration",
    choices: ["Bedrock Agents", "Step Functions"],
    summary:
      "Compare model-guided tool selection with explicit AWS workflow states for approvals, branching and recovery.",
    rows: [
      [
        "Decision maker",
        "A model interprets the goal and selects available actions.",
        "A state machine follows configured transitions and conditions.",
      ],
      [
        "Execution",
        "Expose operations through action groups or return control to the caller.",
        "Define Tasks, Choice rules, retries and failure paths.",
      ],
      [
        "Evidence",
        "Inspect the proposed action, arguments and observation in a trace.",
        "Inspect state transitions and execution results.",
      ],
      [
        "Boundaries",
        "Validate arguments and authorize each operation.",
        "Make approval and timeout behavior explicit.",
      ],
    ],
    cases: [
      {
        label: "Refund approval",
        prompt:
          "A refund must follow fixed checks and wait hours for an authorized human. A denial must prevent payment.",
        answer: 1,
        why: "Use a Standard workflow with a callback and a decision check. Advance to payment only after an affirmative decision.",
        flow: ["Refund proposal", "Wait for reviewer", "Check decision"],
      },
      {
        label: "Open request",
        prompt:
          "A customer can ask about an order or request a refund estimate in free text. The assistant must select a read-only operation and collect missing details.",
        answer: 0,
        why: "Define the operations as action groups and let the agent choose according to intent. Validate tool requests in the application.",
        flow: ["Customer goal", "Agent selects tool", "Order or estimate"],
      },
    ],
    caution:
      "An agent can propose an action and a workflow can enforce the approval sequence. Tool selection alone does not grant authorization.",
    practice: [
      ["agent-01", "Expose order tools"],
      ["aip-2-1-5-02", "Handle a denial"],
    ],
    sources: [
      ["Agent orchestration", bedrock + "agents-how.html"],
      ["State machines", stepFunctions + "welcome.html"],
      ["Callback pattern", stepFunctions + "connect-to-resource.html"],
    ],
    lessons: ["Agent Reliability"],
  },
  {
    slug: "knowledge-bases-vs-custom-rag",
    topic: "Architecture",
    choices: ["Knowledge Bases", "Custom RAG"],
    summary:
      "Choose which parts of ingestion, retrieval, generation and citation handling your application needs to own.",
    rows: [
      [
        "Ingestion",
        "Configure supported sources, chunking and synchronization.",
        "Build or reuse connectors, transformations and indexing jobs.",
      ],
      [
        "Retrieval",
        "Use managed retrieval, including supported filters and reranking.",
        "Integrate proprietary indexes, rankers or federation logic.",
      ],
      [
        "Generation",
        "RetrieveAndGenerate can return answers and citations.",
        "Assemble context and preserve evidence links in application code.",
      ],
      [
        "Operations",
        "Monitor sync failures and validate source coverage.",
        "Own retries, versioning, relevance testing and traceability.",
      ],
    ],
    cases: [
      {
        label: "Existing indexes",
        prompt:
          "A company must search two proprietary indexes in place with a mandatory internal ranking engine. Neither index can be copied into a supported store.",
        answer: 1,
        why: "Keep the mandated retrieval system and build an adapter that passes ranked evidence and source IDs to generation.",
        flow: ["Private indexes", "Custom ranker", "Evidence + IDs"],
      },
      {
        label: "Managed sources",
        prompt:
          "A small team can ingest an S3 manual collection into a supported store. It needs a managed path for retrieval, answers and citations.",
        answer: 0,
        why: "Configure ingestion and use RetrieveAndGenerate. Check freshness and citation support with representative questions.",
        flow: ["S3 manuals", "Knowledge Base", "Cited answer"],
      },
    ],
    caution:
      "A middle path is available. Use Retrieve for managed evidence lookup and keep prompt assembly or answer generation in your application.",
    practice: [
      ["aip-1-5-6-01", "Return evidence only"],
      ["aip-1-4-5-02", "Audit a data sync"],
    ],
    sources: [
      ["Knowledge Bases overview", bedrock + "knowledge-base.html"],
      ["Retrieval options", bedrock + "kb-how-retrieval.html"],
    ],
    lessons: ["Vector Search Operations", "Evidence and Policy Checks"],
  },
  {
    slug: "masking-vs-blocking",
    topic: "Data protection",
    choices: ["Masking", "Blocking"],
    summary:
      "Choose how Amazon Bedrock Guardrails should handle sensitive text when a user may receive a redacted reply or no original text at all.",
    rows: [
      [
        "Action",
        "Use ANONYMIZE to replace detected sensitive spans.",
        "Use BLOCK to stop the flagged content.",
      ],
      [
        "What remains",
        "The rest of the text can remain useful.",
        "Return an approved intervention message.",
      ],
      [
        "Policy test",
        "Is a redacted remainder allowed?",
        "Must the entire flagged message be withheld?",
      ],
      [
        "Validation",
        "Check for missed identifiers and useful remaining context.",
        "Check that no original content escapes and measure false positives.",
      ],
    ],
    cases: [
      {
        label: "Support steps",
        prompt:
          "A reply includes an email address between two useful troubleshooting steps. Policy allows delivery after the address is replaced.",
        answer: 0,
        why: "Replace the detected address and preserve the surrounding instructions. Test with synthetic identifiers.",
        flow: ["Reply + address", "Replace address", "Redacted steps"],
      },
      {
        label: "Restricted output",
        prompt:
          "A stricter channel requires the entire message to be withheld whenever a sensitive identifier is detected.",
        answer: 1,
        why: "A redacted remainder would still disclose part of the original reply. Deliver only an approved notice.",
        flow: ["Detected identifier", "Block message", "Standard notice"],
      },
    ],
    caution:
      "Text filters do not cover structured tool calls and results. Validate those fields separately and decide what logs may retain.",
    practice: [
      ["aip-3-2-3-02", "Apply a stricter policy"],
      ["aip-3-2-2-02", "Protect tool arguments"],
    ],
    sources: [
      [
        "Sensitive information filters",
        bedrock + "guardrails-sensitive-filters.html",
      ],
    ],
    lessons: ["Evidence and Policy Checks"],
  },
  {
    slug: "grounding-vs-relevance",
    topic: "Evaluation",
    choices: ["Grounding", "Relevance"],
    summary:
      "Diagnose two different RAG failures in Amazon Bedrock Guardrails. Check the answer against the source and against the user’s actual question.",
    rows: [
      [
        "Compare",
        "Answer against supplied evidence.",
        "Answer against the user’s query.",
      ],
      [
        "Failure",
        "A specific claim is unsupported by the source.",
        "A true statement answers a different question.",
      ],
      [
        "First inspection",
        "Trace each number, date or promise to a passage.",
        "Identify the requested fact and locate it in the answer.",
      ],
      [
        "Next test",
        "Hold evidence fixed and vary generation.",
        "Test whether the correct fact was retrieved and used.",
      ],
    ],
    cases: [
      {
        label: "Wrong subject",
        prompt:
          "The user asks for a train’s departure time. The answer quotes the correct baggage policy. Which check should flag the mismatch?",
        answer: 1,
        why: "The quote is supported, but it never answers the time question. Compare the response with the request.",
        flow: ["Departure time?", "Baggage policy", "Off topic"],
      },
      {
        label: "Invented time",
        prompt:
          "The timetable says the departure is pending. The answer promises 09:30. Which check should flag the mismatch?",
        answer: 0,
        why: "The answer is on topic, but the passage does not support a departure time. Check the claim against the supplied timetable.",
        flow: ["Time pending", "09:30 claimed", "Unsupported"],
      },
    ],
    caution:
      "A source can be obsolete. Even a relevant, grounded reply needs the correct source revision.",
    practice: [
      ["safety-02", "Spot an off-topic answer"],
      ["aip-3-1-3-02", "Verify a deadline"],
    ],
    sources: [
      [
        "Contextual grounding checks",
        bedrock + "guardrails-contextual-grounding-check.html",
      ],
    ],
    lessons: [
      "RAG Regression and Prompt Contracts",
      "Evaluation Reports and Business Outcomes",
    ],
  },
  {
    slug: "on-demand-vs-provisioned-throughput",
    topic: "Capacity planning",
    choices: ["On-demand", "Provisioned Throughput"],
    summary:
      "Compare usage-based inference with purchased model capacity in Amazon Bedrock using workload shape, token demand and idle time.",
    rows: [
      [
        "Billing",
        "Pay for usage under the model’s applicable rates.",
        "Pay an hourly rate for purchased model units.",
      ],
      [
        "Traffic",
        "Test sporadic demand and unpredictable pilots.",
        "Assess sustained, measurable throughput requirements.",
      ],
      [
        "Capacity check",
        "Review the model’s quotas and request limits.",
        "Check supported models and Regions, unit throughput and commitment terms.",
      ],
      [
        "Cost test",
        "Estimate input and output usage over a representative period.",
        "Include quiet hours and compare full-period cost at required capacity.",
      ],
    ],
    cases: [
      {
        label: "Steady demand",
        prompt:
          "A supported model serves a continuous queue. Load tests establish a required capacity, and an approved quote for enough model units beats measured usage cost over the full term.",
        answer: 1,
        why: "The measured demand and full-period comparison support purchasing the tested capacity. Monitor utilization as the workload evolves.",
        flow: ["Measured demand", "Size model units", "Check utilization"],
      },
      {
        label: "Short pilot",
        prompt:
          "The same model runs occasional classroom demos. Usage fits within quotas and the customer wants to avoid hourly idle cost.",
        answer: 0,
        why: "Usage-based billing fits this intermittent workload. Monitor bursts and account for the model’s input and output pricing.",
        flow: ["Occasional calls", "Meter usage", "Review spend"],
      },
    ],
    caution:
      "Steady traffic alone cannot prove savings. Compare measured demand, eligible offerings and current prices for the actual model and Region.",
    practice: [
      ["aip-4-2-3-02", "Estimate token demand"],
      ["aip-4-1-2-02", "Compare cost per success"],
    ],
    sources: [
      ["Provisioned Throughput", bedrock + "prov-throughput.html"],
      ["Bedrock pricing", "https://aws.amazon.com/bedrock/pricing/"],
    ],
    lessons: ["Serving Large Models", "Token Quotas and API Errors"],
  },
];
