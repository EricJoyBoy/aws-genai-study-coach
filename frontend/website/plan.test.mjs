import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { activities, recommend, quickCheck, spent } from "./dist/assets/studyPlan.js";

const items = JSON.parse(readFileSync("../content/questions.json", "utf8"));
const empty = { items, grades: new Map(), rated: new Set(), due: [] };
const fresh = { questions: 0, cards: 0, readings: 0 };

test("The quick check and available alternatives span the five domains", () => {
  const rec = recommend(empty);
  assert.deepEqual(rec.hero.ids, quickCheck);
  for (const [index, id] of quickCheck.entries()) {
    const available = items.filter((q) => q.id !== id);
    const alt = recommend({ ...empty, items: available });
    assert.equal(items.find((q) => q.id === id).task[0], String(index + 1));
    assert.ok(!alt.hero.ids.includes(id));
    assert.equal(available.find((q) => q.id === alt.hero.ids[index]).task[0], String(index + 1));
  }
  for (const minutes of [10, 15, 20]) {
    const rows = activities(rec, minutes, [], fresh);
    assert.deepEqual(
      rows.map((row) => row.kind),
      ["quiz", "cards", "related"].slice(0, minutes / 5 - 1),
    );
    assert.equal(
      rows.reduce((sum, row) => sum + row.minutes, 0),
      minutes,
    );
  }
  const done = { questions: 6, cards: 5, readings: 0, comparisons: 1 };
  assert.equal(spent(done), 20);
  assert.deepEqual(activities(rec, 20, [], done), []);
});

test("Resume takes priority over mistakes, then corrected mistakes give way to weaker domains", () => {
  const grades = new Map();
  const first = items.filter((q) => q.task.startsWith("1.")).slice(0, 5);
  const second = items.filter((q) => q.task.startsWith("2.")).slice(0, 5);
  for (const q of [...first, ...second]) grades.set(q.id, { first: true, latest: true });
  grades.set(first[0].id, { first: false, latest: false });
  const course = { ...empty, grades };
  const started = recommend({ ...course, current: { ids: quickCheck, answered: 2, correct: 1 } });
  assert.equal(started.hero.kind, "resume");
  assert.equal(started.hero.offset, 2);
  assert.equal(started.remaining, 3);
  assert.deepEqual(recommend(course).hero.ids, [first[0].id]);
  grades.get(first[0].id).latest = true;
  const rec = recommend(course);
  assert.equal(rec.stats.accuracy, 90);
  assert.equal(rec.stats.domains[0].mastery, 80);
  assert.equal(rec.stats.domains[1].mastery, 100);
  assert.equal(rec.hero.kind, "weak");
  assert.ok(
    rec.hero.ids.every((id) => !grades.has(id) && items.find((q) => q.id === id).task[0] === "1"),
  );
  grades.set(first[4].id, {});
  const old = recommend(course);
  assert.equal(old.stats.domains[0].mastery, null);
  assert.equal(old.stats.graded, 9);
  assert.equal(old.stats.tried, 10);
  assert.notEqual(old.hero.kind, "weak");
});

test("Time estimates never overbook the budget, even with due cards or a long interrupted quiz", () => {
  const due = quickCheck.slice(0, 3);
  const ids = items.slice(0, 18).map((q) => q.id);
  for (const current of [undefined, { ids, answered: 1, correct: 1 }]) {
    const rec = recommend({ ...empty, current, due });
    for (let n = 0; n <= 45; n++) {
      const rows = activities(rec, n, due, fresh, ["Lesson 1", "Lesson 2"]);
      assert.ok(rows.every((row) => row.minutes > 0 && (row.kind === "read" || row.ids.length)));
      assert.ok(rows.reduce((sum, row) => sum + row.minutes, 0) <= n);
    }
    const plan = activities(rec, 10, due, fresh);
    if (current) assert.equal(plan[0].kind, "resume");
    else assert.deepEqual(plan.find((row) => row.kind === "cards").ids, due);
  }
});
