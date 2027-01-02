import { ArrowRight, BookOpen, ChevronRight, Layers, ListChecks, RotateCcw } from "lucide-react";
import { ExamReasoning } from "../app/Reasoning.js";
import { quickCheck } from "../app/studyPlan.js";
import {
  domains,
  featured,
  href,
  lessons,
  questions,
  tasks,
  taskPath,
  type Question,
  type StudyTask,
} from "./content.js";

type Mode = "quiz" | "flashcards";
function Scenario({ q, index, total }: { q: Question; index: number; total: number }) {
  const count = q.correct.length;
  return (
    <article className="panel pad stack" data-item={q.id}>
      <div className="section-title">
        <span className="eyebrow">
          Question {index + 1} of {total}
        </span>
        <span className="tag">Skill {q.skill}</span>
      </div>
      <progress aria-label="Question number" max={total} value={index + 1} />
      <h2 className="question" tabIndex={-1} id={q.id}>
        {q.question}
      </h2>
      <div className="answers" role="group" aria-labelledby={q.id}>
        {q.options.map((o) => (
          <label key={o.id} className="option">
            <input
              type={count > 1 ? "checkbox" : "radio"}
              value={o.id}
              name={q.id}
              data-answer={q.correct.includes(o.id) ? "yes" : "no"}
            />
            <b>{o.id.toUpperCase()}</b>
            <span>{o.text}</span>
          </label>
        ))}
      </div>
      <div className="section-title" hidden data-controls>
        <span className="quiet">{count > 1 ? "Select two answers" : "Select one answer"}</span>
        <button className="primary" data-check disabled>
          Check answer
        </button>
      </div>
      <details className="feedback">
        <summary>
          Correct {count > 1 ? "answers" : "answer"} · {q.correct.join(" and ").toUpperCase()}
        </summary>
        <ExamReasoning detail={q.reasoning}>
          <a
            className="link"
            href={href(taskPath(q.task) + "#" + q.reasoning.related)}
            target="_blank"
            rel="noopener"
            aria-label="Try the other scenario in a new tab"
          >
            Try the other scenario <ArrowRight size={15} />
          </a>
        </ExamReasoning>
        <h3>Why each option fits or fails</h3>
        {q.options.map((o) => (
          <p key={o.id}>
            <strong className={q.correct.includes(o.id) ? "ok" : ""}>{o.id.toUpperCase()}.</strong>{" "}
            {o.explanation}
          </p>
        ))}
        <p>
          <a className="link" href={q.source}>
            Read the AWS documentation <BookOpen size={15} />
          </a>
        </p>
      </details>
      <div className="section-title" hidden data-graded>
        <strong role="status" tabIndex={-1} />
        <button className="primary" data-next>
          <span>{index + 1 === total ? "See score" : "Next question"}</span>{" "}
          <ArrowRight size={16} />
        </button>
      </div>
    </article>
  );
}

function Flashcard({ q, index, total }: { q: Question; index: number; total: number }) {
  return (
    <article className="panel pad stack flash" data-item={q.id}>
      <span className="tag">
        Card {index + 1} of {total} · Skill {q.skill}
      </span>
      <h2 tabIndex={-1}>{q.card.front}</h2>
      <details>
        <summary className="secondary">Show answer</summary>
        <p>{q.card.back}</p>
        <div className="filters" hidden data-controls>
          <button className="secondary" data-review>
            Review again
          </button>
          <button className="primary" data-got>
            Got it <ArrowRight size={16} />
          </button>
        </div>
      </details>
      <a className="link" href={q.source}>
        AWS reference <BookOpen size={15} />
      </a>
    </article>
  );
}

function Session({ items, mode, other }: { items: Question[]; mode: Mode; other: string }) {
  const isQuiz = mode === "quiz",
    Item = isQuiz ? Scenario : Flashcard;
  return (
    <section className="stack" id={mode} data-session={mode}>
      {items.map((q, index) => (
        <Item key={q.id} q={q} index={index} total={items.length} />
      ))}
      <div className="panel pad stack" data-results hidden>
        <h2 tabIndex={-1} />
        <p />
        <div className="filters">
          <button className="secondary" data-restart>
            <RotateCcw size={16} />
            <span>{isQuiz ? "Retry quiz" : "Review deck"}</span>
          </button>
          <button className="primary" data-repeat hidden>
            {isQuiz ? "Review mistakes" : "Review missed cards"}
          </button>
          <a className="link" href={other}>
            {isQuiz ? "Try flashcards" : "Take the quiz"} <ArrowRight size={16} />
          </a>
        </div>
        <a href={href()} className="link">
          Back to Today <ArrowRight size={16} />
        </a>
      </div>
    </section>
  );
}

function Directory({ mode }: { mode: Mode }) {
  return (
    <section className="stack" id="objectives">
      <h2>{mode === "quiz" ? "Practice questions" : "Flashcards"} by exam objective</h2>
      {domains.map(({ title, icon: Icon }, i) => (
        <section key={title} className="panel pad">
          <div className="filters">
            <span className={"tile d" + i}>
              <Icon />
            </span>
            <h3>{title}</h3>
          </div>
          {tasks
            .filter((t) => t.id.startsWith(i + 1 + "."))
            .map((t) => (
              <a
                className="activity"
                data-ids={t.questions.map((q) => q.id).join(" ")}
                key={t.id}
                href={href(t.path + (mode === "quiz" ? "" : "#flashcards"))}
              >
                <div className="row-action">
                  <span className="tag">{t.id}</span>
                  <strong>{t.name}</strong>
                </div>
                <small>
                  {t.questions.length} {mode === "quiz" ? "questions" : "cards"}
                </small>
                <ChevronRight size={16} />
              </a>
            ))}
        </section>
      ))}
    </section>
  );
}

export function Practice({ mode, mixed = false }: { mode: Mode; mixed?: boolean }) {
  const quiz = mode === "quiz";
  return (
    <>
      <div className="section-title">
        <h2 data-session-name="">
          {mixed ? "One scenario per exam domain" : "RAG and hybrid search"}
        </h2>
        <a href="#objectives" className="link">
          Browse all objectives <ArrowRight size={16} />
        </a>
      </div>
      <Session
        items={mixed ? quickCheck.map((id) => questions.find((q) => q.id === id)!) : featured}
        mode={mode}
        other={href(quiz ? "flashcards/" : "practice-questions/")}
      />
      <div className="filters">
        {quiz && (
          <a className="link" href={href("comparisons/")}>
            Comparison Hub <ArrowRight size={16} />
          </a>
        )}
        {mixed ? (
          <a className="link" href={href("practice-questions/")}>
            RAG and hybrid search <ArrowRight size={16} />
          </a>
        ) : (
          <a className="link" href={href("rag/")}>
            <BookOpen size={16} /> Study the RAG guide
          </a>
        )}
      </div>
      <Directory mode={mode} />
    </>
  );
}

export function Objective({ task }: { task: StudyTask }) {
  const index = tasks.indexOf(task),
    domain = Number(task.id[0]),
    next = tasks[index + 1],
    lesson = lessons[domains[domain - 1].lesson];
  return (
    <>
      <div className="stack compact">
        <p>{task.scenario}</p>
        <div className="filters" data-modes>
          <a className="secondary" href="#quiz">
            <ListChecks size={17} />
            Quiz · {task.questions.length}
          </a>
          <a className="secondary" href="#flashcards">
            <Layers size={17} />
            Flashcards · {task.questions.length}
          </a>
        </div>
      </div>
      <Session items={task.questions} mode="quiz" other="#flashcards" />
      <Session items={task.questions} mode="flashcards" other="#quiz" />
      <div className="panel pad stack compact">
        <h2>Keep studying</h2>
        <a className="link" href={href(lesson.path)}>
          <BookOpen size={16} />
          {lesson.title}
        </a>
        <a className="link" href={href("aip-c01/#domain-" + domain)}>
          Review domain {domain} · {domains[domain - 1].title}
        </a>
        {next && (
          <a className="link" href={href(next.path)}>
            Next · {next.name} <ArrowRight size={16} />
          </a>
        )}
      </div>
    </>
  );
}
