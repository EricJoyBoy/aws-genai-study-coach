import Markdown from "react-markdown";
import { comparisons, comparisonTitle } from "../app/comparisons.js";
import remarkGfm from "remark-gfm";
import {
  ArrowRight,
  BookOpen,
  Check,
  ChevronRight,
  CircleHelp,
  Clock3,
  Download,
  ExternalLink,
  Layers,
  ListChecks,
  Sparkles,
} from "lucide-react";
import {
  domains,
  examGuide,
  href,
  lessons,
  questions,
  repository,
  skillCount,
  taskPath,
  tasks,
  type StudyLesson,
} from "./content.js";

const plan = [
  {
    title: "Read about hybrid search",
    detail: "RAG study guide · 5 min",
    path: "rag/",
    icon: BookOpen,
    color: "read",
  },
  {
    title: "RAG and hybrid search",
    detail: "5 questions · 10 min",
    path: "practice-questions/",
    icon: ListChecks,
    color: "quiz",
  },
  {
    title: "Review flashcards",
    detail: "5 cards · 5 min",
    path: "flashcards/",
    icon: Layers,
    color: "cards",
  },
];
function DomainTiles() {
  return (
    <section className="domain-block">
      <div className="section-title">
        <h2>Exam domains</h2>
        <a className="link" href={href("aip-c01/")}>
          View study path <ArrowRight size={16} />
        </a>
      </div>
      <div className="domain-grid">
        {domains.map(({ title, icon: Icon, weight }, i) => (
          <a className="panel domain" href={href("aip-c01/#domain-" + (i + 1))} key={title}>
            <div className="section-title">
              <span className={"tile d" + i}>
                <Icon />
              </span>
              <small>{weight}%</small>
            </div>
            <strong>{title}</strong>
            <small>Domain {i + 1}</small>
          </a>
        ))}
      </div>
    </section>
  );
}

function Progress() {
  const rows = [
    { key: "lesson", label: "Lessons read", items: lessons.map((l) => l.path) },
    {
      key: "quiz",
      label: "Questions tried",
      items: questions.map((q) => q.id),
    },
    { key: "card", label: "Cards reviewed", items: questions.map((q) => q.id) },
  ];
  return (
    <section className="panel summary">
      <div className="section-title">
        <h2>Your progress</h2>
        <a className="icon" aria-label="How progress works" href="#progress-info">
          <CircleHelp size={18} />
        </a>
      </div>
      <div className="summary-body">
        <div className="progress-ring" aria-hidden="true">
          <div>
            <b>0%</b>
            <small>Completed</small>
          </div>
        </div>
        <div className="legend">
          {rows.map((row) => (
            <p key={row.key}>
              <span />
              {row.label}
              <strong>
                <b data-progress={row.key} data-items={row.items.join(" ")}>
                  0
                </b>
                <em> / {row.items.length}</em>
              </strong>
            </p>
          ))}
        </div>
      </div>
      <a className="foot-link" href={href("flashcards/")}>
        <Layers size={17} /> Review flashcards <ArrowRight size={16} />
      </a>
    </section>
  );
}
export function Home() {
  return (
    <>
      <section className="hero">
        <span className="eyebrow">
          <Sparkles size={16} /> Recommended quiz
        </span>
        <h2>RAG and hybrid search</h2>
        <p>
          <ListChecks size={17} /> 5 questions <span />
          <Clock3 size={16} /> 10 min
        </p>
        <a className="start" href={href("practice-questions/")}>
          Start quiz <ArrowRight size={18} />
        </a>
      </section>
      <div className="dashboard">
        <section className="panel plan">
          <div className="section-title">
            <h2>Today’s plan</h2>
            <span className="minutes">
              <Clock3 size={14} />
              20 min
            </span>
          </div>
          {plan.map(({ title, detail, path, icon: Icon, color }) => (
            <a href={href(path)} key={title} className="activity">
              <div className="row-action">
                <span className={"tile " + color}>
                  <Icon />
                </span>
                <div>
                  <strong>{title}</strong>
                  <small>{detail}</small>
                </div>
              </div>
              <ChevronRight className="quiet" size={17} />
            </a>
          ))}
        </section>
        <Progress />
      </div>
      <DomainTiles />
      <a className="panel pad section-title" href={href("comparisons/")}>
        <h2>Comparison Hub</h2>
        <span className="link">
          Explore {comparisons.length} AWS decisions <ArrowRight size={16} />
        </span>
      </a>
      <section className="panel pad stack compact prose">
        <h2>Preparing for the AIP-C01 exam</h2>
        <p>
          Start with a retrieval problem. A parts assistant can describe a product but keeps missing
          its manual when a customer gives the exact product code. Read the{" "}
          <a href={href("rag/")}>RAG guide</a>, try the five scenarios above, then explain your
          choices from memory.
        </p>
        <p>
          For a broader review, use the <a href={href("aip-c01/")}>AIP-C01 study path</a> to explore{" "}
          {tasks.length} objectives. The {lessons.length} lessons, {questions.length} original
          practice questions and {questions.length} flashcards are free to use here without signing
          in.
        </p>
        <h3 id="progress-info">How progress works</h3>
        <p>
          Each lesson you mark as read, question you check and card you rate counts once. Your
          percentage tracks coverage. To check accuracy, use the score at the end of each quiz. This
          site stores progress in this browser when local storage is available. Clearing site data
          resets it.
        </p>
        <p>
          For offline study, spaced repetition and session history,{" "}
          <a href={href("installation/")}>install Study Coach locally</a>. The two versions keep
          separate records.
        </p>
      </section>
    </>
  );
}

export function StudyPath() {
  return (
    <>
      <section className="panel pad stack compact prose">
        <h2>How to use the exam outline</h2>
        <p>
          The numbers beside each domain show its share of scored exam content. Start with one of
          the larger domains, then revisit the skills you found difficult. For each objective,
          explain the constraint in the scenario before looking at the options.
        </p>
        <p>
          The practice sets cover {skillCount} skills across {tasks.length} objectives. These are
          independent exercises. Check the <a href={examGuide}>official AWS exam guide</a> for the
          current scope.
        </p>
      </section>
      {domains.map(({ icon: Icon, name, weight, lesson }, i) => (
        <section key={name} className="panel pad stack compact" id={"domain-" + (i + 1)}>
          <div className="filters">
            <span className={"tile d" + i}>
              <Icon />
            </span>
            <span className="eyebrow">
              Domain {i + 1} · {weight}%
            </span>
          </div>
          <h2>{name}</h2>
          <div>
            {tasks
              .filter((t) => t.id.startsWith(i + 1 + "."))
              .map((t) => (
                <a className="activity" key={t.id} href={href(t.path)}>
                  <div className="row-action">
                    <span className="tag">{t.id}</span>
                    <div>
                      <strong>{t.name}</strong>
                      <small>{t.scenario}</small>
                    </div>
                  </div>
                  <ChevronRight className="quiet" size={17} />
                </a>
              ))}
          </div>
          <a className="link" href={href(lessons[lesson].path)}>
            <BookOpen size={16} /> Read {lessons[lesson].title} <ArrowRight size={16} />
          </a>
        </section>
      ))}
    </>
  );
}

export function Library() {
  return (
    <div className="split">
      {lessons.map((lesson, i) => (
        <a key={lesson.path} className="panel pad domain lesson-card" href={href(lesson.path)}>
          <div className="section-title">
            <span className="tag">Lesson {i + 1}</span>
            <small>{lesson.minutes} min</small>
          </div>
          <h2>{lesson.title}</h2>
          <p>{lesson.summary}</p>
          <span className="link" data-status={lesson.path}>
            Read lesson <ArrowRight size={16} />
          </span>
        </a>
      ))}
    </div>
  );
}
export function Lesson({ lesson }: { lesson: StudyLesson }) {
  const next = lessons[lessons.indexOf(lesson) + 1];
  return (
    <article className="panel pad stack prose">
      <a className="link" href={href("lessons/")}>
        <BookOpen size={16} /> All lessons
      </a>
      <Markdown
        remarkPlugins={[remarkGfm]}
        skipHtml
        components={{
          table: ({ children }) => (
            <div className="table-scroll">
              <table>{children}</table>
            </div>
          ),
        }}
      >
        {lesson.body}
      </Markdown>
      <div className="filters">
        {comparisons
          .filter((c) => c.lessons.includes(lesson.title))
          .map((c) => (
            <a className="link" key={c.slug} href={href("comparisons/" + c.slug + "/")}>
              {comparisonTitle(c)} <ArrowRight size={15} />
            </a>
          ))}
      </div>
      <div className="section-title pager">
        <button className="secondary" data-read={lesson.path} aria-pressed="false" hidden>
          <Check size={17} />
          <span>Mark as read</span>
        </button>
        <a className="link" href={href(next?.path || "practice-questions/")}>
          {next ? "Next · " + next.title : "Try the practice questions"}
          <ArrowRight size={16} />
        </a>
      </div>
    </article>
  );
}

export function Install() {
  return (
    <article className="panel pad stack prose">
      <h2>Study offline on macOS or Linux</h2>
      <p>
        Install the local dashboard for spaced repetition, session history, 58 study guides and an
        optional Obsidian connection. The first run downloads dependencies. The bundled lessons and
        quizzes work offline after setup.
      </p>
      <div className="filters">
        <a className="primary" href={repository + "/archive/refs/heads/main.zip"}>
          <Download size={17} />
          Download ZIP
        </a>
        <a className="secondary" href={repository}>
          <ExternalLink size={16} />
          View on GitHub
        </a>
      </div>
      <h2>Start the dashboard</h2>
      <p>
        Install Python 3.11 or later with <code>venv</code> and SQLite FTS5, Node.js 20.9 or later
        and npm. If you have Git, run these commands in a terminal.
      </p>
      <pre>
        <code>{"git clone " + repository + ".git\ncd aws-genai-study-coach\n./start.sh"}</code>
      </pre>
      <p>
        If you downloaded the ZIP, extract it, open a terminal in the extracted folder and run{" "}
        <code>bash start.sh</code>.
      </p>
      <p>
        Open <code>http://127.0.0.1:8765</code> in your browser. Press <kbd>Ctrl+C</kbd> in the
        terminal to stop the server. Run the launcher again to resume.
      </p>
      <img
        src={href("assets/dashboard.png")}
        loading="lazy"
        width="2880"
        height="2000"
        alt="The local Study Coach dashboard showing a 20-minute plan, the RAG quiz and the five exam domains."
      />
      <h2>Keep your study records local</h2>
      <p>
        The local app starts with its own progress database. You can use the built-in content
        without AWS credentials. Connecting a personal vault and enabling the Amazon Bedrock tutor
        are optional. Check the{" "}
        <a href={repository + "#source-tutor"}>tutor and backup instructions</a> before enabling
        external inference.
      </p>
    </article>
  );
}

export function RagGuide() {
  return (
    <article className="panel pad stack prose">
      <h2>Why does the assistant miss the right manual?</h2>
      <p>
        A technician searches for “PRD-9821-X won’t charge.” The assistant returns instructions for
        a similar battery. The answer sounds plausible, but its source describes another product.
        Where would you start?
      </p>
      <p>
        Retrieval-augmented generation (RAG) gives a model passages from a knowledge base before it
        answers. First check whether the intended manual reached the model. In Amazon Bedrock
        Knowledge Bases, use{" "}
        <a href="https://docs.aws.amazon.com/bedrock/latest/APIReference/API_agent-runtime_Retrieve.html">
          Retrieve
        </a>{" "}
        to inspect the passages independently.
      </p>
      <h2>Separate three possible failures</h2>
      <ol>
        <li>
          <strong>The manual is absent.</strong> Check the document version, ingestion status and
          access filters. A recently updated file may still need a data source sync.
        </li>
        <li>
          <strong>The manual is indexed but ranks too low.</strong> Compare semantic and hybrid
          retrieval with the same filters and the same number of results.
        </li>
        <li>
          <strong>The correct passage is already present.</strong> Inspect the context sent to the
          model. Check whether it includes conflicting versions and whether the answer cites the
          right passage.
        </li>
      </ol>
      <h2>When hybrid search helps</h2>
      <p>
        Semantic search can connect “won’t charge” with “battery charging failure.” Text search can
        find the exact product code. Hybrid search combines these signals. Verify that your vector
        store supports hybrid search and has a filterable text field. See the{" "}
        <a href="https://docs.aws.amazon.com/bedrock/latest/userguide/kb-test-config.html">
          Bedrock retrieval settings
        </a>
        .
      </p>
      <h2>Test the change on two groups of queries</h2>
      <p>
        Label the expected manual for ten code lookups and ten descriptions. Record whether it
        appears in the first five results. Suppose hybrid search improves code lookups from 5 to 9
        hits but descriptions fall from 9 to 7. The overall gain hides a regression for people who
        only know the symptom.
      </p>
      <p>
        Try reranking when the candidate set contains the right evidence in a poor position.
        Reranking cannot recover a manual that the first retrieval step excluded.
      </p>
      <div className="filters">
        <a href={href("practice-questions/")} className="primary">
          Start the RAG quiz <ArrowRight size={16} />
        </a>
        <a href={href(lessons[4].path)} className="link">
          Vector Search Operations
        </a>
      </div>
    </article>
  );
}
export function BedrockGuide() {
  return (
    <article className="panel pad stack prose">
      <h2>Design a support assistant on Amazon Bedrock</h2>
      <p>
        A support team needs a chat assistant that can switch between two foundation models, cite
        current product manuals and look up a customer’s warranty. Each requirement points to a
        different design decision.
      </p>
      <h2>Choose the inference interface</h2>
      <p>
        Check whether both models support the{" "}
        <a href="https://docs.aws.amazon.com/bedrock/latest/userguide/conversation-inference.html">
          Converse API
        </a>{" "}
        and the features your application uses. A common message structure makes it easier to
        compare models. Run both against the same support cases and compare answer quality, cost per
        resolved case and time to first token.
      </p>
      <h2>Give each request the right evidence</h2>
      <p>
        Use a knowledge base to retrieve relevant manual passages and preserve their source
        references. For the warranty, use an authorized tool that reads the current order record.
        Have the application check the caller’s access to that order before returning data to the
        model.
      </p>
      <p>
        For example, “How long is the warranty?” may need just a manual. “Is my unit still covered?”
        also needs a verified purchase date and the terms that applied when the customer bought it.
      </p>
      <h2>Check policy and observability separately</h2>
      <p>
        Use{" "}
        <a href="https://docs.aws.amazon.com/bedrock/latest/userguide/guardrails.html">
          Bedrock Guardrails
        </a>{" "}
        to evaluate content against your policies. Test blocked and allowed cases. Keep
        authorization checks in the service that owns the data.
      </p>
      <p>
        Track latency, errors and token usage. Before enabling{" "}
        <a href="https://docs.aws.amazon.com/bedrock/latest/userguide/model-invocation-logging.html">
          model invocation logging
        </a>
        , decide which request and response data may be retained and who can read it.
      </p>
      <h2>Check your design</h2>
      <p>
        If the assistant quotes the right terms for the wrong customer, trace how it selected the
        order and which identity the service checked. If it cites an obsolete manual, start with the{" "}
        <a href={href("rag/")}>retrieval pipeline</a>.
      </p>
      <div className="filters">
        <a className="primary" href={href(taskPath("2.4"))}>
          Practice model APIs <ArrowRight size={16} />
        </a>
        <a className="link" href={href(lessons[6].path)}>
          Evidence and Policy Checks
        </a>
      </div>
    </article>
  );
}
