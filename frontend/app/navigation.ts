import { useCallback, useEffect, useState } from "react";

export type Filters = {
  category: string;
  domain: string;
  read: string;
  sources: string;
};
export const emptyFilters: Filters = {
  category: "",
  domain: "",
  read: "",
  sources: "",
};
export type Destination = {
  id: string;
  section?: string;
  line?: number;
  resume?: boolean;
};
export type Visit = Destination & { key: string; depth: number };
type Origin = {
  path: string;
  from?: string;
  standalone?: boolean;
  query?: string;
  filters?: Filters;
  scroll?: number;
  focus?: string;
};
type Entry = { origin: Origin; visit?: Visit };
const searchable = (path: string) =>
  ["library", "lessons", "guides", "comparisons"].includes(path) ||
  path.startsWith("guides/phase/");

// Keep in-progress choices with the browser entry, never in the progress database.
export function useEntryState<T>(key: string, initial: T) {
  const [value, setValue] = useState<T>(
    () => history.state?.view?.[key] ?? initial,
  );
  function update(next: T) {
    const view = { ...history.state?.view, [key]: next };
    history.replaceState({ ...history.state, view }, "");
    setValue(next);
  }
  return [value, update] as const;
}

export function readLocal<T>(key: string, fallback: T, tab = false): T {
  try {
    return (
      JSON.parse(
        (tab ? sessionStorage : localStorage).getItem(key) || "null",
      ) ?? fallback
    );
  } catch {
    return fallback;
  }
}
export function storeLocal(key: string, value: unknown, tab = false) {
  try {
    (tab ? sessionStorage : localStorage).setItem(key, JSON.stringify(value));
  } catch {
    // Private mode and storage quotas must never prevent navigation.
  }
}

export function notePath({ id, section, line }: Destination) {
  return (
    "library/" +
    id +
    (section || line ? "/" + encodeURIComponent(section || "") : "") +
    (line ? "/L" + line : "")
  );
}

// Keep bookmarks and the reader's saved return destination from older releases.
const legacyPages = new Map([
  ["oggi", "today"],
  ["percorso", "path"],
  ["libreria", "library"],
  ["flashcard", "flashcards"],
  ["storico", "history"],
  ["statistiche", "statistics"],
  ["impostazioni", "settings"],
]);
function currentPath(path: string) {
  return path.replace(/^[^/]+/, (page) => legacyPages.get(page) ?? page);
}

function currentEntry(path: string): Entry {
  const saved = history.state?.coach as Entry | undefined;
  if (
    saved &&
    path ===
      (saved.visit ? notePath(saved.visit) : currentPath(saved.origin.path))
  )
    return {
      ...saved,
      origin: { ...saved.origin, path: currentPath(saved.origin.path) },
    };
  const [page, id, encoded, line] = path.split("/");
  if (page !== "library" || !id) return { origin: { path } };
  let section = "";
  try {
    section = decodeURIComponent(encoded || "");
  } catch {
    /* Invalid fragment. */
  }
  return {
    origin: { path: "library", standalone: true },
    visit: {
      id,
      section,
      line: /^L\d+$/.test(line) ? Number(line.slice(1)) : undefined,
      key: crypto.randomUUID(),
      depth: 0,
    },
  };
}

export function useNavigation(ready: boolean) {
  const [entry, setEntry] = useState<Entry>({ origin: { path: "today" } });
  const [query, setQuery] = useState("");
  const [filters, setFilters] = useState(emptyFilters);
  const { origin, visit } = entry;

  useEffect(() => {
    const original = history.scrollRestoration;
    history.scrollRestoration = "manual";
    function sync() {
      const url = new URL(location.href);
      const path = currentPath(url.hash.slice(1));
      const current = currentEntry(path || "today");
      if (url.searchParams.has("lang")) url.searchParams.delete("lang");
      if (path) url.hash = path;
      // Register direct hash links too, so the router retains the correct return URL.
      if (url.href !== location.href || (path && !history.state?.coach))
        history.replaceState(
          { view: history.state?.view, coach: current },
          "",
          url,
        );
      setEntry(current);
      setQuery(current.origin.query || "");
      setFilters(current.origin.filters || emptyFilters);
    }
    sync();
    window.addEventListener("popstate", sync);
    window.addEventListener("hashchange", sync);
    return () => {
      history.scrollRestoration = original;
      window.removeEventListener("popstate", sync);
      window.removeEventListener("hashchange", sync);
    };
  }, []);

  useEffect(() => {
    if (!ready || visit) return;
    function restore() {
      const trigger = origin.focus && document.getElementById(origin.focus);
      if (trigger) trigger.focus({ preventScroll: true });
      window.scrollTo(0, origin.scroll ?? 0);
    }
    restore();
    // FTS results can arrive after a reload.
    if (!origin.focus || document.getElementById(origin.focus)) return;
    const observer = new MutationObserver(() => {
      if (document.getElementById(origin.focus!)) {
        observer.disconnect();
        restore();
      }
    });
    observer.observe(document.body, { childList: true, subtree: true });
    const timer = setTimeout(() => observer.disconnect(), 2000);
    return () => {
      observer.disconnect();
      clearTimeout(timer);
    };
  }, [entry, ready, visit, origin]);

  useEffect(() => {
    if (visit || !searchable(origin.path)) return;
    history.replaceState(
      {
        ...history.state,
        coach: { origin: { ...origin, query, filters } },
      },
      "",
    );
  }, [origin, visit, query, filters]);

  const remember = useCallback(() => {
    if (visit) return origin;
    const base = {
      ...origin,
      scroll: window.scrollY,
      focus: document.activeElement?.id,
      query,
      filters,
    };
    history.replaceState(
      { view: history.state?.view, coach: { origin: base } },
      "",
      origin.path === "today" && !location.hash
        ? location.href
        : "#" + origin.path,
    );
    return base;
  }, [origin, visit, query, filters]);

  function go(path: string) {
    if (!visit && path === origin.path) return;
    remember();
    const next = { origin: { path, from: visit ? "reader" : origin.path } };
    history.pushState({ coach: next }, "", "#" + path);
    if (!searchable(path)) setQuery("");
    setFilters(emptyFilters);
    setEntry(next);
  }
  function replaceGuideCase(path: string) {
    const next = {
      origin: {
        ...origin,
        path,
        scroll: window.scrollY,
        focus: document.activeElement?.id,
      },
    };
    history.replaceState(
      { coach: next, view: history.state?.view },
      "",
      "#" + path,
    );
    setEntry(next);
  }
  const read = useCallback(
    (dest: Destination) => {
      const next = {
        origin: remember(),
        visit: {
          ...dest,
          depth: (visit?.depth || 0) + 1,
          key: crypto.randomUUID(),
        },
      };
      history.pushState(
        { view: history.state?.view, coach: next },
        "",
        "#" + notePath(dest),
      );
      setEntry(next);
    },
    [remember, visit],
  );
  function exitReader() {
    if (!origin.standalone && visit?.depth && history.length > visit.depth)
      history.go(-visit.depth);
    else go("library");
  }
  return {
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
  };
}
