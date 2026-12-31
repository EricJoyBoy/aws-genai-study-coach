"use client";
import { useEffect, useRef, useState } from "react";
import {
  LayoutGrid,
  Map,
  LibraryBig,
  ChartNoAxesColumn,
  Layers,
  Settings,
  Search,
  Menu,
  X,
  History,
  CircleHelp,
  RefreshCw,
  Cloud,
  ArrowRight,
} from "lucide-react";
import { api, Coach, lookup, Session, State } from "./model";
import { Home, Stats, Path } from "./overview";
import { Library, Reader, Preferences } from "./library";
import { Quiz, HistoryPage, Cards, Run } from "./practice";

const nav = [
  [
    { key: "oggi", label: "Oggi", Icon: LayoutGrid },
    { key: "percorso", label: "Percorso", Icon: Map },
    { key: "libreria", label: "Libreria", Icon: LibraryBig },
  ],
  [
    { key: "quiz", label: "Quiz", Icon: CircleHelp },
    { key: "flashcard", label: "Flashcard", Icon: Layers },
    { key: "storico", label: "Cronologia", Icon: History },
    { key: "statistiche", label: "Statistiche", Icon: ChartNoAxesColumn },
  ],
];
const titles: Record<string, string> = {
  ...Object.fromEntries(nav.flat().map((n) => [n.key, n.label])),
  impostazioni: "Impostazioni",
};
export default function App() {
  const [state, setState] = useState<State>();
  const [route, setRoute] = useState("oggi");
  const [note, setNote] = useState<{ title: string; section?: string }>();
  const [menu, setMenu] = useState(false);
  const [toast, setToast] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const lock = useRef(false);
  const [page, id, step] = route.split("/");
  const [query, setQuery] = useState("");
  const search = useRef<HTMLInputElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  function notify(msg: string) {
    setToast(msg);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setToast(""), 4500);
  }
  function go(path: string) {
    setMenu(false);
    location.hash = path;
  }
  useEffect(() => {
    const change = () => {
      const next = location.hash.slice(1) || "oggi";
      setRoute(next);
      setMenu(false);
      setNote(undefined);
      if (next !== "libreria") setQuery("");
      document.title =
        (titles[next.split("/")[0]] || "Oggi") + " · Study Coach";
      window.scrollTo(0, 0);
    };
    change();
    const key = (e: KeyboardEvent) => {
      if (
        (e.metaKey || e.ctrlKey) &&
        e.key.toLowerCase() === "k" &&
        !document.querySelector("dialog[open]")
      ) {
        e.preventDefault();
        search.current?.focus();
        search.current?.select();
      }
      if (e.key === "Escape") setMenu(false);
    };
    window.addEventListener("hashchange", change);
    window.addEventListener("keydown", key);
    const ctrl = new AbortController();
    api<State>("state", undefined, ctrl.signal)
      .then(setState)
      .catch((e) => {
        if (!ctrl.signal.aborted) setError(e.message);
      });
    return () => {
      ctrl.abort();
      window.removeEventListener("hashchange", change);
      window.removeEventListener("keydown", key);
    };
  }, []);
  useEffect(() => {
    if (!state) return;
    const refresh = async () => {
      if (!lock.current && !document.hidden)
        try {
          const fresh = await api<State>("state");
          if (!lock.current) setState(fresh);
        } catch {
          notify("Connessione locale interrotta. Verifica il server.");
        }
    };
    const interval = setInterval(refresh, 60000);
    document.addEventListener("visibilitychange", refresh);
    return () => {
      clearInterval(interval);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, [state]);
  async function mutate(url: string, data: unknown, message?: string) {
    if (lock.current) return false;
    lock.current = true;
    setBusy(true);
    try {
      const result = await api<Session>(url, data);
      setState(await api<State>("state"));
      if (url === "sessions") go("quiz/" + result.id + "/0");
      if (message) notify(message);
      return true;
    } catch (e) {
      notify((e as Error).message);
      return false;
    } finally {
      lock.current = false;
      setBusy(false);
    }
  }
  if (!state)
    return (
      <main className="loading">
        {error ? (
          <>
            <h2>Server locale non disponibile</h2>
            <p>{error}</p>
            <button className="primary" onClick={() => location.reload()}>
              Riprova
            </button>
          </>
        ) : (
          <>
            <RefreshCw className="animate-spin" />
            Apro la libreria…
          </>
        )}
      </main>
    );
  function openNote(title: string, section?: string) {
    const n = lookup(state!, title);
    if (!n) {
      notify("Nota non disponibile. Controlla la libreria.");
      return;
    }
    setNote({ title: n.title, section });
    void mutate("notes/" + n.id, { opened: true });
  }
  function start(ids: string[], label: string) {
    if (ids.length) void mutate("sessions", { ids, label });
    else notify("Nessuna domanda disponibile per questa selezione.");
  }
  const active = state.history.find((s) => s.id === id);
  const current = note && lookup(state, note.title);
  const today = new Date().toLocaleDateString("it-IT", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });
  return (
    <Coach.Provider
      value={{
        state,
        busy,
        notify,
        go,
        openNote,
        start,
        post: (url, data = {}, message) => mutate(url, data, message),
      }}
    >
      <div className="shell">
        {menu && (
          <button
            aria-label="Chiudi menu"
            className="shade"
            onClick={() => setMenu(false)}
          />
        )}
        <aside className={menu ? "visible" : ""}>
          <a className="brand" href="#oggi" onClick={() => setMenu(false)}>
            <svg width="35" height="36" viewBox="0 0 42 42" aria-hidden>
              <path fill="#ad9cff" d="M1 27l20 9 20-9v5L21 42 1 32z" />
              <path fill="#8969fa" d="M1 18l20 9 20-9v5L21 33 1 23z" />
              <path fill="#623fea" d="M0 12L21 2l21 10-21 10z" />
            </svg>
            Study Coach
          </a>
          <div className="course">
            <span className="eyebrow">
              <Cloud size={16} /> AWS • AIP-C01
            </span>
            <strong>Generative AI Developer</strong>
            <small>Professional</small>
          </div>
          <nav>
            {nav.map((group, i) => (
              <div key={i}>
                <p className="eyebrow">{i ? "Allenamento" : "Studio"}</p>
                {group.map(({ key, label, Icon }) => (
                  <a
                    key={key}
                    href={"#" + key}
                    aria-current={page === key ? "page" : undefined}
                    onClick={() => setMenu(false)}
                  >
                    <Icon />
                    {label}
                    {key === "libreria" && (
                      <span className="count">{state.notes.length}</span>
                    )}
                  </a>
                ))}
              </div>
            ))}
          </nav>
          <div className="foot">
            <a
              href="#impostazioni"
              aria-current={page === "impostazioni" ? "page" : undefined}
              onClick={() => setMenu(false)}
            >
              <Settings />
              Impostazioni
            </a>
            <div className="vault">
              <div>
                <strong>
                  <i className={state.error ? "offline" : ""} />
                  Vault Obsidian
                </strong>
                <small>
                  {state.error
                    ? "Da configurare"
                    : state.notes.length + " note locali"}
                </small>
              </div>
              <button
                title="Aggiorna libreria"
                aria-label="Aggiorna libreria"
                className="icon"
                disabled={busy}
                onClick={() => mutate("refresh", {}, "Libreria aggiornata")}
              >
                <RefreshCw size={17} />
              </button>
            </div>
          </div>
        </aside>
        <main className="workspace">
          <header className="top">
            <button
              className="icon hamburger"
              aria-label="Apri menu"
              onClick={() => setMenu(true)}
            >
              <Menu />
            </button>
            <div className="heading">
              <h1>{titles[page] || "Oggi"}</h1>
              {page === "oggi" && <p>{today}</p>}
            </div>
            <label className="search">
              <Search size={18} />
              <input
                ref={search}
                type="search"
                maxLength={250}
                placeholder="Cerca nelle note..."
                aria-label="Cerca nelle note"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  go("libreria");
                }}
                onKeyDown={(e) => {
                  if (e.key === "Enter") go("libreria");
                }}
              />
              <kbd>⌘ K</kbd>
            </label>
          </header>
          {state.error && page !== "impostazioni" && (
            <a href="#impostazioni" className="notice">
              Vault da configurare. Quiz e flashcard restano disponibili.{" "}
              <ArrowRight size={16} />
            </a>
          )}
          {page === "quiz" && active ? (
            <Run key={active.id + step} session={active} index={Number(step)} />
          ) : page === "quiz" ? (
            <Quiz />
          ) : page === "storico" ? (
            <HistoryPage />
          ) : page === "flashcard" ? (
            <Cards key={id} preset={id} />
          ) : page === "percorso" ? (
            <Path key={id} initial={id} />
          ) : page === "libreria" ? (
            <Library query={query} />
          ) : page === "impostazioni" ? (
            <Preferences />
          ) : page === "statistiche" ? (
            <Stats />
          ) : (
            <Home />
          )}
        </main>
        {current && (
          <Reader
            note={current}
            section={note.section}
            close={() => setNote(undefined)}
            message={toast}
          />
        )}
        {toast && !current && (
          <button role="status" className="toast" onClick={() => setToast("")}>
            {toast}
            <X size={15} />
          </button>
        )}
      </div>
    </Coach.Provider>
  );
}
