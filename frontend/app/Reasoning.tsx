import type { ReactNode } from "react";
import { ScanSearch } from "lucide-react";

export type Reasoning = {
  cue: string;
  requirement: string;
  distractor: string;
  related: string;
  change: string;
};

// Server-rendered on Pages and used with graded session snapshots in the local app.
export function ExamReasoning({
  detail,
  children,
}: {
  detail: Reasoning;
  children?: ReactNode;
}) {
  return (
    <section className="exam-reasoning" aria-label="Exam Reasoning">
      <h3>
        <ScanSearch size={19} /> Exam Reasoning
      </h3>
      <dl>
        <div>
          <dt>Key requirement</dt>
          <dd>{detail.requirement}</dd>
        </div>
        <div>
          <dt>Decisive constraint</dt>
          <dd>
            <mark>{detail.cue}</mark>
          </dd>
        </div>
        <div>
          <dt>Distractor to watch</dt>
          <dd>{detail.distractor}</dd>
        </div>
        <div>
          <dt>What changed?</dt>
          <dd>
            {detail.change}
            {children}
          </dd>
        </div>
      </dl>
    </section>
  );
}
