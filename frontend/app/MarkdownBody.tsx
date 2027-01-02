import type { Root as HastRoot, Element } from "hast";
import type { Root, RootContent, Parent } from "mdast";
import { memo, useMemo } from "react";
import Markdown, { type Components } from "react-markdown";
import remarkGfm from "remark-gfm";
import { CodeBlock } from "./CodeBlock";
import { t } from "./messages";
import { DocumentData, LinkRef } from "./model";

// Operate on text nodes after GFM has parsed code, escaped table separators and links.
function obsidian() {
  function transform(parent: Parent) {
    const children: RootContent[] = [];
    for (const child of parent.children) {
      if (
        "children" in child &&
        child.type !== "link" &&
        child.type !== "linkReference"
      )
        transform(child);
      if (child.type !== "text") {
        children.push(child);
        continue;
      }
      const text = child.value;
      let start = 0;
      if (parent.type === "paragraph" && !children.length) {
        const marker = text.match(/^\[!(\w+)\]\s*/);
        if (marker) {
          children.push({
            type: "strong",
            children: [
              { type: "text", value: marker[1].toUpperCase() + " · " },
            ],
          });
          start = marker[0].length;
        }
      }
      for (const m of text.matchAll(
        /!?\[\[([^\]\n|]+)(?:\|([^\]\n]*))?\]\]/g,
      )) {
        const raw = m[1].trim();
        if (m.index > start)
          children.push({ type: "text", value: text.slice(start, m.index) });
        children.push({
          type: "link",
          url: "#",
          data: { hProperties: { "data-wiki": raw } },
          children: [{ type: "text", value: m[2] || raw }],
        });
        start = m.index + m[0].length;
      }
      if (start < text.length)
        children.push({ type: "text", value: text.slice(start) });
    }
    parent.children = children;
  }
  return (root: Root) => transform(root);
}

function lineNumbers() {
  function tag(parent: HastRoot | Element) {
    for (const el of parent.children) {
      if (el.type !== "element") continue;
      if (
        /^(h[1-6]|p|tr|li|blockquote|ul|ol)$/.test(el.tagName) &&
        el.position
      ) {
        el.properties["data-line"] = el.position.start.line;
        el.properties["data-end"] = el.position.end.line;
      }
      tag(el);
    }
  }
  return (root: HastRoot) => tag(root);
}

function linkKey(raw: string, wiki: boolean) {
  try {
    return (wiki ? "w" : "m") + decodeURIComponent(raw).normalize();
  } catch {
    return (wiki ? "w" : "m") + raw;
  }
}

export const MarkdownBody = memo(function MarkdownBody({
  data,
  follow,
}: {
  data: DocumentData;
  follow: (ref: LinkRef) => void;
}) {
  const components = useMemo<Components>(() => {
    const resolved = new Map(
      data.links.map((ref) => [linkKey(ref.raw, ref.wiki), ref]),
    );
    return {
      pre: CodeBlock,
      img: ({ alt }) => <span>{alt}</span>,
      a: ({ node, href, children }) => {
        const wiki = node?.properties["data-wiki"];
        if (typeof wiki !== "string" && href && /^https?:\/\//i.test(href))
          return (
            <a target="_blank" rel="noopener noreferrer" href={href}>
              {children}
            </a>
          );
        const ref =
          typeof wiki === "string"
            ? resolved.get(linkKey(wiki, true))
            : href && resolved.get(linkKey(href, false));
        if (!ref) return <span>{children}</span>;
        return (
          <button
            className={"wiki " + ref.status}
            onClick={() => follow(ref)}
            title={
              ref.status === "ok"
                ? ref.label
                : t.checkDestination + " · " + ref.label
            }
          >
            {children}
          </button>
        );
      },
    };
  }, [data, follow]);
  return (
    <Markdown
      skipHtml
      remarkPlugins={[remarkGfm, obsidian]}
      rehypePlugins={[lineNumbers]}
      components={components}
    >
      {data.body
        .split("\n")
        .map((line, i) => data.tableFixes[i] ?? line)
        .join("\n")}
    </Markdown>
  );
});
