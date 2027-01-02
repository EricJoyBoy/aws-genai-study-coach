import type { ReactNode } from "react";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Braces,
  ChevronRight,
  Coins,
  Database,
  FileCheck2,
  GitBranch,
  Lightbulb,
  Network,
  Search,
  ShieldCheck,
} from "lucide-react";
import type { Comparison } from "./comparisons";

const topics = [
  [Braces, 0],
  [Network, 1],
  [Search, 2],
  [GitBranch, 3],
  [Database, 1],
  [ShieldCheck, 2],
  [FileCheck2, 4],
  [Coins, 3],
] as const;

export function ComparisonHub({
  items,
  path,
  query = "",
}: {
  items: Comparison[];
  path: (slug: string) => string;
  query?: string;
}) {
  const tokens = query.toLowerCase().trim().split(/\s+/);
  const matches = items.filter((item) => {
    const terms = [
      item.topic,
      ...item.choices,
      item.summary,
      ...item.rows.flat(),
    ]
      .join(" ")
      .toLowerCase();
    return tokens.every((token) => terms.includes(token));
  });
  return (
    <div className="stack comparison-hub">
      <div className="section-title">
        <h2>Which approach fits?</h2>
        <span className="quiet">
          {matches.length} comparisons · Two cases each
        </span>
      </div>
      <div className="compare-grid">
        {matches.map((item) => {
          const [Icon, color] = topics[items.indexOf(item)];
          return (
            <a
              className="panel pad compare-card"
              key={item.slug}
              href={path(item.slug)}
            >
              <div className="row-action">
                <span className={"tile d" + color}>
                  <Icon />
                </span>
                <span className="eyebrow">{item.topic}</span>
                <ChevronRight className="compare-chevron" size={18} />
              </div>
              <h3>
                {item.choices[0]} <span>vs</span> {item.choices[1]}
              </h3>
              <p>{item.summary}</p>
            </a>
          );
        })}
      </div>
      {!matches.length && (
        <p className="empty">
          No comparisons found. Try “search” or “inference”.
        </p>
      )}
    </div>
  );
}

export function ComparisonPage({
  item,
  hub,
  practice,
  showTitle = false,
}: {
  item: Comparison;
  hub: string;
  practice: (id: string, label: string) => ReactNode;
  showTitle?: boolean;
}) {
  return (
    <article className="stack comparison">
      <div className="section-title">
        <a className="link" href={hub}>
          <ArrowLeft size={16} /> Comparison Hub
        </a>
        <span className="tag">{item.topic}</span>
      </div>
      <section className="panel pad stack compact">
        {showTitle && <h2>{item.choices.join(" vs ")}</h2>}
        <p>{item.summary}</p>
        <table className="comparison-matrix">
          <caption>Choose a column to highlight the differences.</caption>
          <thead>
            <tr>
              <th scope="col">Decision</th>
              {item.choices.map((choice, i) => (
                <th key={choice} scope="col">
                  <label>
                    <input
                      name="highlight"
                      type="radio"
                      value={i}
                      defaultChecked={i === 0}
                    />
                    {choice}
                  </label>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {item.rows.map(([heading, left, right]) => (
              <tr key={heading}>
                <th scope="row">{heading}</th>
                <td>{left}</td>
                <td>{right}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <div className="compare-tip">
          <Lightbulb size={18} />
          {item.caution}
        </div>
      </section>
      <section className="panel pad stack compact">
        <h2>What changed?</h2>
        <p>
          Pick a case and decide which approach fits before revealing the
          answer.
        </p>
        <fieldset className="compare-cases">
          <legend className="visually-hidden">Choose a scenario</legend>
          {item.cases.map((c, i) => (
            <label key={c.label}>
              <input
                type="radio"
                name="scenario"
                value={i}
                defaultChecked={!i}
              />
              {c.label}
            </label>
          ))}
          {item.cases.map((c, i) => (
            <div className="compare-scenario" key={c.prompt} data-case={i}>
              <p>{c.prompt}</p>
              <details>
                <summary>Show decision</summary>
                <h3>{item.choices[c.answer]}</h3>
                <p>{c.why}</p>
                <ol className="compare-flow" aria-label="Decision diagram">
                  {c.flow.map((step, j) => (
                    <li key={step}>
                      {j > 0 && <ArrowRight size={17} aria-hidden />}
                      <span>{step}</span>
                    </li>
                  ))}
                </ol>
              </details>
            </div>
          ))}
        </fieldset>
      </section>
      <section className="panel pad stack compact">
        <h2>Practice this decision</h2>
        <div className="filters">
          {item.practice.map(([id, label]) => practice(id, label))}
        </div>
        <div className="filters compare-sources">
          <strong>AWS references</strong>
          {item.sources.map(([label, url]) => (
            <a
              key={url}
              className="link"
              href={url}
              target="_blank"
              rel="noreferrer"
            >
              <BookOpen size={15} />
              {label}
            </a>
          ))}
        </div>
      </section>
    </article>
  );
}
