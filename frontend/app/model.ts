import { createContext, useContext, useEffect } from "react";
import type { Destination } from "./navigation";
import type { Reasoning } from "./Reasoning";
import tasks from "../../content/tasks.json";
export { tasks };
export const weights = [31, 26, 20, 12, 11];
export type Note = {
  lesson?: { number: number; minutes: number; summary: string };
  corrected?: boolean;
  id: string;
  title: string;
  path: string;
  sources: Reference["status"][];
  category: string;
  domains: number[];
  read: boolean;
  favorite: boolean;
};
export type Question = {
  id: string;
  task: string;
  skill: string;
  note: string;
  section: string;
  source: string;
  version: number;
  verifiedAt: string;
  card: { front: string; back: string };
  due: boolean;
  dueAt: string | null;
  reviews: number;
};
export type Item = Pick<
  Question,
  "id" | "task" | "skill" | "note" | "section" | "version"
> & {
  answeredAt?: string;
  question: string;
  source: string;
  options: { id: string; text: string }[];
  count: number;
  selected: string[] | null;
  correct: string[] | null;
  explanations: Record<string, string> | null;
  reasoning?: Reasoning | null;
};
export type Session = {
  id: string;
  label: string;
  createdAt: string;
  items: Item[];
};
export type GuideBinding = Pick<
  Question,
  "task" | "skill" | "version" | "note" | "section"
> & {
  questionId: string;
  phase: number;
  practiceSet?: number;
  title?: string;
  summary?: string;
  limitation?: string;
  decision?: string;
  example?: string;
  noteId: string | null;
  available: boolean;
};
export type Guide = {
  id: string;
  title: string;
  provider: string;
  kind: "lesson" | "example" | "chapter" | "practice";
  language: "it" | "en";
  access: "free" | "freemium" | "paid";
  account: boolean;
  cloudCost: boolean;
  url: string;
  italianReading?: string;
  revision?: string;
  licenseUrl?: string;
  status: "reviewed" | "stale" | "unavailable";
  checkedAt: string;
  summary: string;
  example?: string;
  decision: string;
  limitation: string;
  bindings: GuideBinding[];
};
export type CoachAttempt = {
  id: string;
  lesson: string | null;
  kind: "guided" | "contrast" | "check" | "skill" | "objective" | "repeat";
  title: string;
  createdAt: string;
  ended: string | null;
  correct: boolean | null;
  skipped: boolean;
  assisted: boolean;
  hints: number;
  revision: number;
};
export type CoachCheck = {
  id: string;
  origin: string;
  dueAt: string;
  deferred: boolean;
  due: boolean;
  available: boolean;
  attempt: string | null;
};
export type State = {
  demo?: boolean;
  coach?: {
    lessons: { id: string; title: string; skill: string }[];
    attempts: CoachAttempt[];
    checks: CoachCheck[];
    warnings: string[];
  };
  guides: Guide[];
  guideError: string | null;
  catalogSkills: string[];
  catalogSize: number;
  notes: Note[];
  lastNote: string | null;
  aliases: Record<string, string>;
  missing: Record<string, number>;
  brokenSections: Record<string, number>;
  ambiguous: Record<string, number>;
  renamed: { id: string; title: string; candidates: string[] }[];
  suspended: Record<string, string>;
  error: string | null;
  questions: Question[];
  history: Session[];
};
type Controls = {
  state: State;
  busy: boolean;
  go: (page: string) => void;
  read: (destination: Destination) => void;
  openNote: (note: string, section?: string) => void;
  start: (ids: string[], label: string) => void;
  post: (url: string, data?: unknown, message?: string) => Promise<boolean>;
  notify: (text: string) => void;
};
export const Coach = createContext<Controls | null>(null);
export const useCoach = () => useContext(Coach)!;
export async function api<T>(
  url: string,
  data?: unknown,
  signal?: AbortSignal,
): Promise<T> {
  const response = await fetch("/api/" + url, {
    signal,
    cache: "no-store",
    ...(data === undefined
      ? {}
      : {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(data),
        }),
  });
  if (!response.ok) {
    const detail = await response
      .json()
      .then((d) => d.detail)
      .catch(() => null);
    throw new Error(
      typeof detail === "string"
        ? detail
        : "The operation failed. Check your data and try again.",
    );
  }
  return response.json();
}
export function useExposure(id?: string) {
  useEffect(() => {
    if (id) void api("coach/exposed", { ids: [id] }).catch(() => {});
  }, [id]);
}

export const isCorrect = (q: Item) =>
  !!q.correct &&
  q.selected?.length === q.correct.length &&
  q.selected.every((id) => q.correct!.includes(id));
export const done = (s: Session) => s.items.every((q) => q.selected);
export const score = (s: Session) => s.items.filter(isCorrect).length;
export function metrics({ history, questions, notes }: State) {
  const answers = [...history]
    .reverse()
    .flatMap((s) => s.items.filter((q) => q.selected))
    .sort((a, b) => (a.answeredAt || "").localeCompare(b.answeredAt || ""));
  const first = new Map<string, Item>(),
    latest = new Map<string, Item>();
  for (const q of answers) {
    if (!first.has(q.id)) first.set(q.id, q);
    latest.set(q.id, q);
  }
  const errors = questions.filter(
    (q) => latest.has(q.id) && !isCorrect(latest.get(q.id)!),
  );
  const attempted = Array.from(first.values());
  const covered = new Set(attempted.map((q) => q.task));
  const reviews = questions.reduce((sum, q) => sum + q.reviews, 0);
  return {
    attempted,
    latest,
    errors,
    covered,
    reviews,
    notesRead: notes.filter((n) => n.read).length,
    accuracy: attempted.length
      ? Math.round(
          (attempted.filter(isCorrect).length / attempted.length) * 100,
        )
      : null,
  };
}
export function lookup(state: State, title: string) {
  const named = state.aliases[title] ?? title;
  const matches = state.notes.filter((n) => n.title === named);
  return matches.length === 1 ? matches[0] : undefined;
}
export function nextStep(session: Session) {
  const i = session.items.findIndex((q) => !q.selected);
  return i < 0 ? session.items.length : i;
}
export const rag = (qs: Question[]) =>
  qs.filter((q) => q.id.startsWith("rag-")).map((q) => q.id);

export type Heading = {
  id: string;
  title: string;
  line: number;
  end: number;
  level: number;
  trail: string[];
};
export type LinkRef = {
  raw: string;
  label: string;
  line: number;
  wiki: boolean;
  status: "ok" | "section" | "ambiguous" | "missing" | "blocked";
  target?: string;
  anchor?: string;
  section: string;
  excerpt: string;
  choices?: { id: string; anchor: string; name: string; line?: number }[];
};
export type Reference = {
  anchor: string;
  section: string;
  question: string | null;
  skill: string | null;
  verifiedAt: string | null;
  reviewedAt: string | null;
  line: number | null;
  status: "candidate" | "matched" | "conflict" | "stale";
  claim: string | null;
  suspended: boolean;
  sources: { url: string; title: string }[];
};
export type DocumentData = {
  version: string;
  guideIds: string[];
  body: string;
  tableFixes: Record<number, string>;
  headings: Heading[];
  links: LinkRef[];
  references: Reference[];
  incoming: {
    source: string;
    section: string;
    line: number;
    excerpt: string;
    anchor: string;
  }[];
  previews: Record<string, string>;
};
export type Hit = {
  title: string;
  section: string;
  excerpt: string;
  line: number;
};
