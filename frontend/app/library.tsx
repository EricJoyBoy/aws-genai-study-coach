import { useEffect, useRef, useState } from "react";
import Markdown from "react-markdown";
import remarkGfm from "remark-gfm";
import {
  BookOpen,
  Check,
  Star,
  RefreshCw,
  X,
  Download,
  Upload,
  ChevronRight,
  Link2,
  ArrowLeft,
} from "lucide-react";
import { api, categories, domains, lookup, Note, useCoach } from "./model";

function Favorite({ note }: { note: Note }) {
  const { busy, post } = useCoach();
  return (
    <button
      aria-pressed={note.favorite}
      className={"icon " + (note.favorite ? "fav" : "")}
      title={note.favorite ? "Rimuovi dai preferiti" : "Aggiungi ai preferiti"}
      disabled={busy}
      onClick={() => post("notes/" + note.id, { favorite: !note.favorite })}
    >
      <Star size={18} fill={note.favorite ? "currentColor" : "none"} />
    </button>
  );
}
export function Library({ query }: { query: string }) {
  const { state, busy, post, openNote } = useCoach();
  const [category, setCategory] = useState(""),
    [domain, setDomain] = useState(""),
    [filter, setFilter] = useState("");
  const [ids, setIds] = useState<string[] | undefined>();
  const [failed, setFailed] = useState(false);
  const notes = state.notes;
  const last = notes.find((n) => n.id === state.lastNote);
  useEffect(() => {
    setFailed(false);
    if (!query.trim()) {
      setIds(undefined);
      return;
    }
    const ctrl = new AbortController();
    const timer = setTimeout(
      () =>
        api<{ ids: string[] }>(
          "search?q=" + encodeURIComponent(query.trim()),
          undefined,
          ctrl.signal,
        )
          .then((result) => setIds(result.ids))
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
      (!category || n.category === category) &&
      (!domain ||
        (domain === "other"
          ? !n.domains.length
          : n.domains.includes(Number(domain)))) &&
      (!filter ||
        (filter === "fav" ? n.favorite : filter === "read" ? n.read : !n.read)),
  );
  return (
    <div className="stack">
      <div className="filters">
        <select
          aria-label="Categoria"
          value={category}
          onChange={(e) => setCategory(e.target.value)}
        >
          <option value="">Tutte le categorie</option>
          {Array.from(new Set(notes.map((n) => n.category))).map((c) => (
            <option key={c} value={c}>
              {categories[c] || c}
            </option>
          ))}
        </select>
        <select
          aria-label="Dominio"
          value={domain}
          onChange={(e) => setDomain(e.target.value)}
        >
          <option value="">Tutti i domini</option>
          {domains.map((d, i) => (
            <option value={i + 1} key={i}>
              {d}
            </option>
          ))}
          <option value="other">Da classificare</option>
        </select>
        <select
          aria-label="Lettura"
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
        >
          <option value="">Tutte le note</option>
          <option value="fav">Preferiti</option>
          <option value="read">Lette</option>
          <option value="unread">Da leggere</option>
        </select>
        <button
          className="secondary"
          disabled={busy}
          onClick={() => post("refresh", {}, "Libreria aggiornata")}
        >
          <RefreshCw size={16} />
          Aggiorna libreria
        </button>
      </div>
      {last && !query && !category && !domain && !filter && (
        <button className="link" onClick={() => openNote(last.title)}>
          Riprendi da {last.title} <ChevronRight size={16} />
        </button>
      )}
      <section className="panel pad">
        <h2>
          {shown.length} {shown.length === 1 ? "nota" : "note"}
        </h2>
        {failed ? (
          <p className="empty">
            Ricerca non riuscita. Prova con un termine più breve.
          </p>
        ) : !shown.length ? (
          <p className="empty">
            Nessuna nota trovata. Controlla la ricerca e i filtri.
          </p>
        ) : (
          shown.map((n) => (
            <div key={n.id} className="activity">
              <button className="row-action" onClick={() => openNote(n.title)}>
                <span className={"tile " + (n.read ? "good" : "read")}>
                  {n.read ? <Check /> : <BookOpen />}
                </span>
                <span className="grow">
                  <strong>{n.title}</strong>
                  <small>
                    {categories[n.category] || n.category}{" "}
                    {n.domains.map((d) => " · D" + d)}
                  </small>
                </span>
              </button>
              <Favorite note={n} />
            </div>
          ))
        )}
      </section>
    </div>
  );
}

// Convert Obsidian syntax only in prose, leaving fenced blocks and inline code intact.
function wikilinks(text: string) {
  let fence = "";
  return text
    .split("\n")
    .map((line) => {
      const start = line.match(/^\s*(`{3,}|~{3,})/)?.[1];
      if (start) {
        if (!fence) fence = start;
        else if (start.startsWith(fence)) fence = "";
        return line;
      }
      if (fence) return line;
      return line
        .replace(/^> \[!(\w+)\]/, "> **$1** ")
        .replace(/(`+).*?\1|!?\[\[([^\]]+)\]\]/g, (raw, code, target) => {
          if (code) return raw;
          const [name, label] = target.replaceAll("\\|", "|").split("|");
          return (
            "[" +
            (label || name).replace(/[\[\]]/g, "") +
            "](#note-" +
            encodeURIComponent(name)
              .replaceAll("(", "%28")
              .replaceAll(")", "%29") +
            ")"
          );
        });
    })
    .join("\n");
}

export function Reader({
  note,
  section,
  close,
  message,
}: {
  note: Note;
  section?: string;
  close: () => void;
  message: string;
}) {
  const { state, openNote, busy, post } = useCoach();
  const dialog = useRef<HTMLDialogElement>(null);
  const [body, setBody] = useState("");
  const [previous, setPrevious] = useState<{ title: string; scroll: number }[]>(
    [],
  );
  const restore = useRef(0);
  function navigate(target: string) {
    const [name, anchor] = target.split("#");
    const title = name.trim().replace(/\.md$/i, "") || note.title;
    if (!lookup(state, title)) return;
    setPrevious((list) => [
      ...list,
      { title: note.title, scroll: dialog.current?.scrollTop || 0 },
    ]);
    openNote(title, anchor);
  }
  useEffect(() => {
    const d = dialog.current!;
    d.showModal();
    document.body.style.overflow = "hidden";
    return () => {
      d.close();
      document.body.style.overflow = "";
    };
  }, []);
  useEffect(() => {
    const controller = new AbortController();
    setBody("");
    api<{ body: string }>("notes/" + note.id, undefined, controller.signal)
      .then((n) => setBody(wikilinks(n.body)))
      .catch(() => {
        if (!controller.signal.aborted) setBody("Nota non disponibile.");
      });
    return () => controller.abort();
  }, [note.id]);
  useEffect(() => {
    const d = dialog.current;
    if (!d || !body) return;
    const headings = [...d.querySelectorAll<HTMLElement>("h1,h2,h3,h4,h5,h6")];
    const clean = (s: string) =>
      s.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, "");
    const heading =
      section &&
      (headings.find((h) => clean(h.innerText) === clean(section)) ||
        headings.find((h) => clean(h.innerText).startsWith(clean(section))));
    headings.forEach((h) => h.classList.toggle("highlight", h === heading));
    if (heading) heading.scrollIntoView({ block: "start" });
    else d.scrollTop = restore.current;
    restore.current = 0;
  }, [body, section]);
  return (
    <dialog
      aria-label={note.title}
      ref={dialog}
      onCancel={close}
      onClick={(e) => {
        if (e.target === dialog.current) close();
      }}
    >
      <div className="reader">
        <div className="reader-bar">
          {previous.length > 0 && (
            <button
              className="icon"
              title="Indietro"
              onClick={() => {
                const last = previous.at(-1)!;
                restore.current = last.scroll;
                setPrevious(previous.slice(0, -1));
                openNote(last.title);
              }}
            >
              <ArrowLeft size={18} />
            </button>
          )}
          <small className="grow">{note.title}</small>
          <Favorite note={note} />
          <button
            className="secondary"
            disabled={busy}
            onClick={() => post("notes/" + note.id, { read: !note.read })}
          >
            <Check size={16} />
            {note.read ? "Già letta" : "Segna letta"}
          </button>
          <button aria-label="Chiudi nota" className="icon" onClick={close}>
            <X size={20} />
          </button>
        </div>
        {message && (
          <div role="status" className="notice">
            {message}
          </div>
        )}
        <article className="markdown" lang="en">
          <Markdown
            skipHtml
            remarkPlugins={[remarkGfm]}
            components={{
              img: ({ alt }) => <span>{alt}</span>,
              a: ({ href, children }) => {
                if (href?.startsWith("#note-")) {
                  let target;
                  try {
                    target = decodeURIComponent(href.slice(6));
                  } catch {
                    return children;
                  }
                  const title =
                    target.split("#")[0].trim().replace(/\.md$/i, "") ||
                    note.title;
                  return lookup(state, title) ? (
                    <button className="wiki" onClick={() => navigate(target)}>
                      {children}
                    </button>
                  ) : (
                    <span title="Nota assente o ambigua">{children}</span>
                  );
                }
                return href && /^https?:\/\//i.test(href) ? (
                  <a href={href} target="_blank" rel="noreferrer">
                    {children}
                  </a>
                ) : (
                  children
                );
              },
            }}
          >
            {body || "Caricamento…"}
          </Markdown>
        </article>
      </div>
    </dialog>
  );
}

export function Preferences() {
  const { state, post, busy, notify } = useCoach();
  const input = useRef<HTMLInputElement>(null);
  async function restore(file: File) {
    try {
      const backup = JSON.parse(await file.text());
      if (
        !window.confirm(
          "Sostituire lo storico e i progressi locali con il backup? Esporta prima i dati che vuoi conservare.",
        )
      )
        return;
      if (await post("restore", backup, "Dati ripristinati")) {
        localStorage.removeItem(
          "study-plan-" + new Date().toLocaleDateString("sv-SE"),
        );
      }
    } catch {
      notify("File non valido. Seleziona un backup JSON.");
    }
  }
  const issues = { ...state.missing, ...state.ambiguous };
  return (
    <div className="stack">
      <section className="panel pad task">
        <h2>Vault Obsidian</h2>
        <p>
          {state.error ||
            state.notes.length +
              " note indicizzate in sola lettura. Per cambiare cartella imposta VAULT_PATH nel file .env e riavvia l’app."}
        </p>
        <button
          disabled={busy}
          className="secondary"
          onClick={() => post("refresh", {}, "Libreria aggiornata")}
        >
          <RefreshCw size={16} />
          Aggiorna libreria
        </button>
        <details>
          <summary>
            <Link2 size={16} /> Destinazioni mancanti o ambigue (
            {Object.keys(issues).length})
          </summary>
          {Object.entries(issues).map(([name, n]) => (
            <p key={name}>
              {name} · {state.ambiguous[name] ? "ambigua" : "assente"} ({n})
            </p>
          ))}
        </details>
        <details>
          <summary>
            Domande sospese ({Object.keys(state.suspended).length})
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
              if (
                target &&
                confirm(
                  "Trasferire i progressi di " +
                    x.title +
                    " alla nota indicata?",
                )
              )
                post("reconcile", { id: x.id, target }, "Progressi trasferiti");
            }}
          >
            <label>{x.title} · archiviata</label>
            <select required name="target" aria-label="Nuova destinazione">
              <option value="">Seleziona nota</option>
              {state.notes.map((n) => (
                <option key={n.id} value={n.id}>
                  {n.title}
                  {x.candidates.includes(n.id) ? " · stesso contenuto" : ""}
                </option>
              ))}
            </select>
            <button disabled={busy} className="secondary">
              Ricollega
            </button>
          </form>
        ))}
      </section>
      <section className="panel pad task">
        <h2>Backup dei progressi</h2>
        <p>
          Salva una copia delle sessioni, delle letture e delle valutazioni
          delle carte. Conserva il file JSON in un luogo privato. Le note
          originali restano nel vault.
        </p>
        <div className="filters">
          <a href="/api/backup" className="primary" download>
            <Download size={17} />
            Esporta backup
          </a>
          <button
            className="secondary"
            disabled={busy}
            onClick={() => input.current?.click()}
          >
            <Upload size={17} />
            Ripristina backup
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
        Progetto indipendente. Note da{" "}
        <a
          className="link"
          href="https://github.com/agentslx/AWS-Generative-AI-Resources"
          target="_blank"
          rel="noreferrer"
        >
          agentslx/AWS-Generative-AI-Resources
        </a>{" "}
        · CC BY 4.0. Verifica le informazioni con la documentazione AWS.
      </p>
    </div>
  );
}
