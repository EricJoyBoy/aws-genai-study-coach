import { readFileSync } from "node:fs";
import assert from "node:assert/strict";
import { Boxes, Network, ShieldCheck, Gauge, SearchCheck } from "lucide-react";
import type { Reasoning } from "../app/Reasoning.js";

export const repository = "https://github.com/EricJoyBoy/aws-genai-study-coach";
export const root = new URL("https://ericjoyboy.github.io/aws-genai-study-coach/");
export const href = (path = "") => root.pathname + path;
export const examGuide =
  "https://docs.aws.amazon.com/aws-certification/latest/ai-professional-01/ai-professional-01.html";
export const read = (file: string) => readFileSync(file, "utf8");
const slug = (title: string) => title.toLowerCase().replace(/[^a-z0-9]+/g, "-");

type Lesson = { title: string; summary: string; minutes: number };
type Task = { id: string; name: string; scenario: string; skills: string[] };
export type Question = {
  id: string;
  task: string;
  skill: string;
  source: string;
  question: string;
  reasoning: Reasoning;
  options: { id: string; text: string; explanation: string }[];
  correct: string[];
  card: { front: string; back: string };
};

export const domains = [
  {
    title: "Models and data",
    name: "Foundation model integration, data management and compliance",
    weight: 31,
    icon: Boxes,
    lesson: 4,
  },
  {
    title: "Implementation",
    name: "Implementation and integration",
    weight: 26,
    icon: Network,
    lesson: 3,
  },
  {
    title: "Security and governance",
    name: "AI safety, security and governance",
    weight: 20,
    icon: ShieldCheck,
    lesson: 6,
  },
  {
    title: "Optimization",
    name: "Operational efficiency and optimization for GenAI applications",
    weight: 12,
    icon: Gauge,
    lesson: 2,
  },
  {
    title: "Testing and troubleshooting",
    name: "Testing, validation and troubleshooting",
    weight: 11,
    icon: SearchCheck,
    lesson: 5,
  },
];

const library: { lessons: Lesson[] } = JSON.parse(read("../content/library.json"));
export const lessons = library.lessons.map((lesson) => {
  assert.match(lesson.title, /^[A-Za-z0-9 ]+$/);
  return {
    ...lesson,
    path: "lessons/" + slug(lesson.title) + "/",
    body: read("../content/lessons/" + lesson.title + ".md").replace(/^# .+\r?\n/, ""),
  };
});

export const questions: Question[] = JSON.parse(read("../content/questions.json"));
const objectives: Task[] = JSON.parse(read("../content/tasks.json"));
export const tasks = objectives.map((task) => ({
  ...task,
  path: "practice-questions/" + slug(task.id + " " + task.name) + "/",
  questions: questions.filter((q) => q.task === task.id),
}));
export const featured = questions.filter((q) =>
  ["rag-01", "rag-02", "rag-03", "rag-04", "rag-05"].includes(q.id),
);
assert.equal(featured.length, 5);
assert.equal(questions.length, new Set(questions.map((q) => q.id)).size);
assert.equal(questions.length, tasks.flatMap((t) => t.questions).length);
for (const task of tasks) {
  assert.ok(task.questions.length);
  for (const skill of task.skills)
    assert.ok(task.questions.filter((q) => q.skill === skill).length >= 2, skill);
  for (const q of task.questions) {
    const related = task.questions.find((other) => other.id === q.reasoning.related);
    assert.ok(related && related !== q && related.skill === q.skill, q.id);
    assert.ok(
      q.question.includes(q.reasoning.cue) && q.reasoning.change === related.reasoning.requirement,
      q.id,
    );
    assert.ok(task.skills.includes(q.skill) && q.card.front && q.card.back);
    assert.ok(q.correct.length && q.correct.every((id) => q.options.some((o) => o.id === id)));
    assert.ok(q.options.every((o) => o.text && o.explanation));
    assert.match(q.source, /^https:\/\/docs\.aws\.amazon\.com\//);
  }
}
export type StudyTask = (typeof tasks)[number];
export type StudyLesson = (typeof lessons)[number];
export const taskPath = (id: string) => tasks.find((t) => t.id === id)!.path;
export const skillCount = new Set(tasks.flatMap((t) => t.skills)).size;
