import { useEffect, useState } from "react";
import {
  ArrowRight,
  BookOpen,
  Check,
  Clock3,
  Lightbulb,
  MessagesSquare,
  RotateCcw,
  Target,
} from "lucide-react";
import {
  api,
  CoachAttempt,
  CoachCheck,
  Item,
  isCorrect,
  lookup,
  State,
  useCoach,
} from "./model";
import { GuideLinks } from "./GuideCard";
import { ExamReasoning } from "./Reasoning";

const labels = {
  guided: "Guided practice",
  contrast: "Change one constraint",
  check: "Independent check",
  skill: "Same skill",
  objective: "Same objective · different skill",
  repeat: "Repeat question",
};
function date(value: string) {
  return new Date(value).toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

// Viewing study materials during a pending check counts as help, including in another tab.
export function useStudyActivity(
  state: State | undefined,
  page: string,
  id?: string,
) {
  const active = state?.coach?.attempts
    .filter((a) => a.kind === "check" && !a.ended && !a.assisted)
    .map((a) => a.id)
    .join(",");
  useEffect(() => {
    if (
      !active ||
      !(
        ["library", "guides", "flashcards", "quiz", "tutor", "path"].includes(
          page,
        ) ||
        (page === "coach" && !active.split(",").includes(id || ""))
      )
    )
      return;
    for (const key of active.split(","))
      void api("coach/attempts/" + key + "/assist", {}).catch(() => {});
  }, [active, page, id]);
}

export function GuidedPractice() {
  const { state, busy, post } = useCoach();
  const data = state.coach;
  if (!data || (!data.lessons.length && !data.warnings.length)) return null;
  return (
    <section className="panel pad stack compact training">
      <div className="section-title">
        <h2>Guided practice</h2>
        <span className="tag">
          <Clock3 size={14} /> 5 min per case
        </span>
      </div>
      <p className="quiet">
        Reason through a decision, get a hint if you need one, then check your
        understanding in a week.
      </p>
      <div className="lesson-list">
        {data.lessons.map((l) => {
          const open = data.attempts.find((a) => !a.ended && a.lesson === l.id);
          return (
            <button
              className="lesson-link"
              key={l.id}
              disabled={busy}
              onClick={() => post("coach/attempts", { lesson: l.id })}
            >
              <span>
                <small>
                  {open ? "Resume" : "Start"} · Skill {l.skill}
                </small>
                <strong>{l.title}</strong>
              </span>
              <ArrowRight size={18} />
            </button>
          );
        })}
      </div>
      {data.warnings.map((w) => (
        <p className="quiet" key={w}>
          {w}
        </p>
      ))}
    </section>
  );
}

export function CoachHistory() {
  const { state } = useCoach();
  const data = state.coach;
  if (!data?.attempts.length) return null;
  return (
    <div className="stack compact training-history">
      <h2>Guided practice & checks</h2>
      {data.attempts.map((a) => (
        <a href={"#coach/" + a.id} className="row-action" key={a.id}>
          <span className="tile">
            <Target size={18} />
          </span>
          <span className="grow">
            <strong>
              {a.kind === "check" ? a.title : labels[a.kind] + " · " + a.title}
            </strong>
            <small>
              {date(a.createdAt)} · {a.assisted ? "With help" : "No help"}
              {a.hints > 0 ? " · Hints used " + a.hints : ""}
            </small>
          </span>
          <span>
            {!a.ended
              ? "Resume"
              : a.skipped
                ? "Skipped"
                : a.correct
                  ? "Correct"
                  : "Incorrect"}
          </span>
        </a>
      ))}
      {data.checks
        .filter((c) => !c.due)
        .map((c) => (
          <small key={c.id}>
            {c.available
              ? "Next independent check · " + date(c.dueAt)
              : "No new case available"}
          </small>
        ))}
    </div>
  );
}

export function CoachStats() {
  const { state } = useCoach();
  const data = state.coach;
  if (!data) return null;
  const checks = data.attempts.filter((a) => a.kind === "check");
  const valid = checks.filter((a) => a.ended && !a.skipped && !a.assisted);
  return (
    <section className="panel pad stack compact">
      <div className="section-title">
        <h2>Independent checks</h2>
        <strong>
          {valid.length
            ? valid.filter((a) => a.correct).length +
              " / " +
              valid.length +
              " correct without help"
            : "No independent checks yet"}
        </strong>
      </div>
      <p className="quiet">
        Only the first answer to a new case counts. Guided practice and
        flashcard ratings stay separate.
      </p>
      <div className="filters">
        {[
          [
            "With help",
            checks.filter((a) => a.ended && !a.skipped && a.assisted).length,
          ],
          ["In progress", checks.filter((a) => !a.ended).length],
          ["Skipped", checks.filter((a) => a.skipped).length],
          [
            "Due",
            data.checks.filter((c) => c.due && !c.attempt && c.available)
              .length,
          ],
          ["No new case", data.checks.filter((c) => !c.available).length],
        ].map(([label, n]) => (
          <span className="tag" key={label}>
            {label} · {n}
          </span>
        ))}
      </div>
    </section>
  );
}

export function CheckRow({ check }: { check: CoachCheck }) {
  const { post, busy } = useCoach();
  return (
    <div className="activity">
      <button
        className="row-action"
        disabled={busy || !check.available || check.deferred}
        onClick={() => post("coach/attempts", { check: check.id })}
      >
        <span className="tile quiz">
          <Target />
        </span>
        <span className="grow">
          <strong>Independent check</strong>
          <small>
            {!check.available
              ? "No new case available"
              : check.deferred
                ? "Postponed for 24 hours"
                : check.attempt
                  ? "Resume · 2 min"
                  : "New case · No hints · 2 min"}
          </small>
        </span>
      </button>
      {check.available && (
        <button
          className="link"
          disabled={busy}
          onClick={() => post("coach/checks/" + check.id + "/defer")}
        >
          {check.deferred ? "Restore check" : "Later"}
        </button>
      )}
    </div>
  );
}

export function FollowUp({
  origin,
  question,
  next,
  source,
}: {
  origin: string;
  question?: Item;
  next?: CoachAttempt["kind"];
  source?: string;
}) {
  const { state, post, busy } = useCoach();
  const [suggestion, setSuggestion] = useState<{
    kind: CoachAttempt["kind"];
    recover?: string;
  }>();
  const key = question?.id;
  useEffect(() => {
    setSuggestion(undefined);
    if (!key || !state.questions.some((q) => q.id === key)) return;
    const ctrl = new AbortController();
    api<NonNullable<typeof suggestion>>(
      "coach/followup/" + origin + "/" + key,
      undefined,
      ctrl.signal,
    )
      .then(setSuggestion)
      .catch(() => {});
    return () => ctrl.abort();
  }, [origin, key]);
  if (!state.coach) return null;
  const note = lookup(state, question?.note || source || "");
  const lesson = state.coach.lessons.find((l) => l.id === question?.id);
  const kind = next || suggestion?.kind;
  return (
    <div className="filters">
      {suggestion?.recover && <p className="think">{suggestion.recover}</p>}
      {kind && (!question || !isCorrect(question) || lesson) && (
        <button
          className="secondary"
          disabled={busy}
          onClick={() =>
            post("coach/attempts", { origin, question: question?.id })
          }
        >
          <RotateCcw size={16} />
          {labels[kind]}
        </button>
      )}
      <a className="link" href={"#tutor" + (note ? "/" + note.id : "")}>
        <MessagesSquare size={16} />
        Ask about these sources
      </a>
    </div>
  );
}

type Detail = Omit<CoachAttempt, "lesson" | "title"> & {
  origin: string | null;
  question: string;
  count: number;
  choices: boolean;
  options: { id: string; text: string }[];
  prompt?: string;
  clues: string[];
  draft: string[];
  feedback?: Item;
  criteria?: string[];
  recover?: string;
  next?: CoachAttempt["kind"];
};

export function Exercise({ id }: { id: string }) {
  const { state, busy, post, openNote } = useCoach();
  const summary = state.coach?.attempts.find((a) => a.id === id);
  const [data, setData] = useState<Detail>();
  const [error, setError] = useState("");
  const path = "coach/attempts/" + id;
  useEffect(() => {
    const ctrl = new AbortController();
    api<Detail>(path, undefined, ctrl.signal)
      .then(setData)
      .catch((e) => {
        if (!ctrl.signal.aborted) setError(e.message);
      });
    return () => ctrl.abort();
  }, [path, summary?.revision]);
  if (error || !summary)
    return (
      <div className="panel pad stack">
        <p role="alert">{error || "This exercise is no longer available."}</p>
        <a className="link" href="#quiz">
          Back to quiz
        </a>
      </div>
    );
  if (!data) return <p role="status">Loading exercise…</p>;
  const a = data,
    f = a.feedback,
    guided = a.kind === "guided",
    check = a.kind === "check";
  const waiting = busy || summary.revision > a.revision;
  const nextCheck = state.coach?.checks.find(
    (c) => c.id !== a.origin && c.origin === id,
  );
  function send(action: string, selected?: string[]) {
    void post(path + "/" + action, { revision: a.revision, selected });
  }
  function pick(key: string) {
    const selected = a.draft.includes(key)
      ? a.draft.filter((k) => k !== key)
      : a.count === 1
        ? [key]
        : [...a.draft, key];
    if (selected.length <= a.count) send("draft", selected);
  }
  return (
    <div className="focus stack training">
      <div className="section-title">
        <span className="eyebrow">
          {check && !a.ended ? "New case · 2 min" : labels[a.kind]}
        </span>
        <a className="link" href="#history">
          {a.ended ? "View history" : "Save & exit"}
        </a>
      </div>
      <section className="panel pad stack">
        <h2 className="question">{a.question}</h2>
        {!a.ended && guided && (
          <div className="think">
            <strong>Think first</strong>
            <p>{a.prompt}</p>
            <textarea
              aria-label="Your reasoning"
              placeholder="Say your reasoning aloud or jot it down here. This text is not saved."
              rows={2}
            />
            {a.clues.map((h, i) => (
              <p key={i}>
                <strong>Hint {i + 1} · </strong>
                {h}
              </p>
            ))}
            <div className="filters">
              {a.hints < 2 && (
                <button
                  className="link"
                  disabled={waiting}
                  onClick={() => send("hint")}
                >
                  <Lightbulb size={16} />
                  {a.hints ? "Another hint" : "Hint"}
                </button>
              )}
              {!a.choices && (
                <button
                  className="primary"
                  disabled={waiting}
                  onClick={() => send("choices")}
                >
                  Show choices <ArrowRight size={16} />
                </button>
              )}
            </div>
          </div>
        )}
        {a.choices && !a.skipped && (
          <div className="answers">
            {a.options.map((o, i) => {
              const picked = a.draft.includes(o.id),
                right = f?.correct?.includes(o.id);
              return (
                <button
                  key={o.id}
                  aria-pressed={picked}
                  disabled={waiting || !!a.ended}
                  className={
                    "option " +
                    (right
                      ? "right"
                      : picked
                        ? f
                          ? "incorrect"
                          : "chosen"
                        : "")
                  }
                  onClick={() => pick(o.id)}
                >
                  <b>{String.fromCharCode(i + 65)}</b>
                  <span>
                    {o.text}
                    {right && <strong> · Correct</strong>}
                    {picked && f && " · Your choice"}
                  </span>
                </button>
              );
            })}
          </div>
        )}
        {check && !a.ended && (
          <div className="think">
            <p>
              Using study materials counts as help. You can still finish the
              case.
            </p>
            <label>
              <input
                type="checkbox"
                checked={a.assisted}
                disabled={waiting || a.assisted}
                onChange={() => send("assist")}
              />{" "}
              I used help
            </label>
          </div>
        )}
        {!a.ended && a.choices && (
          <div className="section-title">
            {check ? (
              <button
                className="link"
                disabled={waiting}
                onClick={() => {
                  if (
                    confirm(
                      "Skip this case? It cannot be used as a new check again.",
                    )
                  )
                    send("skip");
                }}
              >
                Skip check
              </button>
            ) : (
              <small>
                Choose {a.count} · {a.assisted ? "With help" : "No hints used"}
              </small>
            )}
            <button
              disabled={waiting || a.draft.length !== a.count}
              className="primary"
              onClick={() => send("answer", a.draft)}
            >
              Submit <ArrowRight size={16} />
            </button>
          </div>
        )}
        {a.skipped && (
          <p>Skipped · This case will not count towards your score.</p>
        )}
        {f && (
          <div className="feedback stack compact">
            <h3 role="status" className={a.correct ? "ok" : "wrong"}>
              {a.correct ? "Correct" : "Incorrect"} ·{" "}
              {a.assisted ? "With help" : "Without help"}
            </h3>
            {a.criteria && (
              <div className="think">
                <strong>Explain your choice</strong>
                <p>
                  {a.recover ||
                    "Which constraint rules out the closest alternative?"}
                </p>
                {a.criteria.map((s) => (
                  <div className="criterion" key={s}>
                    <Check size={16} />
                    <span>{s}</span>
                  </div>
                ))}
              </div>
            )}
            {f.reasoning && <ExamReasoning detail={f.reasoning} />}
            {a.options.map((o, i) => (
              <p key={o.id}>
                <b>{String.fromCharCode(i + 65)} · </b>
                {f.explanations?.[o.id]}
              </p>
            ))}
            <div className="filters">
              {lookup(state, f.note) && (
                <button
                  className="link"
                  onClick={() => openNote(f.note, f.section)}
                >
                  <BookOpen size={16} />
                  {f.note}
                </button>
              )}
              <a
                className="link"
                target="_blank"
                rel="noreferrer"
                href={f.source}
              >
                AWS technical reference
              </a>
              {state.questions.some((q) => q.id === f.id) && (
                <a className="link" href={"#flashcards/" + f.id}>
                  Review flashcard
                </a>
              )}
            </div>
            <GuideLinks
              source={"coach-" + id}
              matches={(b) => b.questionId === f.id && b.version === f.version}
            />
            {guided ? (
              <FollowUp origin={id} next={a.next} source={f.note} />
            ) : (
              <a className="link" href="#quiz">
                Back to quiz
              </a>
            )}
            {nextCheck && (
              <p className="quiet">
                {nextCheck.available
                  ? "Independent check due " + date(nextCheck.dueAt)
                  : "No new case available"}
              </p>
            )}
          </div>
        )}
      </section>
    </div>
  );
}
