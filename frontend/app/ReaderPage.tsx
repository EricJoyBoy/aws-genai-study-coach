import {
  ReactNode,
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import {
  ArrowLeft,
  BookOpen,
  Check,
  ChevronLeft,
  FileText,
  ListTree,
  Moon,
  PanelRight,
  Sun,
  Type,
  X,
  Link2,
  Minus,
  Plus,
  ArrowRight,
} from "lucide-react";
import { api, DocumentData, LinkRef, Note, useCoach } from "./model";
import { Favorite, LessonPractice } from "./library";
import { t } from "./messages";
import { CopyButton } from "./CodeBlock";
import { SourcesPanel } from "./SourcesPanel";
import { MarkdownBody } from "./MarkdownBody";
import { notePath, readLocal, storeLocal, Visit } from "./navigation";
import { useReadingPosition } from "./useReadingPosition";

type Props = {
  note: Note;
  visit: Visit;
  backPage: string;
  backLabel: string;
  previous: boolean;
  close: () => void;
};
type Drawer = "index" | "sources" | "settings";

function Sheet({
  title,
  close,
  children,
}: {
  title: string;
  close: () => void;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useLayoutEffect(() => {
    const dialog = ref.current!;
    dialog.showModal();
    return () => dialog.close();
  }, []);
  const dismiss = () => {
    ref.current?.close();
    close();
  };
  return (
    <dialog
      aria-label={title}
      className="reader-sheet"
      ref={ref}
      onCancel={(e) => {
        e.preventDefault();
        dismiss();
      }}
      onClick={(e) => {
        if (e.target === ref.current) dismiss();
      }}
    >
      <div>
        <div className="section-title">
          <h2>{title}</h2>
          <button className="icon" aria-label={t.closePanel} onClick={dismiss}>
            <X size={20} />
          </button>
        </div>
        {children}
      </div>
    </dialog>
  );
}

function Reader({
  note,
  visit,
  backPage,
  backLabel,
  previous,
  close,
  data,
}: Props & { data: DocumentData }) {
  const returnText = t.returnTo(backPage, backLabel);
  const { busy, post, read, go } = useCoach();
  const [opened, setOpened] = useState<{ key: string; panel: Drawer }>();
  const drawer = opened?.key === visit.key ? opened.panel : undefined;
  const [problem, setProblem] = useState<LinkRef>();
  const [options, setOptions] = useState(() =>
    readLocal("reader-options", {
      dark: false,
      size: 16,
      index: true,
      sources: true,
    }),
  );
  const [compact, setCompact] = useState(
    () => window.matchMedia("(max-width: 1030px)").matches,
  );
  const { scroller, article, progress, active, missing } = useReadingPosition(
    visit,
    data,
  );
  const outline = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const media = window.matchMedia("(max-width: 1030px)");
    const change = () => {
      setCompact(media.matches);
      setOpened(undefined);
    };
    media.addEventListener("change", change);
    return () => media.removeEventListener("change", change);
  }, []);
  useEffect(() => storeLocal("reader-options", options), [options]);
  useEffect(() => {
    setOpened(undefined);
    setProblem(undefined);
  }, [visit]);
  useEffect(() => {
    const key = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !document.querySelector("dialog[open]")) {
        event.preventDefault();
        close();
      }
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [close]);
  useEffect(() => {
    const el = outline.current?.querySelector('[aria-current="location"]');
    if (el) el.scrollIntoView({ block: "nearest" });
  }, [active, drawer, options.index]);

  function toggle(panel: Drawer) {
    if (compact || panel === "settings") setOpened({ key: visit.key, panel });
    else setOptions({ ...options, [panel]: !options[panel] });
  }
  const follow = useCallback(
    (ref: LinkRef) => {
      if (ref.status === "ok" && ref.target)
        read({ id: ref.target, section: ref.anchor });
      else {
        setOpened(undefined);
        setProblem(ref);
      }
    },
    [read],
  );
  const sourceCount = data.references.filter(
    (x) => x.anchor === active?.id,
  ).length;
  const index = (
    <div ref={outline} className="reader-index">
      <p className="rail-heading">
        <ListTree size={16} /> {t.inNote}
      </p>
      {data.headings.length ? (
        data.headings.map((h) => (
          <button
            key={h.id}
            lang="en"
            aria-current={active?.id === h.id ? "location" : undefined}
            style={{ paddingLeft: 14 + Math.max(0, h.level - 2) * 14 }}
            className={"depth-" + h.level}
            onClick={() => read({ id: note.id, section: h.id })}
          >
            {h.title}
            {data.references.some((x) => x.anchor === h.id) && (
              <Link2 aria-label={t.hasSources} size={14} />
            )}
          </button>
        ))
      ) : (
        <p className="quiet">{t.noHeadings}</p>
      )}
    </div>
  );
  const sources = (
    <SourcesPanel note={note} active={active} data={data} follow={follow} />
  );
  const settings = (
    <div className="reading-preferences">
      <div className="section-title">
        <strong>{t.textSize}</strong>
        <div>
          <button
            className="icon"
            aria-label={t.smaller}
            disabled={options.size <= 14}
            onClick={() => setOptions({ ...options, size: options.size - 1 })}
          >
            <Minus size={17} />
          </button>
          <span>{options.size} px</span>
          <button
            className="icon"
            aria-label={t.larger}
            disabled={options.size >= 22}
            onClick={() => setOptions({ ...options, size: options.size + 1 })}
          >
            <Plus size={17} />
          </button>
        </div>
      </div>
      <div className="section-title">
        <strong>{t.theme}</strong>
        <button
          className="secondary"
          onClick={() => setOptions({ ...options, dark: !options.dark })}
        >
          {options.dark ? <Sun size={16} /> : <Moon size={16} />}
          {options.dark ? t.light : t.dark}
        </button>
      </div>
      <div className="section-title">
        <strong>{t.position}</strong>
        <CopyButton
          label={t.copyLink}
          value={
            location.origin +
            location.pathname +
            "#" +
            notePath({ id: note.id, section: active?.id })
          }
        />
      </div>
      <button
        className="link"
        onClick={() =>
          setOptions({ size: 16, dark: false, index: true, sources: true })
        }
      >
        {t.resetPreferences}
      </button>
    </div>
  );

  return (
    <main className={"reading" + (options.dark ? " dark-reader" : "")}>
      <header className="reader-bar">
        <button
          aria-label={returnText}
          className="reader-return"
          onClick={close}
        >
          <ArrowLeft size={18} />
          {backLabel}
        </button>
        {previous && (
          <button
            className="icon"
            aria-label={t.back}
            title={t.back}
            onClick={() => history.back()}
          >
            <ChevronLeft size={19} />
          </button>
        )}
        <span className="reader-location">
          <BookOpen size={17} />
          <span>{note.title}</span>
        </span>
        <div className="reader-actions">
          <button
            className="icon"
            aria-label={t.panels.settings}
            title={t.panels.settings}
            onClick={() => toggle("settings")}
          >
            <Type size={18} />
          </button>
          <Favorite note={note} />
          <button
            className={"mark-read " + (note.read ? "is-read" : "")}
            disabled={busy}
            aria-pressed={note.read}
            onClick={() => post("notes/" + note.id, { read: !note.read })}
          >
            <Check size={16} />
            {note.read ? t.alreadyRead : t.markRead}
          </button>
        </div>
        <div className="reader-switches">
          <button
            aria-expanded={compact ? drawer === "index" : options.index}
            onClick={() => toggle("index")}
          >
            <ListTree size={17} />
            {t.contents}
          </button>
          <button
            aria-expanded={compact ? drawer === "sources" : options.sources}
            onClick={() => toggle("sources")}
          >
            <PanelRight size={17} />
            {t.sources}
            {sourceCount > 0 && <b>{sourceCount}</b>}
          </button>
        </div>
        <div className="reader-progress" ref={progress} />
      </header>
      <div className="reader-grid">
        {!compact && options.index && (
          <section aria-label={t.panels.index} className="left-rail">
            {index}
          </section>
        )}
        <div className="reading-scroll" ref={scroller}>
          <div className="reading-column">
            {missing && (
              <div role="status" className="notice">
                {t.positionMissing}
              </div>
            )}
            <div className="note-meta">
              <FileText size={14} />{" "}
              {note.lesson
                ? `Lesson ${note.lesson.number} · ${note.lesson.minutes} min`
                : t.categories[note.category] || note.category}
              {note.domains.length > 0 && (
                <span>{note.domains.map((d) => "D" + d).join(" · ")}</span>
              )}
            </div>
            {note.corrected && (
              <p className="edition-note">
                Study Coach corrections applied. The original vault file is
                unchanged.
              </p>
            )}
            <article
              ref={article}
              className="markdown"
              lang="en"
              style={{ fontSize: options.size }}
              aria-label={note.title}
            >
              {!data.headings.some((h) => h.level === 1) && (
                <h1>{note.title}</h1>
              )}
              {data.body.trim() ? (
                <MarkdownBody data={data} follow={follow} />
              ) : (
                <p>{t.emptyNote}</p>
              )}
            </article>
            {note.lesson && <LessonPractice note={note} />}
            <footer className="reader-end">
              <button className="link" onClick={close}>
                <ArrowLeft size={16} />
                {returnText}
              </button>
              {backPage !== "library" && (
                <button className="link" onClick={() => go("library")}>
                  {t.pages.library} <ArrowRight size={16} />
                </button>
              )}
            </footer>
          </div>
        </div>
        {!compact && options.sources && (
          <section aria-label={t.panels.sources} className="right-rail">
            {sources}
          </section>
        )}
      </div>
      {drawer && (
        <Sheet title={t.panels[drawer]} close={() => setOpened(undefined)}>
          {drawer === "index"
            ? index
            : drawer === "sources"
              ? sources
              : settings}
        </Sheet>
      )}
      {problem && (
        <Sheet
          title={t.problems[problem.status]}
          close={() => setProblem(undefined)}
        >
          <div className="stack compact">
            <p>{problem.label}</p>
            {problem.choices?.map((choice) => (
              <button
                key={choice.id + choice.anchor}
                className="secondary"
                onClick={() => read({ id: choice.id, section: choice.anchor })}
              >
                {choice.name}
                {choice.line && " · " + t.line + " " + choice.line}
              </button>
            ))}
            {problem.status === "section" && problem.target && (
              <button
                className="primary"
                onClick={() => read({ id: problem.target! })}
              >
                {t.openTop}
              </button>
            )}
            {problem.status === "missing" && (
              <button className="secondary" onClick={() => go("library")}>
                {t.goLibrary}
              </button>
            )}
          </div>
        </Sheet>
      )}
    </main>
  );
}

export function ReaderPage(props: Props) {
  const id = props.note.id;
  const [doc, setDoc] = useState<{ id: string; data?: DocumentData }>();
  const [attempt, retry] = useState(0);
  useEffect(() => {
    const controller = new AbortController();
    api<DocumentData>("notes/" + id, undefined, controller.signal)
      .then((data) => {
        if (!data.headings) throw new Error();
        if (!controller.signal.aborted) setDoc({ id, data });
      })
      .catch(() => {
        if (!controller.signal.aborted) setDoc({ id });
      });
    return () => controller.abort();
  }, [id, attempt]);
  if (doc?.id !== id)
    return (
      <main className="loading" role="status">
        {t.loadingNote}
      </main>
    );
  if (!doc.data)
    return (
      <main className="loading">
        <h2>{t.noteFailed}</h2>
        <p>{t.checkServer}</p>
        <button className="primary" onClick={() => retry(attempt + 1)}>
          {t.retry}
        </button>
        <button className="link" onClick={props.close}>
          {t.back}
        </button>
      </main>
    );
  return <Reader key={id} {...props} data={doc.data} />;
}
