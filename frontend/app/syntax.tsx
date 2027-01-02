import type { RootContent } from "hast";
import type { ReactNode } from "react";
import { createLowlight } from "lowlight";
import python from "highlight.js/lib/languages/python";
import json from "highlight.js/lib/languages/json";
import sql from "highlight.js/lib/languages/sql";
import bash from "highlight.js/lib/languages/bash";
import xml from "highlight.js/lib/languages/xml";
import typescript from "highlight.js/lib/languages/typescript";
import javascript from "highlight.js/lib/languages/javascript";

const colors = createLowlight({
  python,
  json,
  sql,
  bash,
  xml,
  typescript,
  javascript,
});

// Render only text and spans. Code from a vault is never injected as markup.
function render(token: RootContent, index: number): ReactNode {
  if (token.type === "text") return token.value;
  if (token.type !== "element") return null;
  const classes = token.properties.className;
  return (
    <span
      key={index}
      className={Array.isArray(classes) ? classes.join(" ") : ""}
    >
      {token.children.map(render)}
    </span>
  );
}
export function highlight(language: string, text: string) {
  return colors
    .highlight(language === "jsonl" ? "json" : language, text)
    .children.map(render);
}
