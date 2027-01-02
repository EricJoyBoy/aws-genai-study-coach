import {
  ArrowUpRight,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  CircleHelp,
  FileSearch,
  GraduationCap,
  Link2,
  Quote,
  TriangleAlert,
} from "lucide-react";
import { CopyButton } from "./CodeBlock";
import { GuideLinks } from "./GuideCard";
import {
  DocumentData,
  Heading,
  LinkRef,
  Note,
  Reference,
  useCoach,
} from "./model";

import { t } from "./messages";

function SourceCard({ item, note }: { item: Reference; note: Note }) {
  const { read, start, busy } = useCoach();
  const StatusIcon =
    item.status === "conflict" || item.status === "stale"
      ? TriangleAlert
      : item.status === "matched"
        ? CheckCircle2
        : FileSearch;
  return (
    <section className="source-card">
      <strong className={"status-label " + item.status}>
        <StatusIcon size={15} />
        {t.statuses[item.status]}
      </strong>
      {item.claim && <p>{item.claim}</p>}
      {item.status === "stale" && <p>{t.staleSource}</p>}
      {item.line && (
        <button
          className="source-jump"
          onClick={() =>
            read({ id: note.id, section: item.anchor, line: item.line! })
          }
        >
          {t.viewLine} {item.line} <ArrowRight size={13} />
        </button>
      )}
      {item.reviewedAt && (
        <small>
          {t.sourceReview} · {t.date(item.reviewedAt)}
        </small>
      )}
      <div className="source-links">
        {item.sources.map(({ url, title }) => (
          <div key={url}>
            <a href={url} target="_blank" rel="noopener noreferrer">
              {title} <ArrowUpRight size={15} />
            </a>
            <CopyButton value={url} label={t.copyUrl} />
          </div>
        ))}
      </div>
      {item.skill && (
        <a
          className="exam-link"
          href={
            "https://docs.aws.amazon.com/aws-certification/latest/ai-professional-01/ai-professional-01-domain" +
            item.skill[0] +
            ".html"
          }
          target="_blank"
          rel="noopener noreferrer"
        >
          <GraduationCap size={17} />
          {t.examGuide} · {item.skill} <ArrowUpRight size={14} />
        </a>
      )}
      {item.question &&
        item.verifiedAt &&
        (item.suspended ? (
          <small>
            {t.quizSuspended} · {item.question}
          </small>
        ) : (
          <div className="source-quiz">
            <button
              disabled={busy}
              onClick={() =>
                start([item.question!], "Practice · " + note.title)
              }
            >
              <CircleHelp size={16} /> {t.practiceQuestion} · {item.question}
            </button>
            <small>
              {t.quizReview} · {t.date(item.verifiedAt)}
            </small>
          </div>
        ))}
    </section>
  );
}

export function SourcesPanel({
  note,
  data,
  active,
  follow,
}: {
  note: Note;
  data: DocumentData;
  active?: Heading;
  follow: (ref: LinkRef) => void;
}) {
  const { state, read } = useCoach();
  const notes = new Map(state.notes.map((n) => [n.id, n]));
  const here = data.references.filter(
    (item) => item.anchor && item.anchor === active?.id,
  );
  const rest = data.references.filter((item) => !here.includes(item));
  const readings = state.guides.filter((g) => data.guideIds?.includes(g.id));
  const relevant = readings.filter((g) =>
    g.bindings.some((b) => here.some((item) => item.question === b.questionId)),
  );
  const otherReadings = readings.filter((g) => !relevant.includes(g));
  const outgoing = new Map<string, LinkRef>();
  for (const ref of data.links) {
    if (ref.status === "ok" && ref.target !== note.id && ref.target) {
      if (!outgoing.has(ref.target) || ref.section === active?.id)
        outgoing.set(ref.target, ref);
    }
  }
  const broken = data.links.filter((r) => r.status !== "ok");
  const incoming = new Map<string, DocumentData["incoming"]>();
  for (const r of data.incoming) {
    if (!incoming.has(r.source)) incoming.set(r.source, []);
    incoming.get(r.source)!.push(r);
  }
  return (
    <div className="reader-sources">
      <p className="rail-heading">
        <BookOpen size={16} /> {t.technicalSources}
      </p>
      <div className="source-current">
        <h3 lang="en">{active?.title || note.title}</h3>
        {here.length ? (
          here.map((item) => (
            <SourceCard
              key={item.question || item.section}
              item={item}
              note={note}
            />
          ))
        ) : (
          <p className="unverified">
            <FileSearch size={16} /> {t.noSource}
          </p>
        )}
      </div>
      <GuideLinks
        source="section"
        guides={relevant}
        matches={(b) => here.some((item) => item.question === b.questionId)}
      />
      {rest.length > 0 && (
        <div className="other-sources">
          <p className="rail-heading">{t.otherSections}</p>
          {rest.map((item) =>
            item.anchor ? (
              <button
                key={item.question || item.section}
                onClick={() => read({ id: note.id, section: item.anchor })}
              >
                <span>
                  {item.section}
                  <small className={item.status}>
                    {t.statuses[item.status]}
                  </small>
                </span>
                <ArrowRight size={15} />
              </button>
            ) : (
              <details key={item.question || item.section}>
                <summary>
                  {item.section} · {t.sectionMissing}
                </summary>
                <SourceCard note={note} item={item} />
              </details>
            ),
          )}
        </div>
      )}
      {!!otherReadings.length && (
        <details className="connections">
          <summary>
            Guides for other sections <b>{otherReadings.length}</b>
          </summary>
          <GuideLinks
            source="other"
            guides={otherReadings}
            matches={(b) => b.noteId === note.id}
          />
        </details>
      )}
      <p className="rail-heading">
        <Link2 size={16} />
        {t.noteLinks}
      </p>
      <details className="connections">
        <summary>
          {t.outgoing} <b>{outgoing.size}</b>
        </summary>
        {!outgoing.size && <small>{t.noLinks}</small>}
        {Array.from(outgoing, ([id, ref]) => (
          <div className="connection" key={id}>
            <button className="source-jump" onClick={() => follow(ref)}>
              {notes.get(id)?.title}
              <ArrowRight size={14} />
            </button>
            {data.previews[id] && (
              <details>
                <summary>{t.preview}</summary>
                <p lang="en">{data.previews[id]}</p>
              </details>
            )}
          </div>
        ))}
      </details>
      <details className="connections">
        <summary>
          {t.citedBy} <b>{t.notes(incoming.size)}</b>
        </summary>
        <small>{t.references(data.incoming.length)}</small>
        {Array.from(incoming, ([id, links]) => (
          <details className="connection" key={id}>
            <summary>
              {notes.get(id)?.title} ({links.length})
            </summary>
            {links.map((r, i) => (
              <div key={i}>
                <p lang="en">
                  <Quote size={12} />
                  {r.excerpt}
                </p>
                <button
                  className="source-jump"
                  onClick={() => read({ id, section: r.section, line: r.line })}
                >
                  {t.openLine} {r.line} <ArrowRight size={14} />
                </button>
              </div>
            ))}
          </details>
        ))}
      </details>
      {!!broken.length && (
        <details className="connections">
          <summary>
            {t.unresolved} <b>{broken.length}</b>
          </summary>
          {broken.map((ref, i) => (
            <div key={i} className="connection">
              <button className="source-jump" onClick={() => follow(ref)}>
                {ref.label} · {t.line} {ref.line}
              </button>
            </div>
          ))}
        </details>
      )}
    </div>
  );
}
