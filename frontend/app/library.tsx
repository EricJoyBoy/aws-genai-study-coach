import { useEffect, useRef, useState } from "react";
import { Filters } from "./navigation";
import {
  BookOpen,
  Columns2,
  Check,
  Star,
  RefreshCw,
  BookMarked,
  GraduationCap,
  Download,
  Upload,
  ChevronRight,
  Link2,
  ExternalLink,
} from "lucide-react";
import { api, Hit, Note, useCoach } from "./model";
import { t } from "./messages";
import { TutorSettings } from "./Tutor";
import { comparisons } from "./comparisons";

export function LibraryTabs({ page }: { page: string }) {
  const { state } = useCoach();
  const lessons = state.notes.filter((n) => n.lesson).length;
  return (
    <div className="library-tabs">
      <a href="#library" aria-current={page === "library" ? "page" : undefined}>
        <BookOpen size={17} /> Notes <span>{state.notes.length - lessons}</span>
      </a>
      {lessons > 0 && (
        <a
          href="#lessons"
          aria-current={page === "lessons" ? "page" : undefined}
        >
          <GraduationCap size={18} /> Lessons <span>{lessons}</span>
        </a>
      )}
      <a href="#guides" aria-current={page === "guides" ? "page" : undefined}>
        <BookMarked size={17} /> Guides <span>{state.guides.length}</span>
      </a>
      <a
        href="#comparisons"
        aria-current={page === "comparisons" ? "page" : undefined}
      >
        <Columns2 size={17} /> Comparisons <span>{comparisons.length}</span>
      </a>
      {state.coach && <a href="#tutor">Source tutor</a>}
    </div>
  );
}

export function LessonPractice({ note }: { note: Note }) {
  const { state, busy, start } = useCoach();
  const ids = state.questions
    .filter((q) => q.note === note.title)
    .map((q) => q.id);
  if (!ids.length) return null;
  return (
    <div className="lesson-actions">
      <button
        className="primary"
        disabled={busy}
        onClick={() => start(ids, note.title)}
      >
        Practice {t.questions(ids.length)}
      </button>
      <a className="link" href={"#flashcards/" + ids.join(",")}>
        Review {t.cards(ids.length)}
      </a>
    </div>
  );
}

export function Lessons({ query }: { query: string }) {
  const { state, read } = useCoach();
  const all = state.notes
    .filter(
      (n): n is Note & { lesson: NonNullable<Note["lesson"]> } => !!n.lesson,
    )
    .sort((a, b) => a.lesson.number - b.lesson.number);
  const visible = all.filter((note) => {
    const fields = [
      note.title,
      note.lesson.summary,
      ...state.questions
        .filter((q) => q.note === note.title)
        .flatMap((q) => [q.skill, q.section, q.card.front, q.card.back]),
    ];
    const text = fields.join(" ").toLowerCase();
    return query
      .trim()
      .toLowerCase()
      .split(/\s+/)
      .every((word) => text.includes(word));
  });
  return (
    <div className="stack guide-list">
      <div className="section-title">
        <div>
          <h2>Applied lessons</h2>
          <p aria-live="polite" className="quiet">
            {all.filter((n) => n.read).length} of {all.length} read · Available
            offline
          </p>
        </div>
        <a
          className="link"
          href="https://aws.amazon.com/certification/certified-generative-ai-developer-professional/"
          target="_blank"
          rel="noopener noreferrer"
        >
          AWS exam preparation <ExternalLink size={15} />
        </a>
      </div>
      {!visible.length && (
        <p role="status">
          No lessons match your search. Try a topic or skill number.
        </p>
      )}
      <div className="guide-grid">
        {visible.map((note) => (
          <article className="panel guide-preview lesson-preview" key={note.id}>
            <div className="guide-byline">
              <span className={note.read ? "tile good" : "tile read"}>
                {note.read ? <Check aria-label="Read" /> : <GraduationCap />}
              </span>
              <div>
                <strong>
                  Lesson {note.lesson.number} · {note.lesson.minutes} min
                </strong>
                <small>
                  {[
                    ...new Set(
                      state.questions
                        .filter((q) => q.note === note.title)
                        .map((q) => q.skill),
                    ),
                  ].join(" · ")}
                </small>
              </div>
              <Favorite note={note} />
            </div>
            <h3>
              <button
                id={"lesson-" + note.id}
                onClick={() => read({ id: note.id })}
              >
                {note.title} <ChevronRight size={17} />
              </button>
            </h3>
            <p>{note.lesson.summary}</p>
            <LessonPractice note={note} />
          </article>
        ))}
      </div>
    </div>
  );
}

export function Favorite({ note }: { note: Note }) {
  const { busy, post } = useCoach();
  return (
    <button
      aria-pressed={note.favorite}
      className={"icon " + (note.favorite ? "fav" : "")}
      title={note.favorite ? t.unfavorite : t.favorite}
      disabled={busy}
      onClick={() => post("notes/" + note.id, { favorite: !note.favorite })}
    >
      <Star size={18} fill={note.favorite ? "currentColor" : "none"} />
    </button>
  );
}
export function Library({
  query,
  filters,
  setFilters,
}: {
  query: string;
  filters: Filters;
  setFilters: (next: Filters) => void;
}) {
  const { state, busy, post, read } = useCoach();
  const { category, domain, read: filter, sources } = filters;
  const [results, setResults] = useState<{
    query: string;
    ids: string[];
    hits: Record<string, Hit | null>;
  }>();
  const matches =
    query.trim() && results?.query === query ? results : undefined;
  const ids = matches?.ids;
  const [failed, setFailed] = useState(false);
  const notes = state.notes;
  const last = notes.find((n) => n.id === state.lastNote);
  useEffect(() => {
    setFailed(false);
    if (!query.trim()) {
      setResults(undefined);
      return;
    }
    const ctrl = new AbortController();
    const timer = setTimeout(
      () =>
        api<{ ids: string[]; hits: Record<string, Hit | null> }>(
          "search?q=" + encodeURIComponent(query.trim()),
          undefined,
          ctrl.signal,
        )
          .then((result) => setResults({ ...result, query }))
          .catch(() => {
            if (!ctrl.signal.aborted) setFailed(true);
          }),
      150,
    );
    return () => {
      clearTimeout(timer);
      ctrl.abort();
    };
  }, [query, notes]);
  const indexed = new Map(notes.map((n) => [n.id, n]));
  const shown = (
    ids ? ids.map((id) => indexed.get(id)).filter((n): n is Note => !!n) : notes
  ).filter(
    (n) =>
      (!n.lesson ||
        !!query.trim() ||
        !!category ||
        !!filter ||
        !!domain ||
        !!sources) &&
      (!category || n.category === category) &&
      (!domain ||
        (domain === "other"
          ? !n.domains.length
          : n.domains.includes(Number(domain)))) &&
      (!sources ||
        (sources === "none"
          ? !n.sources.length
          : sources === "linked"
            ? n.sources.length > 0
            : n.sources.some((s) => s === sources))) &&
      (!filter ||
        (filter === "fav" ? n.favorite : filter === "read" ? n.read : !n.read)),
  );
  return (
    <div className="stack">
      <div className="filters">
        <select
          aria-label={t.category}
          value={category}
          onChange={(e) => setFilters({ ...filters, category: e.target.value })}
        >
          <option value="">{t.allCategories}</option>
          {Array.from(new Set(notes.map((n) => n.category))).map((c) => (
            <option key={c} value={c}>
              {t.categories[c] || c}
            </option>
          ))}
        </select>
        <select
          aria-label={t.domain}
          value={domain}
          onChange={(e) => setFilters({ ...filters, domain: e.target.value })}
        >
          <option value="">{t.allDomains}</option>
          {t.domains.map((d, i) => (
            <option value={i + 1} key={i}>
              {d}
            </option>
          ))}
          <option value="other">{t.unclassified}</option>
        </select>
        <select
          aria-label={t.reading}
          value={filter}
          onChange={(e) => setFilters({ ...filters, read: e.target.value })}
        >
          <option value="">{t.allNotes}</option>
          <option value="fav">{t.favorites}</option>
          <option value="read">{t.read}</option>
          <option value="unread">{t.unread}</option>
        </select>
        <select
          aria-label={t.technicalSources}
          value={sources}
          onChange={(e) => setFilters({ ...filters, sources: e.target.value })}
        >
          <option value="">{t.allSources}</option>
          <option value="linked">{t.withReferences}</option>
          <option value="none">{t.noReferences}</option>
          <option value="conflict">{t.conflicts}</option>
          <option value="stale">{t.statuses.stale}</option>
        </select>
        <button
          className="secondary"
          disabled={busy}
          onClick={() => post("refresh", {}, "Library refreshed")}
        >
          <RefreshCw size={16} />
          {t.refreshLibrary}
        </button>
      </div>
      {last && !query && !category && !domain && !filter && !sources && (
        <button
          id="resume-note"
          className="resume-note"
          onClick={() => read({ id: last.id, resume: true })}
        >
          <BookMarked size={23} />
          <span className="grow">
            <small>{t.continueReading}</small>
            <strong>{last.title}</strong>
          </span>
          <ChevronRight size={18} />
        </button>
      )}
      <section className="panel pad">
        <h2>
          {query.trim() && !matches && !failed
            ? t.searching
            : t.notes(shown.length)}
        </h2>
        {failed ? (
          <p className="empty">{t.searchFailed}</p>
        ) : query.trim() && !matches ? null : !shown.length ? (
          <p className="empty">{t.noNotes}</p>
        ) : (
          shown.map((n) => {
            const hit = matches?.hits[n.id];
            const duplicate = notes.some(
              (x) => x.id !== n.id && n.title === x.title,
            );
            return (
              <div key={n.id} className="activity">
                <button
                  id={"note-" + n.id}
                  className="row-action"
                  onClick={() =>
                    read({ id: n.id, section: hit?.section, line: hit?.line })
                  }
                >
                  <span className={"tile " + (n.read ? "good" : "read")}>
                    {n.read ? <Check /> : <BookOpen />}
                  </span>
                  <span className="grow">
                    <strong>{n.title}</strong>
                    <small>
                      {duplicate
                        ? n.path
                        : t.categories[n.category] || n.category}{" "}
                      {n.domains.map((d) => " · D" + d)}
                    </small>
                    {hit && (
                      <small className="hit">
                        {hit.title && <b>{hit.title} · </b>}
                        {hit.excerpt}
                      </small>
                    )}
                  </span>
                  {n.sources.length > 0 && (
                    <span
                      className={
                        "ref-label " +
                        (n.sources.includes("conflict") ? "conflict" : "")
                      }
                    >
                      <ExternalLink size={13} />
                      {n.sources.includes("conflict")
                        ? t.conflict
                        : n.sources.includes("stale")
                          ? t.statuses.stale
                          : t.sources}
                    </span>
                  )}
                </button>
                <Favorite note={n} />
              </div>
            );
          })
        )}
      </section>
    </div>
  );
}

export function Preferences() {
  const { state, post, busy, notify } = useCoach();
  const input = useRef<HTMLInputElement>(null);
  async function restore(file: File) {
    try {
      const backup = JSON.parse(await file.text());
      if (!window.confirm(t.confirmRestore)) return;
      if (await post("restore", backup, "Data restored")) {
        localStorage.removeItem(
          "study-plan-" + new Date().toLocaleDateString("sv-SE"),
        );
      }
    } catch {
      notify("Invalid file. Choose a JSON backup.");
    }
  }
  const issues = { ...state.missing, ...state.ambiguous };
  return (
    <div className="stack">
      <section className="panel pad task">
        <h2>{t.vault}</h2>
        <p>
          {state.error
            ? state.error
            : t.indexed(state.notes.filter((n) => !n.lesson).length)}
        </p>
        <button
          disabled={busy}
          className="secondary"
          onClick={() => post("refresh", {}, "Library refreshed")}
        >
          <RefreshCw size={16} />
          {t.refreshLibrary}
        </button>
        <details>
          <summary>
            <Link2 size={16} /> {t.missingLinks} ({Object.keys(issues).length})
          </summary>
          {Object.entries(issues).map(([name, n]) => (
            <p key={name}>
              {name} · {state.ambiguous[name] ? t.ambiguous : t.missing} ({n})
            </p>
          ))}
        </details>
        <details>
          <summary>
            {t.missingSections} ({Object.keys(state.brokenSections).length})
          </summary>
          {Object.entries(state.brokenSections).map(([name, n]) => (
            <p key={name}>
              {name} ({n})
            </p>
          ))}
        </details>
        <details>
          <summary>
            {t.suspendedQuestions} ({Object.keys(state.suspended).length})
          </summary>
          {Object.entries(state.suspended).map(([id, why]) => (
            <p key={id}>
              {id} · {why}
            </p>
          ))}
        </details>
        {state.renamed.map((x) => (
          <form
            className="filters"
            key={x.id}
            onSubmit={(e) => {
              e.preventDefault();
              const target = new FormData(e.currentTarget).get("target");
              if (target && confirm(t.confirmTransfer(x.title)))
                post("reconcile", { id: x.id, target }, "Progress transferred");
            }}
          >
            <label>
              {x.title} · {t.archived}
            </label>
            <select required name="target" aria-label={t.destination}>
              <option value="">{t.chooseNote}</option>
              {state.notes.map((n) => (
                <option key={n.id} value={n.id}>
                  {n.title}
                  {x.candidates.includes(n.id) ? " · " + t.sameContent : ""}
                </option>
              ))}
            </select>
            <button disabled={busy} className="secondary">
              {t.relink}
            </button>
          </form>
        ))}
      </section>
      {state.coach && !state.demo && <TutorSettings />}
      <section className="panel pad task">
        <h2>{t.backup}</h2>
        <p>{t.backupInfo}</p>
        <div className="filters">
          <a href="/api/backup" className="primary" download>
            <Download size={17} />
            {t.exportBackup}
          </a>
          <button
            className="secondary"
            disabled={busy}
            onClick={() => input.current?.click()}
          >
            <Upload size={17} />
            {t.restoreBackup}
          </button>
          <input
            hidden
            ref={input}
            type="file"
            accept=".json"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) void restore(f);
              e.target.value = "";
            }}
          />
        </div>
      </section>
      <p className="quiet">
        {t.attribution}{" "}
        <a
          className="link"
          href="https://github.com/agentslx/AWS-Generative-AI-Resources"
          target="_blank"
          rel="noreferrer"
        >
          agentslx/AWS-Generative-AI-Resources
        </a>{" "}
        · CC BY 4.0. {t.verify}
      </p>
    </div>
  );
}
