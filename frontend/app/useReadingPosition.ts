import { useLayoutEffect, useRef, useState } from "react";
import { DocumentData, Heading } from "./model";
import { readLocal, storeLocal, Visit } from "./navigation";

type Position = { top: number; section: string; offset: number; width: number };
const slug = (s: string) =>
  s
    .normalize()
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, "-")
    .replace(/^-|-$/g, "");

function targetLine(article: HTMLElement, line: number) {
  const blocks = Array.from(
    article.querySelectorAll<HTMLElement>("[data-line]"),
  );
  return (
    blocks.findLast((b) => Number(b.dataset.line) === line) ||
    blocks.findLast(
      (b) => Number(b.dataset.line) < line && Number(b.dataset.end) >= line,
    )
  );
}

export function useReadingPosition(visit: Visit, data: DocumentData) {
  const scroller = useRef<HTMLDivElement>(null);
  const article = useRef<HTMLElement>(null);
  const progress = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState<Heading>();
  const [missing, setMissing] = useState(false);

  useLayoutEffect(() => {
    const box = scroller.current!;
    const content = article.current!;
    const headings = data.headings.flatMap((h) => {
      const node = content.querySelector<HTMLElement>(
        "h" + h.level + '[data-line="' + h.line + '"]',
      );
      return node ? [{ h, node }] : [];
    });
    const section = visit.section;
    const requested =
      section &&
      (headings.find((x) => x.h.id === section) ||
        headings.find((x) => x.h.title === section) ||
        headings.find((x) => x.h.id === slug(section)));
    const line = visit.line ? targetLine(content, visit.line) : undefined;
    const target = line || (requested && requested.node) || undefined;
    const gap = (el: HTMLElement) =>
      el.getBoundingClientRect().top - box.getBoundingClientRect().top;
    const storage = "reading:" + visit.key;
    const last = "position:" + visit.id;
    const saved =
      readLocal<Position | null>(storage, null, true) ||
      (visit.resume ? readLocal<Position | null>(last, null) : null);
    let pinned = saved?.section || (requested && requested.h.id);
    let previousTop = -1;
    let frame = 0;
    let disposed = false;

    function update() {
      const max = box.scrollHeight - box.clientHeight;
      if (progress.current)
        progress.current.style.width =
          (max > 0 ? (100 * box.scrollTop) / max : 100) + "%";
      if (Math.abs(box.scrollTop - previousTop) > 2) pinned = undefined;
      const selected =
        (pinned && headings.find((x) => x.h.id === pinned)) ||
        headings.findLast((x) => gap(x.node) < 52) ||
        headings[0];
      setActive(selected?.h);
      const position = {
        top: box.scrollTop,
        width: content.clientWidth,
        section: selected?.h.id || "",
        offset: selected ? gap(selected.node) : 0,
      };
      storeLocal(storage, position, true);
      storeLocal(last, position);
    }
    function onScroll() {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(update);
    }
    function restore() {
      if (disposed) return;
      const stored = saved && headings.find((x) => x.h.id === saved.section);
      const focus = stored?.node || target || headings[0]?.node || content;
      if (saved && stored) {
        box.scrollTop =
          saved.width === content.clientWidth
            ? saved.top
            : box.scrollTop + gap(stored.node) - saved.offset;
      } else if (target) {
        const code = target.querySelector("pre");
        const delta =
          code && visit.line
            ? (visit.line - Number(target.dataset.line) - 1) *
              parseFloat(getComputedStyle(code).lineHeight)
            : 0;
        box.scrollTop = box.scrollTop + gap(target) - 24 + Math.max(0, delta);
        if (target.tagName === "TR") {
          const table = target.closest("table");
          if (table) table.scrollTop += gap(target) - 24;
        }
      } else box.scrollTop = saved?.top || 0;
      previousTop = box.scrollTop;
      focus.tabIndex = -1;
      focus.focus({ preventScroll: true });
      update();
    }
    setMissing(Boolean((section && !requested) || (visit.line && !line)));
    target?.classList.add("highlight");
    restore();
    if (document.fonts.status !== "loaded")
      void document.fonts.ready.then(restore);
    box.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("pagehide", update);
    return () => {
      disposed = true;
      cancelAnimationFrame(frame);
      target?.classList.remove("highlight");
      box.removeEventListener("scroll", onScroll);
      window.removeEventListener("pagehide", update);
    };
  }, [visit, data]);
  return { scroller, article, progress, active, missing };
}
