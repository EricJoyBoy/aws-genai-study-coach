import {
  ArrowLeft,
  ArrowRight,
  BookMarked,
  BookOpen,
  ExternalLink,
  Layers,
  Lightbulb,
} from "lucide-react";
import { Guide, GuideBinding, useCoach, useExposure } from "./model";
import { useEntryState } from "./navigation";
import { t } from "./messages";

// Keep published skill links stable when another case exercises the same skill.
function caseKey(b: GuideBinding) {
  return (b.practiceSet ?? 1) > 1 ? b.questionId : b.skill;
}

export function guidePath(g: Guide, binding?: GuideBinding) {
  const suffix = g.bindings.length > 1 && binding ? "/" + caseKey(binding) : "";
  return "guides/" + g.id + suffix;
}

export function GuideLinks({
  guides,
  source,
  matches,
}: {
  guides?: Guide[];
  source: string;
  matches: (binding: GuideBinding) => boolean;
}) {
  const { go, state } = useCoach();
  const readings = (guides ?? state.guides).flatMap((g) =>
    g.bindings.filter(matches).map((b, i) => ({
      g,
      b,
      id: g.id + (i ? "-" + caseKey(b) : ""),
    })),
  );
  if (!readings.length) return null;
  return (
    <div className="guide-links">
      <strong className="eyebrow">{t.relatedGuides}</strong>
      {readings.map(({ g, b, id }) => (
        <button
          className="link"
          key={b.questionId + "-" + g.id}
          id={source + "-" + id}
          onClick={() => go(guidePath(g, b))}
        >
          <BookMarked size={16} /> {b.title ?? g.title}
        </button>
      ))}
    </div>
  );
}

export function GuideCard({
  id,
  from,
  skill,
  replaceCase,
}: {
  id: string;
  from?: string;
  skill?: string;
  replaceCase: (path: string) => void;
}) {
  const { state, go } = useCoach();
  const g = state.guides.find((g) => g.id === id);
  const [expanded, setExpanded] = useEntryState("guideExample", false);
  const b = skill
    ? g?.bindings.find((x) => caseKey(x) === skill)
    : g?.bindings[0];
  const example = b?.example || g?.example;
  useExposure(b?.questionId);
  const question = state.questions.find(
    (q) => q.id === b?.questionId && q.version === b.version,
  );
  const [origin, originId] = from?.split("/") ?? [];
  const label =
    origin === "reader"
      ? "note"
      : origin === "quiz" && originId
        ? "quiz"
        : origin === "guides" && originId && originId !== "phase"
          ? "guide"
          : t.pages[origin]?.toLowerCase();
  const canReturn = label && history.length > 1;
  return (
    <div className="stack guide-detail">
      <button
        className="link self-start"
        onClick={() => (canReturn ? history.back() : go("guides"))}
      >
        <ArrowLeft size={16} /> Back to {canReturn ? label : "guides"}
      </button>
      {state.guideError && (
        <p role="alert" className="notice">
          {state.guideError}
        </p>
      )}
      {!g ? (
        <p role="status">{t.guideUnavailable}</p>
      ) : (
        <article className="panel pad guide-sheet">
          <div className="stack">
            <div className="stack compact">
              <div className="eyebrow">
                {t.guideSummary} · {t.guideKind[g.kind]}
              </div>
              <h2>{b?.title ?? g.title}</h2>
              {g.status === "stale" && (
                <p className="notice">
                  This summary needs review. Its links may have changed.
                </p>
              )}
              <p>{b?.summary ?? g.summary}</p>
              {skill && !b && (
                <p role="status" className="notice">
                  This practice case is unavailable. Open the guide list to see
                  current cases.
                </p>
              )}
              {g.bindings.length > 1 && (
                <label className="guide-case">
                  Practice case
                  <select
                    id="guide-case"
                    value={b ? caseKey(b) : ""}
                    onChange={(e) =>
                      replaceCase(
                        guidePath(
                          g,
                          g.bindings.find((x) => caseKey(x) === e.target.value),
                        ),
                      )
                    }
                  >
                    {!b && (
                      <option value="" disabled>
                        Select a skill
                      </option>
                    )}
                    {g.bindings.map((x) => (
                      <option key={x.questionId} value={caseKey(x)}>
                        {x.skill} · {x.title ?? g.title}
                      </option>
                    ))}
                  </select>
                </label>
              )}
            </div>
            <div className="guide-decision">
              <h3>
                <Lightbulb size={18} />
                {t.guideDecision}
              </h3>
              <p>{b?.decision || g.decision}</p>
              {example && (
                <details open={expanded}>
                  <summary
                    onClick={(event) => {
                      event.preventDefault();
                      setExpanded(!expanded);
                    }}
                  >
                    Worked example
                  </summary>
                  <p>{example}</p>
                </details>
              )}
            </div>
            <div>
              <h3>{t.guideLimit}</h3>
              <p>{b?.limitation ?? g.limitation}</p>
              {question && question.source !== g.url && (
                <a
                  className="link mt-3"
                  href={question.source}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  AWS technical reference <ExternalLink size={14} />
                </a>
              )}
            </div>
            {b && <GuideActions binding={b} />}
          </div>
          <div className="guide-source stack">
            <div className="stack compact">
              <span className="eyebrow">Original reading</span>
              <h3>{g.provider}</h3>
              <div>
                {t.language[g.language]} · {t.access[g.access]}
                <br />
                {g.account ? "Sign-in required" : "No sign-in required"}
              </div>
              {g.status === "unavailable" ? (
                <small>The original is currently unavailable.</small>
              ) : (
                <a
                  className="secondary"
                  href={g.url}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {t.openOriginal}
                  <ExternalLink size={15} />
                </a>
              )}
              {g.italianReading && g.status !== "unavailable" && (
                <a
                  className="link"
                  href={g.italianReading}
                  hrefLang="it"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  CertUp · Italian lesson <ExternalLink size={14} />
                </a>
              )}
              {g.cloudCost && (
                <small>
                  Reading is free. Running this example in AWS may incur
                  charges.
                </small>
              )}
              <small>
                Checked {t.date(g.checkedAt)}
                {g.revision && (
                  <>
                    {" "}
                    · Revision <code>{g.revision.slice(0, 7)}</code>
                  </>
                )}
              </small>
              {g.licenseUrl && (
                <a
                  className="link"
                  href={g.licenseUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Repository license <ExternalLink size={13} />
                </a>
              )}
            </div>
            {b && (
              <GuideLinks
                source="related"
                matches={(link) => link.skill === b.skill}
                guides={state.guides.filter((other) => other !== g)}
              />
            )}
          </div>
        </article>
      )}
    </div>
  );
}

function GuideActions({ binding: b }: { binding: GuideBinding }) {
  const { read, start, busy, state } = useCoach();
  return (
    <div className="guide-actions stack compact">
      <span className="eyebrow">
        Skill {b.skill} · {t.domains[Number(b.task[0]) - 1]}
      </span>
      <button
        id="guide-note"
        className="link"
        disabled={!b.noteId}
        onClick={() => b.noteId && read({ id: b.noteId, section: b.section })}
      >
        <BookOpen size={17} /> {b.note} · {b.section}
      </button>
      {!b.noteId && <small>{t.missingSection}</small>}
      {b.available ? (
        <div className="filters">
          <button
            id="guide-quiz"
            className="primary"
            disabled={busy}
            onClick={() => start([b.questionId], "Skill " + b.skill)}
          >
            Practice this skill <ArrowRight size={17} />
          </button>
          <a
            id="guide-card"
            className="secondary"
            href={"#flashcards/" + b.questionId}
          >
            <Layers size={17} /> Review flashcard
          </a>
        </div>
      ) : (
        <small>
          {t.quizSuspended} · {state.suspended[b.questionId]}
        </small>
      )}
    </div>
  );
}
