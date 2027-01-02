import type { Element } from "hast";
import { t } from "./messages";
import { ReactNode, useEffect, useRef, useState } from "react";
import { Check, Copy, WrapText } from "lucide-react";

const languages = new Map(
  Object.entries({
    python: "Python",
    py: "Python",
    json: "JSON",
    jsonl: "JSONL",
    sql: "SQL",
    bash: "Bash",
    sh: "Shell",
    xml: "XML",
    typescript: "TypeScript",
    ts: "TypeScript",
    javascript: "JavaScript",
    js: "JavaScript",
  }),
);

export function CopyButton({
  value,
  label,
  onFailure,
}: {
  value: string;
  label?: string;
  onFailure?: () => void;
}) {
  const [status, setStatus] = useState<"ok" | "error" | "idle">("idle");
  useEffect(() => {
    if (status === "idle") return;
    const timer = setTimeout(
      () => setStatus("idle"),
      status === "ok" ? 2200 : 6500,
    );
    return () => clearTimeout(timer);
  }, [status]);
  async function copy() {
    try {
      await navigator.clipboard.writeText(value);
      setStatus("ok");
    } catch {
      setStatus("error");
      onFailure?.();
    }
  }
  return (
    <>
      <button className="copy-text" onClick={copy} aria-live="polite">
        {status === "ok" ? <Check size={15} /> : <Copy size={15} />}
        {status === "ok" ? t.copied : (label ?? t.copy)}
      </button>
      {status === "error" && (
        <span role="status" className="copy-error">
          {onFailure ? (
            t.selectedText
          ) : (
            <>
              {t.manualCopy}{" "}
              <input
                readOnly
                aria-label={t.copyTarget}
                value={value}
                onFocus={(e) => e.currentTarget.select()}
              />
            </>
          )}
        </span>
      )}
    </>
  );
}

export function CodeBlock({ node }: { node?: Element }) {
  const code = node?.children[0];
  const child = code?.type === "element" ? code.children[0] : undefined;
  const language =
    code?.type === "element"
      ? String(code.properties.className || "")
          .replace(/^language-/, "")
          .toLowerCase()
      : "";
  const text = child?.type === "text" ? child.value : "";
  const ref = useRef<HTMLElement>(null);
  const [wrap, setWrap] = useState(false);
  const [colored, setColored] = useState<ReactNode>();
  useEffect(() => {
    if (!languages.has(language) || text.length > 100000) return;
    let active = true;
    import("./syntax")
      .then(({ highlight }) => {
        if (active) setColored(highlight(language, text));
      })
      .catch(() => {
        /* Keep the plain, copyable block. */
      });
    return () => {
      active = false;
    };
  }, [language, text]);
  return (
    <div
      className="code-frame"
      data-line={node?.position?.start.line}
      data-end={node?.position?.end.line}
    >
      <div className="code-tools">
        <strong>{languages.get(language) || t.plainText}</strong>
        {languages.has(language) && (
          <button aria-pressed={wrap} onClick={() => setWrap(!wrap)}>
            <WrapText size={16} /> {t.wrap}
          </button>
        )}
        <CopyButton
          value={text}
          onFailure={() => {
            if (ref.current)
              window.getSelection()?.selectAllChildren(ref.current);
          }}
        />
      </div>
      <pre tabIndex={0} className={wrap ? "wrapped" : undefined}>
        <code
          ref={ref}
          onCopy={(event) => {
            const selection = window.getSelection();
            if (
              selection?.rangeCount &&
              selection.getRangeAt(0).toString() === text
            ) {
              event.preventDefault();
              event.clipboardData.setData("text/plain", text);
            }
          }}
        >
          {colored ?? text}
        </code>
      </pre>
    </div>
  );
}
