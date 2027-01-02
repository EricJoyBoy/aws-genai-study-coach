// Pure selection and scoring shared by the local app and the static site.
// A record without a grade represents a question tried on an older public page.
export type PracticeItem = { id: string; task: string; skill: string };
export type Grade = { first?: boolean; latest?: boolean };
export type Round = { ids: string[]; correct: number; answered: number };
export type Course = {
  items: PracticeItem[];
  history?: PracticeItem[];
  grades: Map<string, Grade>;
  current?: Round;
  last?: Round;
  due: string[];
  rated: Set<string>;
};
export const quickCheck = [
  "rag-01",
  "agent-01",
  "safety-01",
  "cost-01",
  "eval-01",
];
export const domainNames = [
  "Models and data",
  "Implementation",
  "Security and governance",
  "Optimization",
  "Testing and troubleshooting",
];
export const threshold = 5;
export const dayKey = (date = new Date()) => date.toLocaleDateString("sv-SE");
export const countLabel = (n: number, noun: string) =>
  n + " " + noun + (n === 1 ? "" : "s");
const unique = (ids: string[]) => Array.from(new Set(ids));

export function progress({ items, grades, history }: Course) {
  const tried = history ?? items.filter((q) => grades.has(q.id));
  const graded = tried.filter((q) => grades.get(q.id)?.first !== undefined);
  const hits = (list: PracticeItem[]) =>
    list.filter((q) => grades.get(q.id)?.first).length;
  const domains = domainNames.map((name, i) => {
    const group = graded.filter((q) => Number(q.task[0]) === i + 1);
    const correct = hits(group);
    const mastery =
      group.length >= threshold
        ? Math.round((100 * correct) / group.length)
        : null;
    return {
      name,
      number: i + 1,
      count: group.length,
      correct,
      mastery,
      label:
        mastery === null
          ? countLabel(group.length, "question") + " graded"
          : "Mastery " + mastery + "% · " + correct + "/" + group.length,
    };
  });
  const objectives = new Set(tried.map((q) => q.task));
  const correct = hits(graded);
  return {
    objectives,
    threshold,
    tried: tried.length,
    graded: graded.length,
    correct,
    accuracy: graded.length
      ? Math.round((100 * correct) / graded.length)
      : null,
    domains,
  };
}
export function recommend(course: Course) {
  const { items, grades, current, last } = course;
  const stats = progress(course);
  const bank = new Map(items.map((q) => [q.id, q]));
  const misses = unique([
    ...(last?.ids ?? []),
    ...Array.from(grades.keys()).reverse(),
  ]).filter((id) => bank.has(id) && grades.get(id)?.latest === false);
  const unseen = items
    .filter((q) => !grades.has(q.id))
    .sort(
      (a, b) =>
        Number(stats.objectives.has(a.task)) -
        Number(stats.objectives.has(b.task)),
    );
  const measured = stats.domains
    .filter((d) => d.mastery !== null)
    .sort((a, b) => a.mastery! - b.mastery!);
  const weakest = measured.find(
    (d) =>
      measured.length > 1 &&
      d.mastery! < measured.at(-1)!.mastery! &&
      unseen.some((q) => Number(q.task[0]) === d.number),
  );
  const related = (ids: string[]) => {
    const skills = new Set(ids.map((id) => bank.get(id)?.skill));
    return unseen
      .filter((q) => skills.has(q.skill) && !ids.includes(q.id))
      .map((q) => q.id);
  };
  const lastScore = last
    ? last.correct + " of " + last.ids.length + " correct"
    : "";
  function pick() {
    if (current)
      return {
        kind: "resume",
        ids: current.ids,
        offset: current.answered,
        kicker: "Quiz in progress",
        title:
          "Question " + (current.answered + 1) + " of " + current.ids.length,
        label: "Resume quiz",
        button: "Resume quiz",
      };
    if (misses.length) {
      const ids = misses.slice(0, 5);
      const recentMiss = last && ids.some((id) => last.ids.includes(id));
      const review = "Review " + countLabel(ids.length, "mistake");
      return {
        kind: "review",
        ids,
        offset: 0,
        kicker: recentMiss ? "Last quiz" : "Targeted practice",
        title: recentMiss ? lastScore : "Revisit missed questions",
        label: review,
        button: review,
      };
    }
    if (!stats.tried) {
      // A local vault can suspend questions. Keep one available item per domain.
      const ids = quickCheck
        .map((id, i) =>
          bank.has(id)
            ? id
            : items.find((q) => Number(q.task[0]) === i + 1)?.id,
        )
        .filter((id): id is string => !!id);
      return {
        kind: "first",
        ids,
        offset: 0,
        kicker: "Your first session",
        title:
          ids.length === 5
            ? "Try 5 exam scenarios"
            : "Find your starting point",
        label: "Quick check",
        button: "Start quick check",
      };
    }
    if (weakest) {
      return {
        kind: "weak",
        ids: unseen
          .filter((q) => Number(q.task[0]) === weakest.number)
          .slice(0, 5)
          .map((q) => q.id),
        offset: 0,
        kicker: "Your weakest domain",
        title: weakest.name,
        label: weakest.name,
        button: "Practice this domain",
      };
    }
    const follow = related(last?.ids ?? []);
    const ids = unique([
      ...follow,
      ...unseen.map((q) => q.id),
      ...items.map((q) => q.id),
    ]).slice(0, 5);
    const name = follow.length
      ? "Practice related scenarios"
      : unseen.length
        ? "Explore new objectives"
        : "Mixed review";
    return {
      kind: "practice",
      ids,
      offset: 0,
      kicker: lastScore ? "Last quiz · " + lastScore : "Recommended quiz",
      title: name,
      label: name,
      button: "Start quiz",
    };
  }
  const hero = pick();
  const remaining = hero.ids.length - hero.offset;
  const topics = unique([
    ...misses,
    ...(last?.ids ?? []),
    ...hero.ids.slice(hero.offset),
  ]);
  const practiceTopics = current
    ? topics
    : last?.ids.length
      ? [...misses, ...last.ids]
      : topics;
  const cards = unique([
    ...course.due,
    ...topics,
    ...items.map((q) => q.id),
  ]).filter(
    (id) => bank.has(id) && (!course.rated.has(id) || course.due.includes(id)),
  );
  const count =
    hero.kind === "first" && remaining === 5
      ? "One per domain"
      : countLabel(remaining, "question") +
        (hero.kind === "resume" ? " left" : "");
  const sessionLabel = current ? "Answered" : "Last quiz";
  const sessionValue = current
    ? current.answered + " / " + current.ids.length
    : last
      ? last.correct + " / " + last.ids.length
      : "—";
  return {
    stats,
    hero,
    count,
    remaining,
    related: related(practiceTopics),
    cards,
    misses,
    sessionLabel,
    sessionValue,
  };
}

export type Activity = {
  kind: "quiz" | "cards" | "read" | "resume" | "related";
  title: string;
  ids: string[];
  minutes: number;
  detail: string;
};
export type Day = {
  questions: number;
  cards: number;
  readings: number;
  comparisons?: number;
};
export const spent = (day: Day) =>
  day.questions * 2 + day.cards + day.readings * 5 + (day.comparisons ?? 0) * 3;
export const relatedLabel = "Try a related scenario";
export function dayStatus(day: Day, minutes: number) {
  if (!spent(day)) return "";
  const completed = [
    day.questions && countLabel(day.questions, "question"),
    day.cards && countLabel(day.cards, "card"),
    day.readings && countLabel(day.readings, "reading"),
  ]
    .filter(Boolean)
    .join(" · ");
  return (
    (spent(day) >= minutes ? "Goal reached" : "Done today") + " · " + completed
  );
}
export function activities(
  rec: ReturnType<typeof recommend>,
  budget: number,
  due: string[],
  day: Day,
  readings: string[] = [],
) {
  const { hero, cards, related, remaining } = rec;
  const list: Activity[] = [];
  let left = Math.max(0, budget - spent(day));
  function add(row: Activity) {
    if (!row.minutes || row.minutes > left) return;
    list.push(row);
    left -= row.minutes;
  }
  const followUp =
    day.questions >= 5 && hero.kind === "practice" && related.length > 0;
  const reserved = hero.kind === "resume" ? 0 : Math.min(due.length, 5, left);
  const count = followUp
    ? 0
    : Math.min(remaining, Math.floor((left - reserved) / 2));
  if (count) {
    const resume = hero.kind === "resume";
    add({
      kind: resume ? "resume" : "quiz",
      title: resume
        ? hero.title
        : hero.kind === "review"
          ? "Review mistakes"
          : hero.label,
      ids: resume ? hero.ids : hero.ids.slice(0, count),
      minutes: count * 2,
      detail:
        resume && count < remaining
          ? "Next " + countLabel(count, "question")
          : hero.kind === "first" && count === 5
            ? "One per exam domain"
            : countLabel(count, "question"),
    });
  }
  function review(ids: string[], title: string) {
    const batch = ids.slice(0, Math.min(5, left));
    add({
      kind: "cards",
      title,
      ids: batch,
      minutes: batch.length,
      detail: countLabel(batch.length, "card"),
    });
  }
  if (due.length) review(due, "Cards due for review");
  else review(cards.slice(0, Math.max(0, 5 - day.cards)), "Review flashcards");
  // Include time to read Exam Reasoning and compare the two constraints.
  const other = followUp
    ? related[0]
    : related.find((id) => !hero.ids.includes(id));
  if (other && left >= 5)
    add({
      kind: "related",
      title: relatedLabel,
      ids: [other],
      minutes: 5,
      detail: "Compare the requirements",
    });
  for (const title of readings) {
    if (left < 5) break;
    add({ kind: "read", title, ids: [], minutes: 5, detail: "Reading" });
  }
  if (left >= 2) {
    const extra = hero.ids
      .slice(hero.offset + count)
      .filter((id) => id !== other)
      .slice(0, Math.floor(left / 2));
    if (extra.length && hero.kind !== "resume")
      add({
        kind: "quiz",
        title: "Extra practice",
        ids: extra,
        minutes: extra.length * 2,
        detail: countLabel(extra.length, "question"),
      });
  }
  if (left > 0 && !list.some((row) => row.kind === "cards"))
    review(cards, "Review flashcards");
  return list;
}
