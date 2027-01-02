import { useEffect, useState } from "react";
import { t } from "./messages";
import { GuideLinks } from "./GuideCard";
import { CheckRow, CoachStats } from "./Coaching";
import { readLocal, storeLocal } from "./navigation";
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  CalendarClock,
  Check,
  ChevronRight,
  Clock3,
  Layers,
  ListChecks,
  Network,
  Boxes,
  ShieldCheck,
  Gauge,
  SearchCheck,
  Target,
  Timer,
  RotateCcw,
} from "lucide-react";
import {
  weights,
  tasks,
  lookup,
  metrics,
  State,
  useCoach,
  nextStep,
  done,
  rag,
  isCorrect,
} from "./model";

const icons = [Boxes, Network, ShieldCheck, Gauge, SearchCheck];
export function DomainIcon({ i }: { i: number }) {
  const Icon = icons[i];
  return (
    <span className={"tile d" + i}>
      <Icon size={21} />
    </span>
  );
}
const dayKey = () => new Date().toLocaleDateString("sv-SE");
type Activity = {
  type: "read" | "quiz" | "cards";
  title: string;
  mins: number;
  ids: string[];
  baseline: number;
  ratings?: Record<string, number>;
  skip?: boolean;
};
type Plan = { minutes: number; activities: Activity[] };
function planToday(state: State, minutes: number): Plan {
  const { errors, covered, attempted } = metrics(state);
  const activities: Activity[] = [];
  let left = minutes;
  const due = state.questions
    .filter((q) => q.reviews && q.due)
    .sort((a, b) => a.dueAt!.localeCompare(b.dueAt!));
  const available = state.questions.filter(
    (q) => !attempted.some((x) => x.id === q.id),
  );
  const sorted = available.sort(
    (a, b) =>
      Number(covered.has(a.task)) - Number(covered.has(b.task)) ||
      weights[Number(b.task[0]) - 1] - weights[Number(a.task[0]) - 1],
  );
  function cards(ids: string[], title: string) {
    const count = Math.min(ids.length, 5, left);
    if (!count) return;
    activities.push({
      type: "cards",
      title,
      mins: count,
      ids: ids.slice(0, count),
      baseline: 0,
      ratings: Object.fromEntries(
        state.questions.map((q) => [q.id, q.reviews]),
      ),
    });
    left -= count;
  }
  function quiz(ids: string[], title: string) {
    const count = Math.min(ids.length, Math.floor(left / 2));
    if (!count) return;
    activities.push({
      type: "quiz",
      title,
      mins: count * 2,
      ids: ids.slice(0, count),
      baseline: state.history.length,
    });
    left -= count * 2;
  }
  if (due.length)
    cards(
      due.map((q) => q.id),
      "Cards due for review",
    );
  if (errors.length)
    quiz(
      errors.map((q) => q.id),
      "Review mistakes",
    );
  const first = !state.history.length;
  const nextNote = first ? "Hybrid Search" : sorted[0]?.note;
  const notes = [...new Set([nextNote, ...tasks.flatMap((t) => t.notes)])]
    .map((title) => title && lookup(state, title))
    .filter((n) => n && !n.read);
  function reading() {
    const n = notes.shift();
    if (left >= 5 && n) {
      activities.push({
        type: "read",
        title: n.title,
        ids: [n.id],
        mins: 5,
        baseline: 0,
      });
      left -= 5;
    }
  }
  if (first || left >= 15) reading();
  const pilot = rag(state.questions);
  if (first && pilot.length) quiz(pilot, "RAG and hybrid search");
  else
    quiz(
      (available.length ? sorted : state.questions)
        .slice(0, 5)
        .map((q) => q.id),
      available.length ? "New objectives" : "Mixed review",
    );
  if (!due.length)
    cards(
      state.questions.filter((q) => !q.reviews).map((q) => q.id),
      "New flashcards",
    );
  while (left >= 5 && notes.length) reading();
  return { minutes, activities };
}
function PlanPanel() {
  const { state, openNote, go, start, busy } = useCoach();
  const key = "study-plan-" + dayKey();
  const [plan, save] = useState<Plan>(
    () => readLocal<Plan | null>(key, null) ?? planToday(state, 20),
  );
  useEffect(() => storeLocal(key, plan), [key, plan]);
  const { activities, minutes } = plan;

  const update = (target: Activity) =>
    save({
      ...plan,
      activities: activities.map((a) =>
        a === target ? { ...a, skip: !a.skip } : a,
      ),
    });
  const items = activities.map((a) => {
    const pending =
      a.type === "cards"
        ? a.ids.filter((id) =>
            state.questions.some(
              (q) => q.id === id && q.reviews <= (a.ratings?.[id] ?? 0),
            ),
          )
        : [];
    const session = state.history
      .slice(0, Math.max(0, state.history.length - a.baseline))
      .find((s) => a.ids.every((id) => s.items.some((q) => q.id === id)));
    const note = state.notes.find((n) => n.id === a.ids[0]);
    const completed =
      a.type === "read"
        ? note?.read
        : a.type === "cards"
          ? pending.length === 0
          : session && done(session);
    const Icon =
      a.type === "read" ? BookOpen : a.type === "quiz" ? ListChecks : Layers;
    const title = a.type === "read" ? a.title : t.label(a.title);
    const label =
      a.type === "read"
        ? t.reading
        : a.type === "quiz"
          ? t.questions(a.ids.length)
          : t.cards(pending.length);
    function run() {
      if (a.type === "read") {
        openNote(a.title);
        return;
      }
      if (a.type === "cards") {
        go(
          "flashcards/" +
            (pending.length ? pending : a.ids)
              .map(encodeURIComponent)
              .join(","),
        );
        return;
      }
      if (session) {
        go("quiz/" + session.id + "/" + nextStep(session));
        return;
      }
      start(a.ids, title);
    }
    return { a, title, completed, Icon, label, run };
  });
  const checks = (state.coach?.checks ?? []).filter((c) => c.due);
  const reserved = checks.filter((c) => !c.deferred && c.available).length * 2;
  let budget = minutes - reserved;
  const visible = items.filter((item) => {
    if (!reserved || item.a.skip || item.completed) return true;
    if (item.a.mins > budget) return false;
    budget -= item.a.mins;
    return true;
  });
  const remaining =
    reserved +
    visible
      .filter((i) => !i.a.skip && !i.completed)
      .reduce((sum, i) => sum + i.a.mins, 0);
  return (
    <section className="panel plan">
      <div className="section-title">
        <h2>{t.plan}</h2>
        <div className="flex items-center gap-1">
          <button
            title={t.recalculate}
            aria-label={t.recalculate}
            className="icon"
            onClick={() => save(planToday(state, minutes))}
          >
            <RotateCcw size={15} />
          </button>
          <label className="minutes">
            <Timer size={16} />
            <select
              aria-label={t.timeToday}
              value={minutes}
              onChange={(e) => save(planToday(state, Number(e.target.value)))}
            >
              {[10, 15, 20, 30, 45].map((n) => (
                <option value={n} key={n}>
                  {n} min
                </option>
              ))}
            </select>
          </label>
        </div>
      </div>
      {checks.map((c) => (
        <CheckRow key={c.id} check={c} />
      ))}
      {visible.map(({ a, title, Icon, label, run, completed }, i) => (
        <div className={"activity " + (a.skip ? "deferred" : "")} key={i}>
          <button
            onClick={run}
            disabled={busy || a.skip}
            className="row-action"
          >
            <span className={"tile " + (completed ? "good" : a.type)}>
              {completed ? <Check /> : <Icon />}
            </span>
            <span className="grow">
              <strong>{title}</strong>
              <small>
                {a.skip
                  ? t.postponed
                  : completed
                    ? t.completed
                    : label + " · " + a.mins + " min"}
              </small>
            </span>
          </button>
          {!completed && (
            <button
              className="icon postpone"
              onClick={() => update(a)}
              title={a.skip ? t.restore : t.postpone}
            >
              {a.skip ? <RotateCcw size={17} /> : <CalendarClock size={17} />}
            </button>
          )}
          {!a.skip && (
            <button
              className="icon"
              aria-label={t.open + " " + title}
              onClick={run}
              disabled={busy}
            >
              <ChevronRight size={19} />
            </button>
          )}
        </div>
      ))}
      {visible.length < items.length && (
        <p className="quiet pb-3">
          {items.length - visible.length} more activities outside this budget.
          Increase your time to include them.
        </p>
      )}
      {!activities.length && !checks.length && (
        <p className="quiet">{t.noActivities}</p>
      )}
      {items.some((i) => i.a.skip) && (
        <p className="quiet pb-3">
          {remaining} {t.remaining}
        </p>
      )}
    </section>
  );
}

export function Home() {
  const { state, start, go, busy } = useCoach();
  const { covered, notesRead, attempted, errors, reviews } = metrics(state);
  const current = state.history.find((s) => !done(s));
  const remaining = state.questions.filter(
    (q) => !attempted.some((a) => a.id === q.id),
  );
  const pilot = rag(state.questions);
  const first = !attempted.length && pilot.length > 0;
  const ids = first
    ? pilot
    : (errors.length ? errors : remaining.length ? remaining : state.questions)
        .slice(0, 5)
        .map((q) => q.id);
  const label =
    current?.label ||
    (first
      ? "RAG and hybrid search"
      : errors.length
        ? "Review mistakes"
        : remaining.length
          ? "New objectives"
          : "Mixed review");
  const length = current
    ? current.items.length - nextStep(current)
    : ids.length;
  const pct = Math.round((covered.size / tasks.length) * 100);
  function launch() {
    if (current) go("quiz/" + current.id + "/" + nextStep(current));
    else start(ids, label);
  }
  return (
    <div className="stack">
      <section className="hero">
        <div className="eyebrow">
          <Target size={17} />
          {current ? t.inProgress : t.recommended}
        </div>
        <h2>{t.label(label)}</h2>
        <p>
          <ListChecks size={17} />
          {t.questions(length)}
          <span /> <Clock3 size={16} />
          {length * 2} min
        </p>
        <button onClick={launch} disabled={busy || !length}>
          {current ? t.resumeQuiz : t.startQuiz} <ArrowRight size={18} />
        </button>
      </section>
      <div className="dashboard">
        <PlanPanel key={dayKey()} />
        <section className="panel summary">
          <div className="section-title">
            <h2>{t.progress}</h2>
            <a className="icon" title={t.openStats} href="#statistics">
              <ArrowUpRight size={20} />
            </a>
          </div>
          <div className="summary-body">
            <div
              className="progress-ring"
              style={{
                background:
                  "conic-gradient(var(--brand) " + pct + "%,#edeafb 0)",
              }}
            >
              <div>
                <b>{pct}%</b>
                <small>{t.coverage}</small>
              </div>
            </div>
            <div className="legend">
              {[
                [t.objectives, covered.size, tasks.length],
                [t.notesRead, notesRead, state.notes.length],
                [t.questionCount, attempted.length, state.catalogSize],
              ].map(([name, n, total]) => (
                <p key={name}>
                  <span />
                  {name}
                  <strong>
                    {n} <em>/ {total}</em>
                  </strong>
                </p>
              ))}
            </div>
          </div>
          <a href="#flashcards" className="foot-link">
            <Layers size={17} />
            {reviews
              ? t.reviews(reviews)
              : t.availableCards(state.questions.length)}
            <ChevronRight size={17} />
          </a>
        </section>
      </div>
      <section className="domain-block">
        <div className="section-title">
          <h2>{t.examDomains}</h2>
          <a href="#path" className="link">
            {t.viewPath} <ArrowRight size={16} />
          </a>
        </div>
        <div className="domain-grid">
          {t.domains.map((name, i) => (
            <a key={i} href={"#path/" + (i + 1)} className="panel domain">
              <div className="flex items-center justify-between">
                <DomainIcon i={i} />
                <small>{weights[i]}%</small>
              </div>
              <strong>{name}</strong>
              <small>
                {t.domain} {i + 1}
              </small>
            </a>
          ))}
        </div>
      </section>
    </div>
  );
}

export function Path({ initial }: { initial?: string }) {
  const { state, start, openNote, go } = useCoach();
  const number = Number(initial) || 1;
  const { covered, attempted } = metrics(state);
  const list = tasks.filter((task) => task.id.startsWith(number + "."));
  return (
    <div className="stack">
      <div className="filters">
        {t.domains.map((d, i) => (
          <button
            key={i}
            className={i + 1 === number ? "primary" : "secondary"}
            onClick={() => go("path/" + (i + 1))}
          >
            D{i + 1} · {weights[i]}%
          </button>
        ))}
      </div>
      <div className="section-title">
        <h2>{t.domains[number - 1]}</h2>
        <span className="quiet">
          {list.filter((task) => covered.has(task.id)).length} {t.of}{" "}
          {list.length} {t.practiced}
        </span>
      </div>
      {list.map((task) => {
        const qs = state.questions.filter((q) => q.task === task.id);
        const published = task.skills.filter((skill) =>
          state.catalogSkills.includes(skill),
        );
        const missing = task.skills.filter(
          (skill) => !published.includes(skill),
        );
        return (
          <section className="panel pad task" key={task.id}>
            <div className="section-title">
              <h3>
                {task.id} · {task.name}
              </h3>
              {covered.has(task.id) && <Check className="ok" />}
            </div>
            <p>{task.scenario}</p>
            <small>
              {t.skills} · {published.join(", ") || t.none}
              {missing.length > 0 && (
                <>
                  {" "}
                  · {t.notCovered} {missing.join(", ")}
                </>
              )}{" "}
              ·{" "}
              <a
                className="link"
                href={
                  "https://docs.aws.amazon.com/aws-certification/latest/ai-professional-01/ai-professional-01-domain" +
                  number +
                  ".html"
                }
                target="_blank"
                rel="noreferrer"
              >
                {t.guide}
              </a>
            </small>
            <GuideLinks
              source={"path-" + task.id}
              matches={(b) => b.task === task.id}
            />
            <details className="skill-details">
              <summary>Practice by skill</summary>
              {task.skills.map((skill) => {
                const available = qs.filter((q) => q.skill === skill);
                const practiced = attempted.filter(
                  (q) => q.skill === skill,
                ).length;
                return (
                  <div key={skill} className="activity">
                    <strong>{skill}</strong>
                    <small className="grow">
                      {published.includes(skill)
                        ? available.length + " available"
                        : t.notCovered}
                      {" · "}
                      {practiced} attempted
                    </small>
                    {!!available.length && (
                      <button
                        className="link"
                        onClick={() =>
                          start(
                            available.map((q) => q.id),
                            "Skill " + skill,
                          )
                        }
                      >
                        Practice <ArrowRight size={14} />
                      </button>
                    )}
                  </div>
                );
              })}
            </details>
            <div className="filters">
              {task.notes.map((title) => (
                <button
                  key={title}
                  className="secondary"
                  id={"task-" + task.id + "-" + title.replaceAll(" ", "-")}
                  disabled={!lookup(state, title)}
                  onClick={() => openNote(title)}
                >
                  <BookOpen size={16} />
                  {title}
                </button>
              ))}
              <button
                disabled={!qs.length}
                className="primary"
                onClick={() =>
                  start(
                    qs.map((q) => q.id),
                    task.name,
                  )
                }
              >
                {qs.length ? "Quiz · " + qs.length : t.noExercises}{" "}
                <ArrowRight size={16} />
              </button>
            </div>
          </section>
        );
      })}
    </div>
  );
}
export function Stats() {
  const { state } = useCoach();
  const { attempted, accuracy, covered, notesRead, reviews, errors } =
    metrics(state);
  const totalSkills = tasks.flatMap((task) => task.skills).length;
  return (
    <div className="stack">
      <CoachStats />
      <div className="numbers">
        {[
          [t.practicedObjectives, covered.size + " / " + tasks.length],
          [t.notesRead, notesRead + " / " + state.notes.length],
          [t.firstAttempt, accuracy === null ? "—" : accuracy + "%"],
          [t.cardReviews, reviews],
        ].map(([name, value]) => (
          <div key={name} className="panel pad">
            <small>{name}</small>
            <h2>{value}</h2>
          </div>
        ))}
      </div>
      <section className="panel pad stack compact">
        <div className="section-title">
          <h2>Exam skills</h2>
          <a className="link" href="#guides">
            Study guides <ArrowRight size={16} />
          </a>
        </div>
        <div className="skill-counts">
          {[
            ["In the catalog", state.catalogSkills.length],
            [
              "Available to practice",
              new Set(state.questions.map((q) => q.skill)).size,
            ],
            ["Practiced by you", new Set(attempted.map((q) => q.skill)).size],
          ].map(([label, count]) => (
            <div key={label}>
              <small>{label}</small>
              <h3>
                {count} / {totalSkills}
              </h3>
              <progress
                aria-label={String(label)}
                value={count}
                max={totalSkills}
              />
            </div>
          ))}
        </div>
        <small>
          {t.questions(state.catalogSize)} in the catalog ·{" "}
          {state.questions.length} available ·{" "}
          {totalSkills - state.catalogSkills.length} skills without a question
        </small>
      </section>
      <section className="panel pad">
        <h2>{t.firstAnswers}</h2>
        <p className="quiet">
          {t.firstSummary(attempted.filter(isCorrect).length, attempted.length)}
        </p>
        {t.domains.map((name, i) => {
          const qs = attempted.filter((q) => Number(q.task[0]) === i + 1);
          return (
            <div className="activity" key={i}>
              <DomainIcon i={i} />
              <strong className="grow">{name}</strong>
              <span>
                {qs.length
                  ? qs.filter(isCorrect).length + " / " + qs.length
                  : t.unpracticed}
              </span>
            </div>
          );
        })}
      </section>
      <div className="filters">
        <a href="#history" className="secondary">
          {t.quizHistory} <ArrowRight size={16} />
        </a>
        <a href="#quiz" className="secondary">
          {t.mistakes(errors.length)} <ArrowRight size={16} />
        </a>
      </div>
    </div>
  );
}
