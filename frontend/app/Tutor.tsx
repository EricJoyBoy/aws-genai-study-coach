import { useEffect, useState } from "react";
import {
  ArrowLeft,
  ArrowUpRight,
  BookOpen,
  Check,
  Cloud,
  FileSearch,
  X,
} from "lucide-react";
import { api, DocumentData, Heading, Reference, useCoach } from "./model";
import { t } from "./messages";

type Settings = {
  enabled: boolean;
  region: string;
  model: string;
  inputRate: number;
  outputRate: number;
  limit: number;
  budget: number;
  reserved: number;
};
const fields = [
  ["region", "Region"],
  ["model", "Model ID"],
  ["inputRate", "Input USD / million tokens"],
  ["outputRate", "Output USD / million tokens"],
  ["limit", "Maximum USD per request"],
  ["budget", "Session budget in USD"],
] as const;

export function TutorSettings() {
  const { notify } = useCoach();
  const [values, set] = useState<Settings>();
  const [error, fail] = useState("");
  useEffect(() => {
    api<Settings>("tutor/settings")
      .then(set)
      .catch((e) => fail(e.message));
  }, []);
  const [pending, wait] = useState(false);
  return (
    <section className="panel pad task training">
      <h2>Source tutor</h2>
      <p>
        Local search works offline. Bedrock is optional and turns off when the
        server restarts.
      </p>
      {error && <p role="alert">{error}</p>}
      {values && (
        <details>
          <summary>Bedrock settings · {values.enabled ? "On" : "Off"}</summary>
          <form
            className="stack compact"
            onSubmit={async (e) => {
              e.preventDefault();
              const f = new FormData(e.currentTarget);
              const data = Object.fromEntries(
                fields.map(([k]) => [
                  k,
                  k === "model" || k === "region"
                    ? String(f.get(k)).trim()
                    : Number(f.get(k)),
                ]),
              );
              wait(true);
              fail("");
              try {
                set(
                  await api<Settings>("tutor/settings", {
                    ...data,
                    enabled: f.has("enabled"),
                  }),
                );
                notify("Tutor settings saved for this server session.");
              } catch (e) {
                fail((e as Error).message);
              } finally {
                wait(false);
              }
            }}
          >
            <p>
              Use your AWS profile on the server. Enter the rates for your model
              and region. Estimates reserve the full response allowance, even on
              timeout. They are not a billing guarantee.
            </p>
            <div className="lesson-list">
              {fields.map(([k, label]) => (
                <label key={k}>
                  {label}
                  <input
                    name={k}
                    type={k === "region" || k === "model" ? "text" : "number"}
                    min="0"
                    step="any"
                    defaultValue={values[k] || ""}
                  />
                </label>
              ))}
            </div>
            <label>
              <input
                type="checkbox"
                name="enabled"
                defaultChecked={values.enabled}
              />{" "}
              Enable paid Bedrock requests after preview
            </label>
            <small>Reserved this session · ${values.reserved.toFixed(6)}</small>
            <button className="primary self-start" disabled={pending}>
              Save tutor settings
            </button>
          </form>
        </details>
      )}
    </section>
  );
}

type Passage = {
  id: string;
  source: string;
  section: string;
  title: string;
  heading: string;
  line: number;
  text: string;
  version: string;
  references: Reference[];
};
type Answer = {
  claims: { citation: string; text: string; quote: string }[];
  answer: string | null;
};
type Preview = {
  question: string;
  passages: Passage[];
  estimate: number;
  region: string;
  model: string;
  previewId: string | null;
  blocked: string | null;
  answer: string | null;
  response?: Answer;
};

function Citation({ p }: { p: Passage }) {
  const { read, go, notify, state } = useCoach();
  async function open() {
    if (p.source.startsWith("guide:")) {
      if (
        !state.guides.some(
          (g) =>
            "guide:" + g.id === p.source &&
            g.summary.trim().startsWith(p.text) &&
            g.status === "reviewed",
        )
      ) {
        notify("Source changed. Prepare a new preview.");
        return;
      }
      go("guides/" + p.source.slice(6));
      return;
    }
    try {
      const doc = await api<DocumentData>("notes/" + p.source);
      const lines = doc.body.split("\n");
      if (
        doc.version !== p.version ||
        !lines
          .slice(p.line - 1, p.line + 4)
          .join("\n")
          .trim()
          .startsWith(p.text)
      ) {
        notify("Source changed. Prepare a new preview.");
        return;
      }
      read({ id: p.source, section: p.section, line: p.line });
    } catch (e) {
      notify((e as Error).message);
    }
  }
  return (
    <button className="link" onClick={open}>
      <BookOpen size={15} />[{p.id}] {p.title} · {p.heading}
      {!p.source.startsWith("guide:") ? " · L" + p.line : ""}
    </button>
  );
}

function Evidence({ turn }: { turn: Preview }) {
  return (
    <div className="stack compact">
      <h3>{turn.question}</h3>
      {turn.response?.claims.map((claim, i) => {
        const p = turn.passages.find((p) => p.id === claim.citation);
        return (
          p && (
            <div className="think" key={i}>
              <p>{claim.text}</p>
              <q>{claim.quote}</q>
              <Citation p={p} />
            </div>
          )
        );
      })}
      {(turn.response?.answer || turn.answer) && (
        <p role="status">{turn.response?.answer || turn.answer}</p>
      )}
      {turn.passages.map((p) => (
        <div className="source-excerpt" key={p.id}>
          <Citation p={p} />
          <blockquote>{p.text}</blockquote>
          {p.references.map((r, i) => (
            <div className="stack compact" key={i}>
              <strong
                className={
                  r.status === "conflict" || r.status === "stale"
                    ? "wrong"
                    : "quiet"
                }
              >
                {t.statuses[r.status]}
              </strong>
              {r.claim && <p>{r.claim}</p>}
              <div className="filters">
                {r.sources.map((s) => (
                  <a
                    className="link"
                    key={s.url}
                    href={s.url}
                    target="_blank"
                    rel="noreferrer"
                  >
                    {s.title}
                    <ArrowUpRight size={14} />
                  </a>
                ))}
              </div>
            </div>
          ))}
        </div>
      ))}
      {turn.blocked && turn.passages.length > 0 && (
        <p className="quiet">{turn.blocked}</p>
      )}
    </div>
  );
}

export function Tutor({ initial, from }: { initial?: string; from?: string }) {
  const { state } = useCoach();
  const [chosen, setChosen] = useState<string[]>(initial ? [initial] : []);
  const [question, setQuestion] = useState("");
  const [section, setSection] = useState("");
  const [heads, loadHeads] = useState<Heading[]>([]);
  const [turns, addTurns] = useState<Preview[]>([]);
  const [preview, setPreview] = useState<Preview>();
  const [pending, wait] = useState(false);
  const [error, fail] = useState("");
  const notes = state.notes.map((n) => [n.id, n.title]);
  const guides = state.guides
    .filter((g) => g.status === "reviewed" && g.kind !== "practice")
    .map((g) => ["guide:" + g.id, g.title]);
  const single =
    chosen.length === 1 && !chosen[0].startsWith("guide:") ? chosen[0] : null;
  useEffect(() => {
    loadHeads([]);
    if (!single) return;
    const ctrl = new AbortController();
    api<DocumentData>("notes/" + single, undefined, ctrl.signal)
      .then((d) => loadHeads(d.headings))
      .catch((e) => {
        if (!ctrl.signal.aborted) fail(e.message);
      });
    return () => ctrl.abort();
  }, [single]);
  function choose(ids: string[]) {
    setChosen(ids);
    setPreview(undefined);
    setSection("");
    fail("");
  }
  async function prepare() {
    wait(true);
    fail("");
    setPreview(undefined);
    try {
      const p = await api<Preview>("tutor/preview", {
        question: question.trim(),
        sources: chosen,
        section: section || null,
      });
      if (!p.previewId) {
        addTurns((t) => [p, ...t]);
        setQuestion("");
      } else setPreview(p);
    } catch (e) {
      fail((e as Error).message);
    } finally {
      wait(false);
    }
  }
  async function ask(p: Preview) {
    wait(true);
    fail("");
    try {
      const response = await api<Answer>("tutor/ask", {
        previewId: p.previewId,
      });
      addTurns((t) => [{ ...p, response }, ...t]);
      setQuestion("");
      setPreview(undefined);
    } catch (e) {
      fail((e as Error).message);
      setPreview({ ...p, previewId: null });
    } finally {
      wait(false);
    }
  }
  return (
    <div className="focus stack training">
      <div className="section-title">
        <button
          className="link"
          onClick={() => (from ? history.back() : (location.hash = "library"))}
        >
          <ArrowLeft size={16} />
          Back to{" "}
          {from?.startsWith("quiz/")
            ? "quiz"
            : from?.startsWith("coach/")
              ? "guided practice"
              : "library"}
        </button>
        {!state.demo && (
          <a className="link" href="#settings">
            Tutor settings
          </a>
        )}
      </div>
      <section className="panel pad stack compact">
        <h2>Ask about these sources</h2>
        <p className="quiet">
          {notes.length
            ? "Search local notes and guide summaries."
            : "No notes connected. Search local guide summaries."}{" "}
          Only the current question and previewed excerpts can be sent to
          Bedrock.
        </p>
        <fieldset disabled={pending} className="stack compact">
          <label>
            Sources
            <select
              value=""
              disabled={chosen.length >= 12}
              onChange={(e) =>
                e.target.value && choose([...chosen, e.target.value])
              }
            >
              <option value="">
                {chosen.length ? "Add another source" : "All local sources"}
              </option>
              {[notes, guides].map((group, i) => (
                <optgroup key={i} label={i ? "Guides" : "Notes"}>
                  {group
                    .filter(([id]) => !chosen.includes(id))
                    .map(([id, title]) => (
                      <option key={id} value={id}>
                        {title}
                      </option>
                    ))}
                </optgroup>
              ))}
            </select>
          </label>
          {!!chosen.length && (
            <div className="filters">
              {chosen.map((id) => (
                <button
                  type="button"
                  className="secondary"
                  key={id}
                  onClick={() => choose(chosen.filter((k) => k !== id))}
                >
                  {[...notes, ...guides].find((r) => r[0] === id)?.[1] ||
                    "Unavailable source"}{" "}
                  <X size={14} />
                </button>
              ))}
            </div>
          )}
          {heads.length > 0 && (
            <label>
              Note section
              <select
                value={section}
                onChange={(e) => {
                  setSection(e.target.value);
                  setPreview(undefined);
                }}
              >
                <option value="">All sections</option>
                {heads.map((h) => (
                  <option key={h.id} value={h.id}>
                    {h.title}
                  </option>
                ))}
              </select>
            </label>
          )}
          <label>
            Your question
            <textarea
              rows={3}
              maxLength={500}
              placeholder="When should I use hybrid search?"
              value={question}
              onChange={(e) => {
                setQuestion(e.target.value);
                setPreview(undefined);
              }}
            />
          </label>
          <div className="section-title">
            <button
              className="primary"
              disabled={!question.trim()}
              onClick={prepare}
            >
              <FileSearch size={16} />
              Preview sources
            </button>
            <small>Local search · No charge</small>
          </div>
        </fieldset>
        {error && (
          <p className="wrong" role="alert">
            {error}
          </p>
        )}
        {pending && <p role="status">Working…</p>}
      </section>
      {preview && (
        <section className="panel pad stack">
          <Evidence turn={preview} />
          {preview.previewId && (
            <div className="think">
              <small>
                {preview.model} · {preview.region} · Estimated $
                {preview.estimate.toFixed(6)}
              </small>
              <p>
                Review the excerpts before sending. Source links and editorial
                notes stay local.
              </p>
              <button
                className="primary self-start"
                disabled={pending}
                onClick={() => ask(preview)}
              >
                <Cloud size={16} />
                Send to Bedrock
              </button>
            </div>
          )}
        </section>
      )}
      {turns.length > 0 && (
        <button className="link self-start" onClick={() => addTurns([])}>
          Clear conversation
        </button>
      )}
      {turns.map((turn, i) => (
        <section key={turns.length - i} className="panel pad stack compact">
          <span className="eyebrow">
            <Check size={14} />
            {turn.response ? "Bedrock response" : "Local evidence"}
          </span>
          <Evidence turn={turn} />
        </section>
      ))}
    </div>
  );
}
