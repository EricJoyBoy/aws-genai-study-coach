import type { ReactNode } from "react";
import {
  ArrowRight,
  BookOpen,
  Boxes,
  Check,
  ChevronRight,
  Clock3,
  Columns2,
  Gauge,
  Layers,
  ListChecks,
  Network,
  SearchCheck,
  ShieldCheck,
  Sparkles,
  Timer,
} from "lucide-react";
import type { Activity, recommend } from "./studyPlan";

type Recommendation = ReturnType<typeof recommend>;
export function Hero({
  rec,
  href,
  launch,
  disabled,
}: {
  rec: Recommendation;
  href?: string;
  launch?: () => void;
  disabled?: boolean;
}) {
  const { hero, remaining } = rec;
  const action = (
    <>
      <span data-action="">{hero.button}</span>
      <ArrowRight size={18} />
    </>
  );
  return (
    <section className="hero" aria-label="Next activity">
      <div className="eyebrow">
        <Sparkles size={16} />
        <span data-kicker="">{hero.kicker}</span>
      </div>
      <h2>{remaining ? hero.title : "Explore the library"}</h2>
      <p>
        <ListChecks size={17} />
        <b data-count="">{rec.count}</b>
        <span />
        <Clock3 size={16} />
        <b data-duration="">{remaining * 2} min</b>
      </p>
      {href ? (
        <a className="start" href={href}>
          {action}
        </a>
      ) : (
        <button onClick={launch} disabled={disabled}>
          {action}
        </button>
      )}
    </section>
  );
}

export function TimePicker({
  minutes,
  change,
  extended = false,
}: {
  minutes: number;
  change?: (value: number) => void;
  extended?: boolean;
}) {
  return (
    <label className="minutes" hidden={!change}>
      <Timer size={16} />
      <select
        aria-label="Study time today"
        {...(change
          ? {
              value: minutes,
              onChange: (e: React.ChangeEvent<HTMLSelectElement>) =>
                change(Number(e.target.value)),
            }
          : { defaultValue: minutes })}
      >
        {(extended ? [10, 15, 20, 30, 45] : [10, 15, 20]).map((n) => (
          <option key={n} value={n}>
            {n} min
          </option>
        ))}
      </select>
    </label>
  );
}
export function ActivityLabel({
  row,
  postponed = false,
}: {
  row: Activity;
  postponed?: boolean;
}) {
  const Icon =
    row.kind === "cards"
      ? Layers
      : row.kind === "read"
        ? BookOpen
        : row.kind === "related"
          ? Columns2
          : ListChecks;
  return (
    <>
      <span
        className={
          "tile " +
          (row.kind === "resume"
            ? "quiz"
            : row.kind === "related"
              ? "read"
              : row.kind)
        }
      >
        <Icon />
      </span>
      <span className="activity-label">
        <strong>{row.title}</strong>
        <small>
          {postponed ? "Postponed" : row.detail + " · " + row.minutes + " min"}
        </small>
      </span>
    </>
  );
}
export function PlanLink({ row, href }: { row: Activity; href: string }) {
  return (
    <a className="activity" data-kind={row.kind} href={href}>
      <div className="row-action">
        <ActivityLabel row={row} />
      </div>
      <ChevronRight className="quiet" size={17} />
    </a>
  );
}
export function DailyStatus({ label }: { label: string }) {
  return (
    <p className="day-status" role="status" hidden={!label}>
      <Check size={16} />
      <span>{label}</span>
    </p>
  );
}

export function Summary({
  rec,
  total,
  more,
  counts,
  footer,
}: {
  rec: Recommendation;
  total: number;
  more: ReactNode;
  counts: ReactNode;
  footer: ReactNode;
}) {
  const { objectives, accuracy } = rec.stats;
  const pct = Math.round((objectives.size / total) * 100);
  return (
    <section className="panel summary">
      <div className="section-title">
        <h2>Your progress</h2>
        {more}
      </div>
      <div className="summary-body">
        <div
          className="progress-ring"
          style={{
            background: "conic-gradient(var(--brand) " + pct + "%,#edeafb 0)",
          }}
        >
          <div>
            <b>{pct}%</b>
            <small>Coverage</small>
          </div>
        </div>
        <div className="legend">
          <p>
            <span />
            Objectives
            <strong>
              <b data-objectives="">{objectives.size}</b>
              <em> / {total}</em>
            </strong>
          </p>
          <p>
            <span />
            First-try accuracy
            <strong data-accuracy="">
              {accuracy === null ? "—" : accuracy + "%"}
            </strong>
          </p>
          <p>
            <span />
            <b data-session-label="">{rec.sessionLabel}</b>
            <strong data-session-score="">{rec.sessionValue}</strong>
          </p>
        </div>
      </div>
      <div className="study-counts">{counts}</div>
      {footer}
    </section>
  );
}

const icons = [Boxes, Network, ShieldCheck, Gauge, SearchCheck];
export function DomainIcon({ i }: { i: number }) {
  const Icon = icons[i];
  return (
    <span className={"tile d" + i}>
      <Icon size={21} />
    </span>
  );
}

export function Domains({
  rec,
  weights,
  path,
  domainPath,
}: {
  rec: Recommendation;
  weights: number[];
  path: string;
  domainPath: string;
}) {
  return (
    <section className="domain-block">
      <div className="section-title">
        <h2>Exam domains</h2>
        <a href={path} className="link">
          View study path <ArrowRight size={16} />
        </a>
      </div>
      <div className="domain-grid">
        {rec.stats.domains.map((d, i) => (
          <a key={d.name} href={domainPath + d.number} className="panel domain">
            <div className="section-title">
              <DomainIcon i={i} />
              <small>{weights[i]}% of exam</small>
            </div>
            <strong>{d.name}</strong>
            <small data-mastery={i}>{d.label}</small>
          </a>
        ))}
      </div>
      <p className="mastery-help">
        Domain mastery shows first-try accuracy after {rec.stats.threshold}{" "}
        different questions in a domain. Exam weights show how much each domain
        counts toward the exam.
      </p>
    </section>
  );
}
