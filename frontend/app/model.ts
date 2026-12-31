import { createContext, useContext } from "react";
import tasks from "../../content/tasks.json";
export { tasks };
export const domains = [
  "Modelli e dati",
  "Implementazione",
  "Sicurezza e governance",
  "Ottimizzazione",
  "Test e diagnosi",
];
export const weights = [31, 26, 20, 12, 11];
export const categories: Record<string, string> = {
  index: "Guide e indice",
  services: "Servizi AWS",
  "ai-practices": "Pratiche AI",
  "data-practices": "Gestione dati",
  "monitoring-practices": "Monitoraggio",
  "security-practices": "Sicurezza",
};
export type Note = {
  id: string;
  title: string;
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
  card: { front: string; back: string };
  due: boolean;
  dueAt: string | null;
  reviews: number;
};
export type Item = Pick<
  Question,
  "id" | "task" | "skill" | "note" | "section"
> & {
  answeredAt?: string;
  question: string;
  source: string;
  options: { id: string; text: string }[];
  count: number;
  selected: string[] | null;
  correct: string[] | null;
  explanations: Record<string, string> | null;
};
export type Session = {
  id: string;
  label: string;
  createdAt: string;
  items: Item[];
};
export type State = {
  notes: Note[];
  lastNote: string | null;
  aliases: Record<string, string>;
  missing: Record<string, number>;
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
        : "Operazione non riuscita. Controlla i dati e riprova.",
    );
  }
  return response.json();
}
export const formatDate = (iso: string) =>
  new Date(iso).toLocaleString("it-IT", {
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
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
