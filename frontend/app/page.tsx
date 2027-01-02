"use client";
import { useEffect, useRef, useState } from "react";
import {
  LayoutGrid,
  Columns2,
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
import { t } from "./messages";
import { Home, Stats, Path } from "./overview";
import { Lessons, Library, LibraryTabs, Preferences } from "./library";
import { GuideList } from "./GuideList";
import { GuideCard } from "./GuideCard";
import { useNavigation } from "./navigation";
import { ReaderPage } from "./ReaderPage";
import { Quiz, HistoryPage, Cards, Run } from "./practice";
import { Exercise, useStudyActivity } from "./Coaching";
import { Tutor } from "./Tutor";
import { ComparisonHub, ComparisonPage } from "./ComparisonHub";
import { comparisons } from "./comparisons";
import "./coaching.css";

const nav = [
  [
    { key: "today", Icon: LayoutGrid },
    { key: "path", Icon: Map },
    { key: "library", Icon: LibraryBig },
    { key: "comparisons", Icon: Columns2 },
  ],
  [
    { key: "quiz", Icon: CircleHelp },
    { key: "flashcards", Icon: Layers },
    { key: "history", Icon: History },
    { key: "statistics", Icon: ChartNoAxesColumn },
  ],
];

// An already-running server can still be serving the pre-guides API after a UI rebuild.
async function loadState(signal?: AbortSignal): Promise<State> {
  const data = await api<State>("state", undefined, signal);
  if (data.guides) return data;
  return {
    ...data,
    guides: [],
    guideError:
      "Restart the local Study Coach server to load the new guide catalog.",
    catalogSkills: [...new Set(data.questions.map((q) => q.skill))],
    catalogSize: data.questions.length,
  };
}

export default function App() {
  const [state, setState] = useState<State>();
  const {
    origin,
    visit,
    go,
    replaceGuideCase,
    read,
    exitReader,
    query,
    setQuery,
    filters,
    setFilters,
  } = useNavigation(!!state);
  const route = origin.path;
  const current = state?.notes.find((n) => n.id === visit?.id);
  const [menu, setMenu] = useState(false);
  const [toast, setToast] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const lock = useRef(false);
  const [page, id, step, series] = route.split("/");
  useStudyActivity(state, visit ? "library" : page, id);
  const inGuides = page === "guides";
  const inLessons = page === "lessons";
  const comparing = page === "comparisons";
  const comparison = comparing
    ? comparisons.find((item) => item.slug === id)
    : undefined;
  const tutorRoute =
    page === "tutor"
      ? route
      : inGuides && origin.from?.startsWith("tutor")
        ? origin.from
        : undefined;
  const guidePhase = inGuides && id === "phase" ? Number(step) : 0;
  const searchPage = comparing
    ? "comparisons"
    : guidePhase
      ? route
      : inGuides
        ? "guides"
        : inLessons
          ? "lessons"
          : "library";
  const searchLabel = comparing
    ? "Search comparisons"
    : inGuides
      ? t.searchGuides
      : inLessons
        ? "Search lessons or skills"
        : t.search;
  const search = useRef<HTMLInputElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  function notify(msg: string) {
    setToast(msg);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setToast(""), 4500);
  }
  useEffect(() => {
    setMenu(false);
  }, [route, visit]);
  useEffect(() => {
    if (!current) return;
    let active = true;
    api("notes/" + current.id, { opened: true })
      .then(() => {
        if (active)
          setState((prev) => prev && { ...prev, lastNote: current.id });
      })
      .catch(() => {
        if (active) notify("Couldn’t save your reading position.");
      });
    return () => {
      active = false;
    };
  }, [current?.id]);
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (
        (e.metaKey || e.ctrlKey) &&
        e.key.toLowerCase() === "k" &&
        !document.querySelector("dialog[open], .reading")
      ) {
        e.preventDefault();
        search.current?.focus();
        search.current?.select();
      }
      if (e.key === "Escape") setMenu(false);
    };
    window.addEventListener("keydown", key);
    const ctrl = new AbortController();
    loadState(ctrl.signal)
      .then(setState)
      .catch((e) => {
        if (!ctrl.signal.aborted) setError(e.message);
      });
    return () => {
      ctrl.abort();
      window.removeEventListener("keydown", key);
    };
  }, []);
  useEffect(() => {
    if (!state) return;
    const refresh = async () => {
      if (!lock.current && !document.hidden)
        try {
          const fresh = await loadState();
          if (!lock.current) setState(fresh);
        } catch {
          notify("Lost the local connection. Check the server.");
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
      const fresh = await loadState();
      setState(fresh);
      if (url === "sessions") go("quiz/" + result.id + "/0");
      if (url === "coach/attempts") go("coach/" + result.id);
      if (url === "refresh" && fresh.guideError) notify(fresh.guideError);
      else if (message) notify(message);
      return true;
    } catch (e) {
      // The guide catalog can refresh independently even when the vault scan fails.
      if (url === "refresh" || url.startsWith("coach/"))
        await loadState()
          .then(setState)
          .catch(() => {});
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
        <title>Study Coach · AWS GenAI</title>
        {error ? (
          <>
            <h2>{t.serverUnavailable}</h2>
            <p>{error}</p>
            <button className="primary" onClick={() => location.reload()}>
              {t.retry}
            </button>
          </>
        ) : (
          <>
            <RefreshCw className="animate-spin" />
            {t.loadingLibrary}
          </>
        )}
      </main>
    );
  function openNote(title: string, section?: string) {
    const n = lookup(state!, title);
    if (!n) {
      notify("This note is unavailable. Check the library.");
      return;
    }
    read({ id: n.id, section });
  }
  function start(ids: string[], label: string) {
    if (ids.length) void mutate("sessions", { ids, label });
    else notify("No questions are available for this selection.");
  }
  const active = state.history.find((s) => s.id === id);
  const independent =
    page === "coach" &&
    state.coach?.attempts.some(
      (a) => a.id === id && a.kind === "check" && !a.ended,
    );
  const sessionOrigin = page === "quiz" && !!id;
  const backPage =
    sessionOrigin && active
      ? active.items[Number(step)]
        ? "question"
        : "results"
      : sessionOrigin || !t.pages[page]
        ? "library"
        : page;
  const backLabel =
    backPage === "question" && active
      ? t.question + " " + (Number(step) + 1) + "/" + active.items.length
      : backPage === "results"
        ? t.results
        : t.pages[backPage];
  const today = new Date().toLocaleDateString(t.locale, {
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
        read,
        start,
        post: (url, data = {}, message) => mutate(url, data, message),
      }}
    >
      <title>
        {(current?.title || t.pages[page] || t.pages.today) + " · Study Coach"}
      </title>
      <div
        className="shell"
        hidden={!!visit}
        onClick={(event) => {
          if (
            event.defaultPrevented ||
            event.metaKey ||
            event.ctrlKey ||
            event.shiftKey ||
            event.altKey ||
            event.button
          )
            return;
          const link = (event.target as Element).closest<HTMLAnchorElement>(
            'a[href^="#"]',
          );
          if (link) {
            event.preventDefault();
            go(link.hash.slice(1));
          }
        }}
      >
        {menu && (
          <button
            aria-label={t.closeMenu}
            className="shade"
            onClick={() => setMenu(false)}
          />
        )}
        <aside className={menu ? "visible" : ""}>
          <a className="brand" href="#today" onClick={() => setMenu(false)}>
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
                <p className="eyebrow">{i ? t.practice : t.study}</p>
                {group.map(({ key, Icon }) => (
                  <a
                    key={key}
                    href={"#" + key}
                    aria-current={
                      (inGuides || inLessons || page === "tutor"
                        ? "library"
                        : page === "coach"
                          ? "quiz"
                          : page) === key
                        ? "page"
                        : undefined
                    }
                    onClick={() => setMenu(false)}
                  >
                    <Icon />
                    {t.pages[key]}
                    {key === "library" && (
                      <span className="count">{state.notes.length}</span>
                    )}
                  </a>
                ))}
              </div>
            ))}
          </nav>
          <div className="foot">
            <a
              href="#settings"
              aria-current={page === "settings" ? "page" : undefined}
              onClick={() => setMenu(false)}
            >
              <Settings />
              {t.pages.settings}
            </a>
            <div className="vault">
              <div>
                <strong>
                  <i className={state.error ? "offline" : ""} />
                  {t.vault}
                </strong>
                <small>
                  {state.error
                    ? t.setupNeeded
                    : t.localNotes(state.notes.filter((n) => !n.lesson).length)}
                </small>
              </div>
              <button
                title={t.refreshLibrary}
                aria-label={t.refreshLibrary}
                className="icon"
                disabled={busy}
                onClick={() => mutate("refresh", {}, "Library refreshed")}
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
              aria-label={t.openMenu}
              onClick={() => setMenu(true)}
            >
              <Menu />
            </button>
            <div className="heading">
              <h1>
                {independent
                  ? "Independent check"
                  : inGuides || inLessons
                    ? t.pages.library
                    : t.pages[page] || t.pages.today}
              </h1>
              {page === "today" && <p>{today}</p>}
            </div>
            {!independent && (
              <label className="search">
                <Search size={18} />
                <input
                  ref={search}
                  type="search"
                  maxLength={250}
                  placeholder={searchLabel + "..."}
                  aria-label={searchLabel}
                  value={query}
                  onChange={(e) => {
                    setQuery(e.target.value);
                    go(searchPage);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") go(searchPage);
                  }}
                />
                <kbd>⌘ K</kbd>
              </label>
            )}
          </header>
          {state.demo && (
            <p className="notice">
              Demo · Synthetic notes · Temporary progress · Bedrock disabled
            </p>
          )}
          {state.error && page !== "settings" && (
            <a href="#settings" className="notice">
              {t.setupVault} <ArrowRight size={16} />
            </a>
          )}
          {tutorRoute && (
            <div hidden={page !== "tutor"}>
              <Tutor
                key={tutorRoute}
                initial={tutorRoute.split("/")[1]}
                from={origin.from}
              />
            </div>
          )}
          {page === "tutor" ? null : page === "coach" && id ? (
            <Exercise key={id} id={id} />
          ) : page === "quiz" && active ? (
            <Run key={active.id + step} session={active} index={Number(step)} />
          ) : page === "quiz" ? (
            <Quiz />
          ) : page === "history" ? (
            <HistoryPage />
          ) : page === "flashcards" ? (
            <Cards key={id} preset={id} />
          ) : page === "path" ? (
            <Path key={id} initial={id} />
          ) : comparing ? (
            <div className="stack">
              <LibraryTabs page={page} />
              {comparison ? (
                <ComparisonPage
                  key={comparison.slug}
                  item={comparison}
                  hub="#comparisons"
                  showTitle
                  practice={(key, label) => (
                    <button
                      className="secondary"
                      key={key}
                      disabled={
                        busy || !state.questions.some((q) => q.id === key)
                      }
                      onClick={() =>
                        start([key], comparison.choices.join(" vs "))
                      }
                    >
                      {label} <ArrowRight size={16} />
                    </button>
                  )}
                />
              ) : (
                <ComparisonHub
                  items={comparisons}
                  query={query}
                  path={(slug) => "#comparisons/" + slug}
                />
              )}
            </div>
          ) : page === "library" || inGuides || inLessons ? (
            <div className="stack">
              <LibraryTabs page={page} />
              {inLessons ? (
                <Lessons query={query} />
              ) : !inGuides ? (
                <Library
                  query={query}
                  filters={filters}
                  setFilters={setFilters}
                />
              ) : id && !guidePhase ? (
                <GuideCard
                  key={id}
                  id={id}
                  skill={step}
                  replaceCase={replaceGuideCase}
                  from={origin.from}
                />
              ) : (
                <GuideList
                  key={route}
                  phase={guidePhase}
                  practiceSet={Number(series) || 1}
                  query={query}
                  clear={() => setQuery("")}
                />
              )}
            </div>
          ) : page === "settings" ? (
            <Preferences />
          ) : page === "statistics" ? (
            <Stats />
          ) : (
            <Home />
          )}
        </main>
      </div>
      {visit &&
        (current ? (
          <ReaderPage
            note={current}
            visit={visit}
            backPage={backPage}
            backLabel={backLabel}
            previous={!!visit.depth && (visit.depth > 1 || !!origin.standalone)}
            close={sessionOrigin && !active ? () => go("library") : exitReader}
          />
        ) : (
          <main className="loading">
            <h1>{t.noteUnavailable}</h1>
            <p>{t.removedNote}</p>
            <button className="primary" onClick={() => go("library")}>
              {t.backLibrary}
            </button>
          </main>
        ))}
      {toast && (
        <button role="status" className="toast" onClick={() => setToast("")}>
          {toast}
          <X size={15} />
        </button>
      )}
    </Coach.Provider>
  );
}
