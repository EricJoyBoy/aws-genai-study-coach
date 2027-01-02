import {
  ChevronRight,
  ArrowRight,
  BookOpen,
  BookMarked,
  FileCode2,
  ListFilter,
  Layers,
  X,
} from "lucide-react";
import { Guide, GuideBinding, useCoach, tasks } from "./model";
import { guidePath } from "./GuideCard";
import { t } from "./messages";
import { useEntryState } from "./navigation";

const all = { domain: "", task: "", skill: "", access: "" };

export function GuideList({
  query,
  phase,
  practiceSet,
  clear,
}: {
  query: string;
  phase: number;
  practiceSet: number;
  clear: () => void;
}) {
  const { state, start, busy } = useCoach();
  const [filters, set] = useEntryState("guideFilters", all);
  const [expanded, toggle] = useEntryState("guideExpanded", false);
  const { domain, task, skill, access } = filters;
  const filterCount = [domain, task, skill, access].filter(Boolean).length;
  const words = query.toLowerCase().trim().split(/\s+/);
  const allBindings = state.guides.flatMap((g) => g.bindings);
  const phases = [...new Set(allBindings.map((b) => b.phase || 1))].sort(
    (a, b) => a - b,
  );
  const phaseBindings = allBindings.filter((b) => (b.phase || 1) === phase);
  const sets = [...new Set(phaseBindings.map((b) => b.practiceSet ?? 1))].sort(
    (a, b) => a - b,
  );
  const inPhase = (b: GuideBinding) =>
    !phase ||
    ((b.phase || 1) === phase && (b.practiceSet ?? 1) === practiceSet);
  const bindings = allBindings.filter(inPhase);
  const topics = tasks.filter(
    (x) =>
      (!domain || x.id[0] === domain) && bindings.some((b) => b.task === x.id),
  );
  const skills = topics.flatMap((x) =>
    !task || x.id === task
      ? x.skills.filter((s) => bindings.some((b) => b.skill === s))
      : [],
  );
  const results = state.guides.flatMap((g) => {
    if (
      access === "cloud"
        ? !g.cloudCost
        : access === "open"
          ? g.account || g.access !== "free"
          : access && g.access !== access
    )
      return [];
    const text = [
      g.provider,
      g.italianReading && "CertUp Italian",
      t.guideKind[g.kind],
      t.language[g.language],
      new URL(g.url).hostname,
    ];
    const details = (b?: GuideBinding) => [
      b?.title ?? g.title,
      b?.summary ?? g.summary,
      b?.limitation ?? g.limitation,
      b?.decision ?? g.decision,
      b?.example ?? g.example,
      b?.skill,
      b?.note,
      b?.section,
    ];
    const matches = g.bindings.filter(
      (b) =>
        inPhase(b) &&
        (!domain || b.task[0] === domain) &&
        (!task || b.task === task) &&
        (!skill || b.skill === skill) &&
        words.every((word) =>
          [...text, ...details(b)].join(" ").toLowerCase().includes(word),
        ),
    );
    if (
      !matches.length &&
      (g.bindings.length ||
        phase ||
        domain ||
        task ||
        skill ||
        !words.every((word) =>
          [...text, ...details()].join(" ").toLowerCase().includes(word),
        ))
    )
      return [];
    // Prefer a specific note or skill when the title of a shared guide also matches.
    const specific = matches.filter((b) =>
      words.every((word) =>
        [
          b.skill,
          b.note,
          b.section,
          b.title,
          b.summary,
          b.limitation,
          b.decision,
          b.example,
        ]
          .join(" ")
          .toLowerCase()
          .includes(word),
      ),
    );
    return [{ guide: g, matches: specific.length ? specific : matches }];
  });
  if (phase) {
    results.sort((a, b) =>
      a.matches[0].skill.localeCompare(b.matches[0].skill, "en", {
        numeric: true,
      }),
    );
  }
  const available = results.flatMap(({ matches }) =>
    matches.filter((b) => b.available),
  );
  const practice = [...new Set(available.map((b) => b.questionId))];
  const skillCount = new Set(available.map((b) => b.skill)).size;
  const sessionTitle = [
    "Study guides",
    phase && "Phase " + phase,
    sets.length > 1 && "Set " + practiceSet,
  ]
    .filter(Boolean)
    .join(" · ");
  return (
    <div className="stack guide-list">
      {state.guideError && (
        <p role="alert" className="notice">
          {state.guideError}
        </p>
      )}
      <div className="section-title">
        <div>
          <h2>Study guides</h2>
          <p aria-live="polite" className="quiet">
            {results.length} of {state.guides.length} guides ·{" "}
            {t.questions(practice.length)} available
          </p>
        </div>
        <div className="filters">
          <button
            className="secondary"
            aria-expanded={expanded}
            aria-controls="guide-filters"
            onClick={() => toggle(!expanded)}
          >
            <ListFilter size={16} /> {t.guideFilters}
            {filterCount ? " (" + filterCount + ")" : ""}
          </button>
          {practice.length > 0 && (
            <a className="secondary" href={"#flashcards/" + practice.join(",")}>
              <Layers size={16} /> Review {t.cards(practice.length)}
            </a>
          )}
          {practice.length > 0 && (
            <button
              className="primary"
              disabled={busy}
              onClick={() => start(practice, sessionTitle)}
            >
              {skillCount === practice.length
                ? t.practiceSkills(skillCount)
                : "Practice " + t.questions(practice.length)}{" "}
              <ArrowRight size={16} />
            </button>
          )}
        </div>
      </div>
      {phases.length > 1 && (
        <div className="guide-phases" role="group" aria-label="Study phase">
          {[0, ...phases].map((n) => (
            <a
              key={n}
              aria-current={phase === n ? "page" : undefined}
              href={n ? "#guides/phase/" + n : "#guides"}
            >
              {n ? "Phase " + n : "All guides"}
            </a>
          ))}
        </div>
      )}
      {sets.length > 1 && (
        <div className="guide-phases" role="group" aria-label="Practice set">
          {sets.map((n) => (
            <a
              key={n}
              aria-current={practiceSet === n ? "page" : undefined}
              href={"#guides/phase/" + phase + (n === 1 ? "" : "/" + n)}
            >
              Set {n}
              {n === 1 ? " · Core" : n === 2 ? " · Applied" : ""}
            </a>
          ))}
        </div>
      )}
      <div id="guide-filters" hidden={!expanded}>
        <div className="filters">
          <select
            value={domain}
            aria-label={t.domain}
            onChange={(e) =>
              set({ ...filters, domain: e.target.value, task: "", skill: "" })
            }
          >
            <option value="">{t.allDomains}</option>
            {t.domains.map((d, i) => (
              <option key={i} value={i + 1}>
                D{i + 1} · {d}
              </option>
            ))}
          </select>
          <select
            value={task}
            aria-label={t.objective}
            onChange={(e) =>
              set({ ...filters, task: e.target.value, skill: "" })
            }
          >
            <option value="">{t.allObjectives}</option>
            {topics.map((x) => (
              <option key={x.id} value={x.id}>
                {x.id} · {x.name}
              </option>
            ))}
          </select>
          <select
            value={skill}
            aria-label="Skill"
            onChange={(e) => set({ ...filters, skill: e.target.value })}
          >
            <option value="">All skills</option>
            {skills.map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
          <select
            value={access}
            aria-label="Access"
            onChange={(e) => set({ ...filters, access: e.target.value })}
          >
            <option value="">All access types</option>
            <option value="open">Free without sign-in</option>
            <option value="cloud">Possible cloud costs</option>
            {Object.entries(t.access)
              .filter(([a]) => state.guides.some((g) => g.access === a))
              .map(([a, label]) => (
                <option key={a} value={a}>
                  {label}
                </option>
              ))}
          </select>
        </div>
      </div>
      {!!(filterCount || query) && (
        <button
          className="link self-start"
          onClick={() => {
            set(all);
            clear();
          }}
        >
          <X size={15} />
          {t.clearGuideFilters}
        </button>
      )}
      {results.length ? (
        <div className="guide-grid">
          {results.map(({ guide, matches }) => (
            <GuidePreview guide={guide} matches={matches} key={guide.id} />
          ))}
        </div>
      ) : (
        <p className="panel pad empty">
          {state.guides.length ? t.noGuides : "No study guides are installed."}
        </p>
      )}
    </div>
  );
}

function GuidePreview({
  guide: g,
  matches,
}: {
  guide: Guide;
  matches: GuideBinding[];
}) {
  const Icon =
    g.kind === "example"
      ? FileCode2
      : g.kind === "chapter"
        ? BookMarked
        : BookOpen;
  const b = matches.find((x) => x.available) ?? matches[0];
  const skills = [...new Set(matches.map((x) => x.skill))];
  return (
    <article className="panel guide-preview">
      <div className="guide-byline">
        <span className={b ? "tile d" + (Number(b.skill[0]) - 1) : "tile"}>
          <Icon />
        </span>
        <div>
          <strong>{g.provider}</strong>
          <small>
            {t.guideKind[g.kind]} · {t.language[g.language]}
            {g.italianReading && " · Italian link"}
          </small>
        </div>
        <ChevronRight size={18} />
      </div>
      <h3>
        <a id={"guide-" + g.id} href={"#" + guidePath(g, b)}>
          {b?.title ?? g.title}
        </a>
      </h3>
      <p>{b?.summary ?? g.summary}</p>
      {matches.length > 1 && matches.some((x) => x.title) && (
        <div className="guide-more">
          {matches
            .filter((x) => x !== b)
            .map((x) => (
              <a key={x.questionId} href={"#" + guidePath(g, x)}>
                <span>{x.skill}</span> {x.title ?? g.title}
              </a>
            ))}
        </div>
      )}
      <div className="guide-meta">
        <span>
          {b
            ? (skills.length > 1 ? "Skills " : "Skill ") + skills.join(" · ")
            : "Reading only"}
        </span>
        <small>
          {g.status !== "reviewed"
            ? "Needs review"
            : b && !b.available
              ? t.quizSuspended
              : g.cloudCost
                ? "Cloud costs possible"
                : t.access[g.access]}
        </small>
      </div>
    </article>
  );
}
