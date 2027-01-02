import { useState } from "react";
import { t } from "./messages";
import { GuideLinks } from "./GuideCard";
import { ExamReasoning } from "./Reasoning";
import { CoachHistory, GuidedPractice, FollowUp } from "./Coaching";
import { useEntryState } from "./navigation";
import {
  ArrowRight,
  ArrowLeft,
  Check,
  X,
  BookOpen,
  ExternalLink,
  ChevronRight,
  RotateCcw,
  Layers,
  History,
  Shuffle,
} from "lucide-react";
import {
  tasks,
  lookup,
  Session,
  Item,
  useCoach,
  metrics,
  isCorrect,
  useExposure,
  done,
  score,
  nextStep,
  rag,
} from "./model";

function DomainFilter({
  value,
  change,
}: {
  value: string;
  change: (s: string) => void;
}) {
  return (
    <select
      value={value}
      onChange={(e) => change(e.target.value)}
      aria-label={t.domain}
    >
      <option value="">{t.allDomains}</option>
      {t.domains.map((d, i) => (
        <option key={i} value={i + 1}>
          D{i + 1} · {d}
        </option>
      ))}
    </select>
  );
}
function mix(ids: string[]) {
  for (let i = ids.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [ids[i], ids[j]] = [ids[j], ids[i]];
  }
  return ids;
}
export function Quiz() {
  const { state, start, busy } = useCoach();
  const { errors } = metrics(state);
  const [d, setD] = useState(""),
    [taskId, setTaskId] = useState(""),
    [n, setN] = useState(5);
  const list = state.questions.filter(
    (q) => (!d || d === q.task[0]) && (!taskId || taskId === q.task),
  );
  const pilot = rag(state.questions);
  const filterLabel =
    tasks.find((task) => task.id === taskId)?.name ||
    t.domains[Number(d) - 1] ||
    "Mixed quiz";
  return (
    <div className="stack">
      <GuidedPractice />
      <section className="panel pad task">
        <h2>{t.configureQuiz}</h2>
        <p>{t.availableQuestions(list.length)}</p>
        <p>
          Every skill has at least two scenarios in the catalog. Check your
          answer to see Exam Reasoning and try a different case.
        </p>
        <div className="filters">
          <DomainFilter
            value={d}
            change={(v) => {
              setD(v);
              setTaskId("");
            }}
          />
          <select
            aria-label={t.objective}
            value={taskId}
            onChange={(e) => setTaskId(e.target.value)}
          >
            <option value="">{t.allObjectives}</option>
            {tasks
              .filter((x) => !d || x.id[0] === d)
              .map((x) => (
                <option key={x.id} value={x.id}>
                  {x.id} · {x.name}
                </option>
              ))}
          </select>
          <select
            aria-label={t.numberQuestions}
            value={Math.min(n, list.length)}
            onChange={(e) => setN(Number(e.target.value))}
          >
            {list.map((_, i) => (
              <option key={i} value={i + 1}>
                {t.questions(i + 1)}
              </option>
            ))}
          </select>
        </div>
        <button
          className="primary"
          disabled={busy || !list.length}
          onClick={() =>
            start(mix(list.map((q) => q.id)).slice(0, n), filterLabel)
          }
        >
          <Shuffle size={17} />
          {t.startQuiz}
        </button>
      </section>
      <div className="split">
        <button
          disabled={busy || !pilot.length}
          className="panel pad quick"
          onClick={() => start(pilot, "RAG and hybrid search")}
        >
          <BookOpen />
          <strong>RAG and hybrid search</strong>
          <small>
            {t.questions(pilot.length)} · {t.introPath}
          </small>
          <ArrowRight />
        </button>
        <button
          disabled={busy || !errors.length}
          className="panel pad quick"
          onClick={() =>
            start(
              errors.map((q) => q.id),
              "Review mistakes",
            )
          }
        >
          <RotateCcw />
          <strong>Review mistakes</strong>
          <small>
            {errors.length ? errors.length + " " + t.toReview : t.noMistakes}
          </small>
          <ArrowRight />
        </button>
      </div>
      <section className="panel pad">
        <div className="section-title">
          <h2>{t.recentSessions}</h2>
          <a href="#history" className="link">
            {t.pages.history} <History size={16} />
          </a>
        </div>
        <HistoryList list={state.history.slice(0, 4)} />
      </section>
    </div>
  );
}
function HistoryList({ list }: { list: Session[] }) {
  return list.length ? (
    <>
      {list.map((s) => (
        <a
          key={s.id}
          className="activity"
          href={"#quiz/" + s.id + "/" + nextStep(s)}
        >
          <span className="grow">
            <strong>{t.label(s.label)}</strong>
            <small>{t.dateTime(s.createdAt)}</small>
          </span>
          <span className="tag">
            {done(s)
              ? score(s) + " / " + s.items.length
              : t.resume + " · " + nextStep(s) + "/" + s.items.length}
          </span>
          <ChevronRight size={17} />
        </a>
      ))}
    </>
  ) : (
    <p className="empty">{t.emptyHistory}</p>
  );
}
export function HistoryPage() {
  const { state } = useCoach();
  return (
    <section className="panel pad">
      <div className="section-title">
        <h2>{t.sessions}</h2>
        <a href="#quiz" className="link">
          {t.newQuiz} <ArrowRight size={16} />
        </a>
      </div>
      <HistoryList list={state.history} />
      <CoachHistory />
    </section>
  );
}
function QuestionGuides({ q }: { q: Pick<Item, "id" | "version"> }) {
  return (
    <GuideLinks
      source={"review-" + q.id}
      matches={(b) => b.questionId === q.id && b.version === q.version}
    />
  );
}
function References({ q }: { q: Item }) {
  const { openNote, state } = useCoach();
  return (
    <>
      <div className="filters">
        {lookup(state, q.note) && (
          <button
            id={"ref-" + q.id}
            className="link"
            onClick={() => openNote(q.note, q.section)}
          >
            <BookOpen size={16} />
            {q.note}
          </button>
        )}
        <a className="link" href={q.source} target="_blank" rel="noreferrer">
          {t.awsSource} <ExternalLink size={14} />
        </a>
      </div>
      <QuestionGuides q={q} />
    </>
  );
}
function Result({ session: s }: { session: Session }) {
  const { state, start } = useCoach();
  const wrong = s.items.filter((i) => !isCorrect(i));
  const ids = wrong
    .filter((q) => state.questions.some((x) => x.id === q.id))
    .map((q) => q.id);
  return (
    <div className="stack">
      <section className="panel pad task">
        <p className="eyebrow">
          {t.finished} · {t.label(s.label)}
        </p>
        <h2>
          {score(s)} / {s.items.length} {t.correctCount}
        </h2>
        <div className="filters">
          {ids.length > 0 && (
            <button
              className="primary"
              onClick={() => start(ids, "Review mistakes")}
            >
              <RotateCcw size={16} />
              Review mistakes
            </button>
          )}
          <a href="#quiz" className="secondary">
            {t.otherQuizzes}
          </a>
          <a href="#history" className="secondary">
            {t.pages.history}
          </a>
        </div>
      </section>
      {s.items.map((q, i) => (
        <article key={q.id} className="panel pad stack compact">
          <a className="result" href={"#quiz/" + s.id + "/" + i}>
            {isCorrect(q) ? <Check className="ok" /> : <X className="wrong" />}
            <strong lang="en">{q.question}</strong>
            <ChevronRight size={17} />
          </a>
          <References q={q} />
        </article>
      ))}
    </div>
  );
}
export function Run({
  session: s,
  index: i,
}: {
  session: Session;
  index: number;
}) {
  const { post, busy, go, state, start } = useCoach();
  const [chosen, setChosen] = useEntryState<string[]>("chosen", []);
  const q = s.items[i];
  const path = "quiz/" + s.id + "/";
  if (!q || i > nextStep(s))
    return done(s) ? (
      <Result session={s} />
    ) : (
      <a href={"#" + path + nextStep(s)} className="primary">
        {t.resumeQuiz}
      </a>
    );
  const checked = q.selected ?? chosen;
  const related = state.questions.find(
    (item) => item.id === q.reasoning?.related && item.skill === q.skill,
  );
  const inSession = s.items.findIndex((item) => item.id === related?.id);
  function pick(id: string) {
    if (q.selected) return;
    if (q.count === 1) setChosen([id]);
    else if (chosen.includes(id)) setChosen(chosen.filter((k) => k !== id));
    else if (chosen.length < q.count) setChosen([...chosen, id]);
  }
  return (
    <div className="focus stack">
      <div className="section-title">
        <a href="#quiz" className="link">
          <ArrowLeft size={16} />
          {t.backQuizzes}
        </a>
        <span className="quiet">{t.label(s.label)}</span>
      </div>
      <section className="panel pad stack">
        <div className="section-title">
          <span className="tag">
            {t.objective} {q.task}
          </span>
          <strong>
            {t.question} {i + 1} {t.of} {s.items.length}
          </strong>
        </div>
        <progress value={i + (q.selected ? 1 : 0)} max={s.items.length} />
        <div>
          <h2 className="question" lang="en">
            {q.question}
          </h2>
          <p className="quiet">{t.selectAnswers(q.count)}</p>
        </div>
        <div className="answers">
          {q.options.map((o, j) => {
            const selected = checked.includes(o.id);
            const tone = q.correct
              ? q.correct.includes(o.id)
                ? "right"
                : selected
                  ? "incorrect"
                  : ""
              : selected
                ? "chosen"
                : "";
            return (
              <button
                aria-pressed={selected}
                className={"option " + tone}
                disabled={!!q.selected || busy}
                key={o.id}
                onClick={() => pick(o.id)}
              >
                <b>{String.fromCharCode(65 + j)}</b>
                <span lang="en" className="grow">
                  {o.text}
                </span>
                {tone === "incorrect" ? (
                  <X size={19} />
                ) : (
                  tone && <Check size={19} />
                )}
              </button>
            );
          })}
        </div>
        {!q.selected ? (
          <button
            className="primary self-end"
            disabled={busy || chosen.length !== q.count}
            onClick={() =>
              post("sessions/" + s.id + "/answer", {
                id: q.id,
                selected: chosen,
              })
            }
          >
            {t.submit} <ArrowRight size={17} />
          </button>
        ) : (
          <div className="feedback stack compact">
            <div className="section-title">
              <h3 role="status" className={isCorrect(q) ? "ok" : "wrong"}>
                {isCorrect(q) ? t.correct : t.incorrect}
              </h3>
              <button className="primary" onClick={() => go(path + (i + 1))}>
                {i + 1 === s.items.length ? t.viewResults : t.nextQuestion}{" "}
                <ArrowRight size={16} />
              </button>
            </div>
            {q.reasoning && (
              <ExamReasoning detail={q.reasoning}>
                {related && (
                  <button
                    className="link"
                    disabled={busy}
                    onClick={() =>
                      inSession >= 0 && inSession <= nextStep(s)
                        ? go(path + inSession)
                        : start(
                            [related.id],
                            "What changed? · Skill " + q.skill,
                          )
                    }
                  >
                    {s.items[inSession]?.selected
                      ? "Review the other scenario"
                      : "Try the other scenario"}{" "}
                    <ArrowRight size={15} />
                  </button>
                )}
              </ExamReasoning>
            )}
            <h3>Why each option fits or fails</h3>
            {q.options.map((o, j) => (
              <p key={o.id}>
                <b className={q.correct?.includes(o.id) ? "ok" : ""}>
                  {String.fromCharCode(65 + j)} ·{" "}
                </b>
                {q.explanations?.[o.id]}
              </p>
            ))}
            <References q={q} />
            <FollowUp origin={s.id} question={q} />
          </div>
        )}
      </section>
    </div>
  );
}

export function Cards({ preset }: { preset?: string }) {
  const { state, post, busy, openNote, go } = useCoach();
  const [d, setD] = useEntryState("cardDomain", "");
  const cards = state.questions.filter((q) => !d || q.task[0] === d);
  const due = cards
    .filter((q) => q.due)
    .sort((a, b) =>
      a.dueAt === b.dueAt
        ? 0
        : !a.dueAt
          ? 1
          : !b.dueAt
            ? -1
            : a.dueAt.localeCompare(b.dueAt),
    );
  const [ids, setIds] = useEntryState<string[]>(
    "cardIds",
    preset
      ? preset.split(",").filter((id) => cards.some((c) => c.id === id))
      : [],
  );
  const [index, setIndex] = useEntryState("cardIndex", 0),
    [shown, setShown] = useEntryState("cardShown", false);
  const card = cards.find((q) => q.id === ids[index]);
  function reset() {
    setIndex(0);
    setIds([]);
    setShown(false);
    go("flashcards");
  }
  useExposure(card?.id);
  if (ids.length && !card)
    return (
      <section className="panel pad task">
        <h2>{t.finished}</h2>
        <p>{t.reviewed(index)}</p>
        <button className="primary" onClick={reset}>
          {t.backCards}
        </button>
      </section>
    );
  if (card)
    return (
      <div className="focus stack">
        <div className="section-title">
          <button className="link" onClick={reset}>
            <ArrowLeft size={16} />
            {t.end}
          </button>
          <span>
            {t.card} {index + 1} {t.of} {ids.length}
          </span>
        </div>
        <section className="panel flash stack">
          <span className="tag">
            {t.objective} {card.task}
          </span>
          <h2>{card.card.front}</h2>
          {shown ? (
            <>
              <p>{card.card.back}</p>
              <QuestionGuides q={card} />
              {lookup(state, card.note) && (
                <button
                  className="link"
                  id={"card-" + card.id}
                  onClick={() => openNote(card.note, card.section)}
                >
                  <BookOpen size={16} />
                  {card.note}
                </button>
              )}
            </>
          ) : (
            <button className="primary" onClick={() => setShown(true)}>
              {t.reveal}
            </button>
          )}
        </section>
        {shown && (
          <div className="stack compact text-center">
            <h3>{t.recall}</h3>
            <div className="ratings">
              {t.ratings.map((label, i) => (
                <button
                  key={i}
                  className="secondary"
                  disabled={busy}
                  onClick={async () => {
                    if (await post("cards/" + card.id, { rating: i + 1 })) {
                      setShown(false);
                      setIndex(index + 1);
                    }
                  }}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    );
  return (
    <div className="stack">
      <section className="panel pad task">
        <div className="section-title">
          <h2>{t.scheduledReview}</h2>
          <DomainFilter value={d} change={setD} />
        </div>
        <p>
          {due.filter((q) => q.reviews).length} {t.dueCount} ·{" "}
          {due.filter((q) => !q.reviews).length} {t.newCount}
        </p>
        <button
          disabled={!due.length}
          className="primary"
          onClick={() => setIds(due.slice(0, 5).map((q) => q.id))}
        >
          <Layers size={17} />
          {due.length
            ? t.studyCards(Math.min(5, due.length))
            : t.reviewComplete}
        </button>
      </section>
      <section className="panel pad">
        <h2>{t.allCards}</h2>
        {cards.map((q) => (
          <button
            key={q.id}
            className="activity full"
            onClick={() => setIds([q.id])}
          >
            <span className="grow">
              <strong>{q.card.front}</strong>
              <small>
                {q.note} ·{" "}
                {q.reviews
                  ? q.due
                    ? t.due
                    : t.nextReview + " " + t.dateTime(q.dueAt!)
                  : t.newCard}
              </small>
            </span>
            <ChevronRight size={17} />
          </button>
        ))}
      </section>
    </div>
  );
}
