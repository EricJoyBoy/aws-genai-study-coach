import Markdown from "react-markdown";
import { comparisons, comparisonTitle } from "../app/comparisons.js";
import remarkGfm from "remark-gfm";
import {
  ArrowRight,
  BookOpen,
  Check,
  ChevronRight,
  CircleHelp,
  Download,
  ExternalLink,
  Layers,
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

import { activities, recommend, type Activity } from "../app/studyPlan.js";
import { Hero, Domains, Summary, PlanLink, DailyStatus, TimePicker } from "../app/Dashboard.js";

const catalog = questions.map(({ id, task, skill }) => ({ id, task, skill }));
const reviewLinks = comparisons.map((item) => ({
  ids: item.practice.map(([id]) => id),
  path: href("comparisons/" + item.slug + "/"),
  title: comparisonTitle(item),
}));
const rec = recommend({ items: catalog, grades: new Map(), due: [], rated: new Set() });
const initial = activities(rec, 20, [], { questions: 0, cards: 0, readings: 0 });
const links = {
  quiz: href("quick-check/"),
  cards: href("flashcards/"),
};
function Counts() {
  const rows = [
    ["lesson", "lessons read", lessons.map((l) => l.path)],
    ["quiz", "questions tried", []],
    ["card", "cards rated", []],
  ] as const;
  return (
    <>
      {rows.map(([key, label, ids]) => (
        <span key={key}>
          <b data-progress={key} data-items={ids.join(" ")}>
            0
          </b>{" "}
          {label}
        </span>
      ))}
    </>
  );
}
function Plan({ rows }: { rows: Activity[] }) {
  return (
    <section className="panel plan">
      <div className="section-title">
        <h2>Today’s plan</h2>
        <TimePicker minutes={20} />
      </div>
      <DailyStatus label="" />
      <div data-activities="">
        {rows.map((row, i) => (
          <PlanLink
            key={i}
            row={row}
            href={
              row.kind === "cards"
                ? links.cards
                : row.kind === "related"
                  ? href(
                      taskPath(questions.find((q) => q.id === row.ids[0])!.task) + "#" + row.ids[0],
                    )
                  : links.quiz
            }
          />
        ))}
      </div>
      <p className="goal-note quiet" hidden>
        You’ve met today’s goal. Increase your time or use the banner to keep studying.
      </p>
      <p data-storage-warning="" hidden>
        Browser storage is unavailable. Progress may be lost when you leave this page.
      </p>
    </section>
  );
}

export function Home() {
  return (
    <>
      <Hero rec={rec} href={links.quiz} />
      <div
        className="dashboard"
        data-catalog={JSON.stringify(catalog)}
        data-goals={tasks.length}
        data-quiz={links.quiz}
        data-cards={links.cards}
      >
        <Plan rows={initial} />
        <Summary
          rec={rec}
          total={tasks.length}
          more={
            <a className="icon" aria-label="How progress works" href="#progress-info">
              <CircleHelp size={18} />
            </a>
          }
          counts={<Counts />}
          footer={
            <a
              className="foot-link"
              data-review-links={JSON.stringify(reviewLinks)}
              href={href("flashcards/")}
            >
              <Layers size={17} />
              <span>Review flashcards</span>
              <ArrowRight size={16} />
            </a>
          }
        />
      </div>
      <Domains
        rec={rec}
        weights={domains.map((d) => d.weight)}
        path={href("aip-c01/")}
        domainPath={href("aip-c01/#domain-")}
      />
      <a className="panel pad section-title" href={href("comparisons/")}>
        <h2>Comparison Hub</h2>
        <span className="link">
          Explore {comparisons.length} AWS decisions <ArrowRight size={16} />
        </span>
      </a>
      <section className="panel pad stack compact prose">
        <h2>Preparing for the AIP-C01 exam</h2>
        <p>
          Take the <a href={links.quiz}>five-question quick check</a> to sample every exam domain.
          Read Exam Reasoning after each answer and try a related scenario with a different
          requirement. For retrieval practice, explore the <a href={href("rag/")}>RAG guide</a> and
          the <a href={href("practice-questions/")}>RAG and hybrid search quiz</a>.
        </p>
        <p>
          For a broader review, use the <a href={href("aip-c01/")}>AIP-C01 study path</a> to explore{" "}
          {tasks.length} objectives. The {lessons.length} lessons, {questions.length} original
          practice questions and {questions.length} flashcards are free to use here without signing
          in.
        </p>
        <h3 id="progress-info">How progress works</h3>
        <p>
          Course coverage counts objectives with at least one checked answer. Quiz accuracy uses the
          first recorded grade for each question. Earlier attempts without a grade count toward
          coverage only. A successful retry clears the mistake while preserving your first score.
          Domain mastery measures your first attempts in practice. Your exam result can differ.
        </p>
        <p>
          Your plan uses estimated study times and resets each day. This site stores progress and
          your current quiz in this browser when local storage is available. Clearing site data
          resets them.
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
        alt="The Study Coach dashboard showing a 20-minute plan, the quick check and the five exam domains."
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
