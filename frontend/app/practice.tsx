import { useState } from "react";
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
  domains,
  tasks,
  lookup,
  Session,
  Item,
  useCoach,
  metrics,
  isCorrect,
  done,
  score,
  nextStep,
  formatDate,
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
      aria-label="Dominio"
    >
      <option value="">Tutti i domini</option>
      {domains.map((d, i) => (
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
    [t, setT] = useState(""),
    [n, setN] = useState(5);
  const list = state.questions.filter(
    (q) => (!d || d === q.task[0]) && (!t || t === q.task),
  );
  const pilot = rag(state.questions);
  const filterLabel =
    tasks.find((task) => task.id === t)?.name ||
    domains[Number(d) - 1] ||
    "Quiz misto";
  return (
    <div className="stack">
      <section className="panel pad task">
        <h2>Configura il quiz</h2>
        <p>
          {list.length} domande disponibili. Leggi le spiegazioni dopo ogni
          risposta.
        </p>
        <div className="filters">
          <DomainFilter
            value={d}
            change={(v) => {
              setD(v);
              setT("");
            }}
          />
          <select
            aria-label="Obiettivo"
            value={t}
            onChange={(e) => setT(e.target.value)}
          >
            <option value="">Tutti gli obiettivi</option>
            {tasks
              .filter((x) => !d || x.id[0] === d)
              .map((x) => (
                <option key={x.id} value={x.id}>
                  {x.id} · {x.name}
                </option>
              ))}
          </select>
          <select
            aria-label="Numero di domande"
            value={Math.min(n, list.length)}
            onChange={(e) => setN(Number(e.target.value))}
          >
            {list.map((_, i) => (
              <option key={i} value={i + 1}>
                {i + 1} {i ? "domande" : "domanda"}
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
          Inizia quiz
        </button>
      </section>
      <div className="split">
        <button
          disabled={busy || !pilot.length}
          className="panel pad quick"
          onClick={() => start(pilot, "RAG e ricerca ibrida")}
        >
          <BookOpen />
          <strong>RAG e ricerca ibrida</strong>
          <small>{pilot.length} domande · Percorso iniziale</small>
          <ArrowRight />
        </button>
        <button
          disabled={busy || !errors.length}
          className="panel pad quick"
          onClick={() =>
            start(
              errors.map((q) => q.id),
              "Ripassa gli errori",
            )
          }
        >
          <RotateCcw />
          <strong>Ripassa gli errori</strong>
          <small>
            {errors.length
              ? errors.length + " da rivedere"
              : "Nessun errore da rivedere"}
          </small>
          <ArrowRight />
        </button>
      </div>
      <section className="panel pad">
        <div className="section-title">
          <h2>Sessioni recenti</h2>
          <a href="#storico" className="link">
            Cronologia <History size={16} />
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
            <strong>{s.label}</strong>
            <small>{formatDate(s.createdAt)}</small>
          </span>
          <span className="tag">
            {done(s)
              ? score(s) + " / " + s.items.length
              : "Riprendi · " + nextStep(s) + "/" + s.items.length}
          </span>
          <ChevronRight size={17} />
        </a>
      ))}
    </>
  ) : (
    <p className="empty">Le sessioni che inizierai verranno salvate qui.</p>
  );
}
export function HistoryPage() {
  const { state } = useCoach();
  return (
    <section className="panel pad">
      <div className="section-title">
        <h2>Sessioni di quiz</h2>
        <a href="#quiz" className="link">
          Nuovo quiz <ArrowRight size={16} />
        </a>
      </div>
      <HistoryList list={state.history} />
    </section>
  );
}
function References({ q }: { q: Item }) {
  const { openNote, state } = useCoach();
  return (
    <div className="filters">
      {lookup(state, q.note) && (
        <button className="link" onClick={() => openNote(q.note, q.section)}>
          <BookOpen size={16} />
          {q.note}
        </button>
      )}
      <a className="link" href={q.source} target="_blank" rel="noreferrer">
        Fonte AWS <ExternalLink size={14} />
      </a>
    </div>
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
        <p className="eyebrow">Sessione completata · {s.label}</p>
        <h2>
          {score(s)} / {s.items.length} risposte corrette
        </h2>
        <div className="filters">
          {ids.length > 0 && (
            <button
              className="primary"
              onClick={() => start(ids, "Ripassa gli errori")}
            >
              <RotateCcw size={16} />
              Ripassa gli errori
            </button>
          )}
          <a href="#quiz" className="secondary">
            Altri quiz
          </a>
          <a href="#storico" className="secondary">
            Cronologia
          </a>
        </div>
      </section>
      {s.items.map((q, i) => (
        <article key={q.id} className="panel pad stack compact">
          <a className="result" href={"#quiz/" + s.id + "/" + i}>
            {isCorrect(q) ? <Check className="ok" /> : <X className="wrong" />}
            <strong>{q.question}</strong>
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
  const { post, busy, go } = useCoach();
  const [chosen, setChosen] = useState<string[]>([]);
  const q = s.items[i];
  const path = "quiz/" + s.id + "/";
  if (!q || i > nextStep(s))
    return done(s) ? (
      <Result session={s} />
    ) : (
      <a href={"#" + path + nextStep(s)} className="primary">
        Riprendi quiz
      </a>
    );
  const checked = q.selected ?? chosen;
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
          Torna ai quiz
        </a>
        <span className="quiet">{s.label}</span>
      </div>
      <section className="panel pad stack">
        <div className="section-title">
          <span className="tag">Obiettivo {q.task}</span>
          <strong>
            Domanda {i + 1} di {s.items.length}
          </strong>
        </div>
        <progress value={i + (q.selected ? 1 : 0)} max={s.items.length} />
        <div>
          <h2 className="question" lang="en">
            {q.question}
          </h2>
          <p className="quiet">
            {q.count > 1
              ? "Seleziona " + q.count + " risposte"
              : "Scegli una risposta"}
          </p>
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
            Conferma risposta <ArrowRight size={17} />
          </button>
        ) : (
          <div className="feedback stack compact">
            <div className="section-title">
              <h3 role="status" className={isCorrect(q) ? "ok" : "wrong"}>
                {isCorrect(q) ? "Risposta corretta" : "Risposta errata"}
              </h3>
              <button className="primary" onClick={() => go(path + (i + 1))}>
                {i + 1 === s.items.length
                  ? "Vedi risultati"
                  : "Prossima domanda"}{" "}
                <ArrowRight size={16} />
              </button>
            </div>
            {q.options.map((o, j) => (
              <p key={o.id}>
                <b>{String.fromCharCode(65 + j)} · </b>
                {q.explanations?.[o.id]}
              </p>
            ))}
            <References q={q} />
          </div>
        )}
      </section>
    </div>
  );
}

export function Cards({ preset }: { preset?: string }) {
  const { state, post, busy, openNote, go } = useCoach();
  const [d, setD] = useState("");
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
  const [ids, setIds] = useState<string[]>(() =>
    preset
      ? preset.split(",").filter((id) => cards.some((c) => c.id === id))
      : [],
  );
  const [index, setIndex] = useState(0),
    [shown, setShown] = useState(false);
  const card = cards.find((q) => q.id === ids[index]);
  function reset() {
    setIndex(0);
    setIds([]);
    setShown(false);
    go("flashcard");
  }
  if (ids.length && !card)
    return (
      <section className="panel pad task">
        <h2>Sessione completata</h2>
        <p>
          Hai ripassato {index} carte. Le nuove scadenze sono state salvate.
        </p>
        <button className="primary" onClick={reset}>
          Torna alle flashcard
        </button>
      </section>
    );
  if (card)
    return (
      <div className="focus stack">
        <div className="section-title">
          <button className="link" onClick={reset}>
            <ArrowLeft size={16} />
            Termina
          </button>
          <span>
            Carta {index + 1} di {ids.length}
          </span>
        </div>
        <section className="panel flash stack">
          <span className="tag">Obiettivo {card.task}</span>
          <h2>{card.card.front}</h2>
          {shown ? (
            <>
              <p>{card.card.back}</p>
              {lookup(state, card.note) && (
                <button
                  className="link"
                  onClick={() => openNote(card.note, card.section)}
                >
                  <BookOpen size={16} />
                  {card.note}
                </button>
              )}
            </>
          ) : (
            <button className="primary" onClick={() => setShown(true)}>
              Mostra risposta
            </button>
          )}
        </section>
        {shown && (
          <div className="stack compact text-center">
            <h3>Quanto è stato facile ricordarlo?</h3>
            <div className="ratings">
              {["Da rifare", "Difficile", "Buono", "Facile"].map((label, i) => (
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
          <h2>Ripasso programmato</h2>
          <DomainFilter value={d} change={setD} />
        </div>
        <p>
          {due.filter((q) => q.reviews).length} da ripassare ·{" "}
          {due.filter((q) => !q.reviews).length} nuove. La prossima scadenza
          dipende dalla tua valutazione.
        </p>
        <button
          disabled={!due.length}
          className="primary"
          onClick={() => setIds(due.slice(0, 5).map((q) => q.id))}
        >
          <Layers size={17} />
          {due.length
            ? "Studia " + Math.min(5, due.length) + " carte"
            : "Ripasso completato"}
        </button>
      </section>
      <section className="panel pad">
        <h2>Tutte le carte</h2>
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
                    ? "Da ripassare"
                    : "Prossimo ripasso " + formatDate(q.dueAt!)
                  : "Nuova"}
              </small>
            </span>
            <ChevronRight size={17} />
          </button>
        ))}
      </section>
    </div>
  );
}
