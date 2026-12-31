import { useEffect, useState } from "react";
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
  domains,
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
      "Carte in scadenza",
    );
  if (errors.length)
    quiz(
      errors.map((q) => q.id),
      "Ripassa gli errori",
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
  if (first && pilot.length) quiz(pilot, "RAG e ricerca ibrida");
  else
    quiz(
      (available.length ? sorted : state.questions)
        .slice(0, 5)
        .map((q) => q.id),
      available.length ? "Nuovi obiettivi" : "Ripasso misto",
    );
  if (!due.length)
    cards(
      state.questions.filter((q) => !q.reviews).map((q) => q.id),
      "Nuove flashcard",
    );
  while (left >= 5 && notes.length) reading();
  return { minutes, activities };
}
function PlanPanel() {
  const { state, openNote, go, start, busy } = useCoach();
  const key = "study-plan-" + dayKey();
  const [plan, set] = useState<Plan>(() => {
    try {
      const saved = localStorage.getItem(key);
      if (saved) return JSON.parse(saved);
    } catch {}
    const p = planToday(state, 20);
    return p;
  });
  function save(p: Plan) {
    localStorage.setItem(key, JSON.stringify(p));
    set(p);
  }
  useEffect(() => {
    localStorage.setItem(key, JSON.stringify(plan));
  }, [key, plan]);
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
    const label =
      a.type === "read"
        ? "Lettura"
        : a.type === "quiz"
          ? a.ids.length + " domande"
          : pending.length + (pending.length === 1 ? " carta" : " carte");
    function run() {
      if (a.type === "read") {
        openNote(a.title);
        return;
      }
      if (a.type === "cards") {
        go(
          "flashcard/" +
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
      start(a.ids, a.title);
    }
    return { a, completed, Icon, label, run };
  });
  const remaining = items
    .filter((i) => !i.a.skip && !i.completed)
    .reduce((sum, i) => sum + i.a.mins, 0);
  return (
    <section className="panel plan">
      <div className="section-title">
        <h2>Piano di oggi</h2>
        <div className="flex items-center gap-1">
          <button
            title="Ricalcola piano"
            aria-label="Ricalcola piano"
            className="icon"
            onClick={() => save(planToday(state, minutes))}
          >
            <RotateCcw size={15} />
          </button>
          <label className="minutes">
            <Timer size={16} />
            <select
              aria-label="Tempo per oggi"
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
      {items.map(({ a, Icon, label, run, completed }, i) => (
        <div className={"activity " + (a.skip ? "deferred" : "")} key={i}>
          <button
            onClick={() => {
              save(plan);
              run();
            }}
            disabled={busy || a.skip}
            className="row-action"
          >
            <span className={"tile " + (completed ? "good" : a.type)}>
              {completed ? <Check /> : <Icon />}
            </span>
            <span className="grow">
              <strong>{a.title}</strong>
              <small>
                {a.skip
                  ? "Rinviato"
                  : completed
                    ? "Completato"
                    : label + " · " + a.mins + " min"}
              </small>
            </span>
          </button>
          {!completed && (
            <button
              className="icon postpone"
              onClick={() => update(a)}
              title={a.skip ? "Ripristina" : "Rimanda per oggi"}
            >
              {a.skip ? <RotateCcw size={17} /> : <CalendarClock size={17} />}
            </button>
          )}
          {!a.skip && (
            <button
              className="icon"
              aria-label={"Apri " + a.title}
              onClick={() => {
                save(plan);
                run();
              }}
              disabled={busy}
            >
              <ChevronRight size={19} />
            </button>
          )}
        </div>
      ))}
      {!activities.length && (
        <p className="quiet">Nessuna attività disponibile.</p>
      )}
      {items.some((i) => i.a.skip) && (
        <p className="quiet pb-3">
          {remaining} min di attività ancora in programma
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
      ? "RAG e ricerca ibrida"
      : errors.length
        ? "Ripassa gli errori"
        : remaining.length
          ? "Nuovi obiettivi"
          : "Ripasso misto");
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
          {current ? "Quiz in corso" : "Quiz consigliato"}
        </div>
        <h2>{label}</h2>
        <p>
          <ListChecks size={17} />
          {length} {length === 1 ? "domanda" : "domande"}
          <span /> <Clock3 size={16} />
          {length * 2} min
        </p>
        <button onClick={launch} disabled={busy || !length}>
          {current ? "Riprendi quiz" : "Inizia quiz"} <ArrowRight size={18} />
        </button>
      </section>
      <div className="dashboard">
        <PlanPanel key={dayKey()} />
        <section className="panel summary">
          <div className="section-title">
            <h2>I tuoi progressi</h2>
            <a className="icon" title="Apri statistiche" href="#statistiche">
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
                <small>Copertura</small>
              </div>
            </div>
            <div className="legend">
              {[
                ["Obiettivi", covered.size, tasks.length],
                ["Note lette", notesRead, state.notes.length],
                ["Domande", attempted.length, state.questions.length],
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
          <a href="#flashcard" className="foot-link">
            <Layers size={17} />
            {reviews
              ? reviews + " ripassi completati"
              : state.questions.length + " flashcard disponibili"}
            <ChevronRight size={17} />
          </a>
        </section>
      </div>
      <section className="domain-block">
        <div className="section-title">
          <h2>Domini d’esame</h2>
          <a href="#percorso" className="link">
            Vedi percorso <ArrowRight size={16} />
          </a>
        </div>
        <div className="domain-grid">
          {domains.map((name, i) => (
            <a key={i} href={"#percorso/" + (i + 1)} className="panel domain">
              <div className="flex items-center justify-between">
                <DomainIcon i={i} />
                <small>{weights[i]}%</small>
              </div>
              <strong>{name}</strong>
              <small>Dominio {i + 1}</small>
            </a>
          ))}
        </div>
      </section>
    </div>
  );
}

export function Path({ initial }: { initial?: string }) {
  const { state, start, openNote } = useCoach();
  const [number, setNumber] = useState(Number(initial) || 1);
  const { covered } = metrics(state);
  const list = tasks.filter((t) => t.id.startsWith(number + "."));
  return (
    <div className="stack">
      <div className="filters">
        {domains.map((d, i) => (
          <button
            key={i}
            className={i + 1 === number ? "primary" : "secondary"}
            onClick={() => setNumber(i + 1)}
          >
            D{i + 1} · {weights[i]}%
          </button>
        ))}
      </div>
      <div className="section-title">
        <h2>{domains[number - 1]}</h2>
        <span className="quiet">
          {list.filter((t) => covered.has(t.id)).length} di {list.length}{" "}
          obiettivi esercitati
        </span>
      </div>
      {list.map((t) => {
        const qs = state.questions.filter((q) => q.task === t.id);
        const missing = t.skills.filter(
          (skill) => !qs.some((q) => q.skill === skill),
        );
        return (
          <section className="panel pad task" key={t.id}>
            <div className="section-title">
              <h3>
                {t.id} · {t.name}
              </h3>
              {covered.has(t.id) && <Check className="ok" />}
            </div>
            <p>{t.scenario}</p>
            <small>
              Competenze con quiz ·{" "}
              {[...new Set(qs.map((q) => q.skill))].join(", ") || "Nessuna"}
              {missing.length > 0 && (
                <> · Da coprire {missing.join(", ")}</>
              )} ·{" "}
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
                Guida AWS
              </a>
            </small>
            <div className="filters">
              {t.notes.map((title) => (
                <button
                  key={title}
                  className="secondary"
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
                    t.name,
                  )
                }
              >
                {qs.length ? "Quiz · " + qs.length : "Senza esercizi"}{" "}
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
  return (
    <div className="stack">
      <div className="numbers">
        {[
          ["Obiettivi esercitati", covered.size + " / " + tasks.length],
          ["Note lette", notesRead + " / " + state.notes.length],
          ["Primo tentativo", accuracy === null ? "—" : accuracy + "%"],
          ["Ripassi carte", reviews],
        ].map(([name, value]) => (
          <div key={name} className="panel pad">
            <small>{name}</small>
            <h2>{value}</h2>
          </div>
        ))}
      </div>
      <section className="panel pad">
        <h2>Risposte al primo tentativo</h2>
        <p className="quiet">
          {attempted.filter(isCorrect).length} risposte corrette su{" "}
          {attempted.length} domande distinte. I ripassi non modificano questo
          dato.
        </p>
        {domains.map((name, i) => {
          const qs = attempted.filter((q) => Number(q.task[0]) === i + 1);
          return (
            <div className="activity" key={i}>
              <DomainIcon i={i} />
              <strong className="grow">{name}</strong>
              <span>
                {qs.length
                  ? qs.filter(isCorrect).length + " / " + qs.length
                  : "Da esercitare"}
              </span>
            </div>
          );
        })}
      </section>
      <div className="filters">
        <a href="#storico" className="secondary">
          Cronologia quiz <ArrowRight size={16} />
        </a>
        <a href="#quiz" className="secondary">
          {errors.length} errori da ripassare <ArrowRight size={16} />
        </a>
      </div>
    </div>
  );
}
