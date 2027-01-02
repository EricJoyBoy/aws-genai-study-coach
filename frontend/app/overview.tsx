import { useEffect, useState } from "react";
import { t } from "./messages";
import { comparisons, comparisonTitle } from "./comparisons";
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
  Layers,
  RotateCcw,
} from "lucide-react";
import {
  weights,
  tasks,
  lookup,
  metrics,
  useCoach,
  nextStep,
  done,
  isCorrect,
  score,
  type Session,
  type State,
} from "./model";
import {
  activities,
  dayKey,
  dayStatus,
  recommend,
  relatedLabel,
  spent,
  type Activity,
  type Day,
} from "./studyPlan";
import {
  ActivityLabel,
  DailyStatus,
  DomainIcon,
  Domains,
  Hero,
  Summary,
  TimePicker,
} from "./Dashboard";

function round(session?: Session) {
  if (!session) return;
  return {
    ids: session.items.map((q) => q.id),
    answered: nextStep(session),
    correct: score(session),
  };
}
function adapt(state: State) {
  const stats = metrics(state);
  const current = state.history.find((s) => !done(s));
  const recent = state.history.find(done);
  const due = state.questions
    .filter((q) => q.reviews && q.due)
    .sort((a, b) => a.dueAt!.localeCompare(b.dueAt!))
    .map((q) => q.id);
  const rated = new Set(
    state.questions.filter((q) => q.reviews).map((q) => q.id),
  );
  const rec = recommend({
    items: state.questions,
    history: stats.attempted,
    grades: new Map(
      stats.attempted.map((q) => [
        q.id,
        { first: isCorrect(q), latest: isCorrect(stats.latest.get(q.id)!) },
      ]),
    ),
    current: round(current),
    last: round(recent),
    due,
    rated,
  });
  return { rec, current, due, rated, stats };
}
type Preferences = { minutes: number; skip: string[]; baseline: Day };
function PlanPanel({
  home,
  launch,
}: {
  home: ReturnType<typeof adapt>;
  launch: () => void;
}) {
  const { state, openNote, go, start, busy } = useCoach();
  const { rec, due, stats } = home;
  const today = dayKey();
  const key = "study-plan-" + today;
  const totals: Day = {
    comparisons: state.history.filter(
      (s) =>
        s.label === relatedLabel &&
        s.items.length === 1 &&
        s.items[0].answeredAt &&
        dayKey(new Date(s.items[0].answeredAt)) === today,
    ).length,
    questions: state.history.reduce(
      (sum, s) =>
        sum +
        s.items.filter(
          (q) =>
            q.selected &&
            dayKey(new Date(q.answeredAt || s.createdAt)) === today,
        ).length,
      0,
    ),
    cards: stats.reviews,
    readings: stats.notesRead,
  };
  const [prefs, save] = useState<Preferences>(() => {
    const old = readLocal<Partial<Preferences>>(key, {});
    const minutes = old.minutes ?? readLocal<number>("study-minutes", 20);
    return {
      minutes: [10, 15, 20, 30, 45].includes(minutes) ? minutes : 20,
      skip: Array.isArray(old.skip) ? old.skip : [],
      baseline: old.baseline ?? { ...totals, questions: 0, comparisons: 0 },
    };
  });
  const { minutes, skip, baseline } = prefs;
  useEffect(() => {
    storeLocal(key, prefs);
    storeLocal("study-minutes", minutes);
  }, [key, prefs, minutes]);
  const day = {
    comparisons: Math.max(
      0,
      (totals.comparisons ?? 0) - (baseline.comparisons ?? 0),
    ),
    questions: Math.max(0, totals.questions - baseline.questions),
    cards: Math.max(0, totals.cards - baseline.cards),
    readings: Math.max(0, totals.readings - baseline.readings),
  };
  const checks = (state.coach?.checks ?? []).filter((c) => c.due);
  const reserved = checks.filter((c) => !c.deferred && c.available).length * 2;
  const notes = state.notes
    .filter((n) => !n.read && lookup(state, n.title))
    .sort((a, b) => Number(!!b.lesson) - Number(!!a.lesson))
    .map((n) => n.title);
  const rows = activities(rec, minutes - reserved, due, day, notes);
  function run(row: Activity) {
    if (row.kind === "resume") return launch();
    if (row.kind === "read") return openNote(row.title);
    if (row.kind === "cards")
      return go("flashcards/" + row.ids.map(encodeURIComponent).join(","));
    start(row.ids, row.title);
  }
  return (
    <section className="panel plan">
      <div className="section-title">
        <h2>{t.plan}</h2>
        <div className="flex items-center gap-1">
          <button
            title={t.recalculate}
            aria-label={t.recalculate}
            className="icon"
            onClick={() => save({ minutes, skip: [], baseline: totals })}
          >
            <RotateCcw size={15} />
          </button>
          <TimePicker
            extended
            minutes={minutes}
            change={(value) => save({ ...prefs, minutes: value })}
          />
        </div>
      </div>
      <DailyStatus label={dayStatus(day, minutes)} />
      {checks.map((c) => (
        <CheckRow key={c.id} check={c} />
      ))}
      {rows.map((row) => {
        const id = row.kind + ":" + row.title;
        const postponed = skip.includes(id);
        return (
          <div key={id} className={"activity" + (postponed ? " deferred" : "")}>
            <button
              className="row-action"
              disabled={busy || postponed}
              onClick={() => run(row)}
            >
              <ActivityLabel row={row} postponed={postponed} />
            </button>
            <button
              className="icon postpone"
              onClick={() =>
                save({
                  ...prefs,
                  skip: postponed
                    ? skip.filter((s) => s !== id)
                    : [...skip, id],
                })
              }
              title={postponed ? t.restore : t.postpone}
              aria-label={postponed ? t.restore : t.postpone}
            >
              {postponed ? (
                <RotateCcw size={17} />
              ) : (
                <CalendarClock size={17} />
              )}
            </button>
            {!postponed && (
              <button
                className="icon"
                aria-label={t.open + " " + row.title}
                onClick={() => run(row)}
                disabled={busy}
              >
                <ChevronRight size={19} />
              </button>
            )}
          </div>
        );
      })}
      {!rows.length && !checks.length && (
        <p className="quiet pb-3">
          {spent(day) >= minutes
            ? "You’ve met today’s goal. Increase your time or recalculate to keep studying."
            : t.noActivities}
        </p>
      )}
      {skip.length > 0 && (
        <p className="quiet pb-3">
          {reserved +
            rows
              .filter((r) => !skip.includes(r.kind + ":" + r.title))
              .reduce((sum, r) => sum + r.minutes, 0)}{" "}
          {t.remaining}
        </p>
      )}
    </section>
  );
}

export function Home() {
  const { state, start, go, busy } = useCoach();
  const home = adapt(state);
  const { rec, current, rated, stats } = home;
  const comparison = comparisons.find((item) =>
    item.practice.some(([id]) => rec.misses.includes(id)),
  );
  function launch() {
    if (current) go("quiz/" + current.id + "/" + nextStep(current));
    else start(rec.hero.ids, rec.hero.label);
  }
  return (
    <div className="stack">
      {rec.remaining > 0 ? (
        <Hero rec={rec} disabled={busy} launch={launch} />
      ) : (
        <section className="hero">
          <h2>Explore the library</h2>
          <button onClick={() => go("library")}>
            Browse lessons <ArrowRight size={18} />
          </button>
        </section>
      )}
      <div className="dashboard">
        <PlanPanel home={home} launch={launch} key={dayKey()} />
        <Summary
          rec={rec}
          total={tasks.length}
          more={
            <a
              className="icon"
              title={t.openStats}
              aria-label={t.openStats}
              href="#statistics"
            >
              <ArrowUpRight size={20} />
            </a>
          }
          counts={
            <>
              <span>{stats.notesRead} notes read</span>
              <span>{rec.stats.tried} questions tried</span>
              <span>{rated.size} cards rated</span>
            </>
          }
          footer={
            comparison ? (
              <a className="foot-link" href={"#comparisons/" + comparison.slug}>
                <BookOpen size={17} />
                {comparisonTitle(comparison)}
                <ChevronRight size={17} />
              </a>
            ) : (
              <a href="#flashcards" className="foot-link">
                <Layers size={17} />
                {stats.reviews
                  ? t.reviews(stats.reviews)
                  : t.availableCards(state.questions.length)}
                <ChevronRight size={17} />
              </a>
            )
          }
        />
      </div>
      <Domains rec={rec} weights={weights} path="#path" domainPath="#path/" />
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
