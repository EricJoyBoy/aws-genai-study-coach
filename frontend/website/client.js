// Progressive enhancement. All study material is present in the static HTML.
import { activities, dayKey, dayStatus, quickCheck, recommend, spent } from "./studyPlan.js";
const find = (selector, root = document) => root.querySelector(selector);
const all = (selector, root = document) => Array.from(root.querySelectorAll(selector));

const menu = find(".hamburger"),
  sidebar = find("aside"),
  shade = find("#shade");
function setMenu(open) {
  sidebar.classList.toggle("visible", open);
  shade.hidden = !open;
  menu.setAttribute("aria-expanded", String(open));
  find("main").inert = open;
  (open ? find(".brand") : menu).focus();
}
menu.hidden = false;
menu.onclick = () => setMenu(true);
shade.onclick = () => setMenu(false);
matchMedia("(min-width:1051px)").addEventListener("change", () => {
  if (!shade.hidden) setMenu(false);
});

const finder = find("#finder"),
  input = find("input", finder),
  search = find(".search");
const results = all(".matches a");
function filter() {
  const terms = input.value.toLowerCase().trim().split(/\s+/);
  for (const a of results) {
    const text = [a.textContent, a.dataset.keywords].join(" ").toLowerCase();
    a.hidden = !terms.every((term) => text.includes(term));
  }
  find(".empty", finder).hidden = results.some((a) => !a.hidden);
  find(".matches").scrollTop = 0;
}
function openSearch() {
  if (!shade.hidden) setMenu(false);
  input.value = "";
  filter();
  finder.showModal();
  input.focus();
}
search.hidden = false;
search.onclick = openSearch;
find("button", finder).onclick = () => finder.close();
finder.onclick = (e) => {
  if (e.target === finder) finder.close();
};
input.oninput = filter;
input.onkeydown = (e) => {
  if (e.key === "Enter") results.find((a) => !a.hidden)?.click();
};
if (!/Mac|iPhone|iPad/.test(navigator.platform)) find("kbd", search).textContent = "Ctrl K";
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && !shade.hidden) setMenu(false);
  if (e.key.toLowerCase() === "k" && (e.metaKey || e.ctrlKey)) {
    e.preventDefault();
    openSearch();
  }
});

// Keep v1 completion flags. A checked question on an older page has no known score.
const prefix = "aws-genai-study-coach:v1:";
const temporary = new Map();
let available = true;
function load(key) {
  if (temporary.has(key)) return temporary.get(key);
  try {
    return JSON.parse(localStorage.getItem(prefix + key) || "null");
  } catch {
    available = false;
    return null;
  }
}
function save(key, value) {
  try {
    if (value === null) localStorage.removeItem(prefix + key);
    else localStorage.setItem(prefix + key, JSON.stringify(value));
  } catch {
    temporary.set(key, value);
    available = false;
  }
}
const done = (key) => load(key) === 1;
const record = (key, value = true) => save(key, value ? 1 : null);
function today() {
  const day = load("day");
  return day?.date === dayKey() &&
    ["questions", "cards", "readings", "comparisons"].every(
      (k) => Number.isSafeInteger(day[k]) && day[k] >= 0,
    )
    ? day
    : { date: dayKey(), questions: 0, cards: 0, readings: 0, comparisons: 0 };
}
function logActivity(kind, amount = 1) {
  const day = today();
  day[kind] = Math.max(0, (day[kind] ?? 0) + amount);
  save("day", day);
}
function getRound(key, allowed) {
  const round = load(key);
  if (
    !Array.isArray(round?.ids) ||
    !round.ids.length ||
    new Set(round.ids).size !== round.ids.length ||
    !round.ids.every((id) => allowed.has(id)) ||
    !Array.isArray(round.results) ||
    !round.results.every((hit) => typeof hit === "boolean") ||
    (key === "active"
      ? round.results.length >= round.ids.length
      : round.results.length !== round.ids.length)
  )
    return;
  return {
    ids: round.ids,
    results: round.results,
    answered: round.results.length,
    correct: round.results.filter(Boolean).length,
  };
}

const read = find("[data-read]");
const dashboard = find("[data-catalog]");
const items = dashboard ? JSON.parse(dashboard.dataset.catalog) : [];
const allowed = new Set(items.map((item) => item.id));
const templates = new Map(all(".plan [data-kind]").map((a) => [a.dataset.kind, a.cloneNode(true)]));
function practiceLink(kind, ids) {
  const path = kind === "cards" ? dashboard.dataset.cards : dashboard.dataset.quiz;
  if (kind === "quiz" && ids.join() === quickCheck.join()) return path;
  return (
    path + "#" + (kind === "resume" || kind === "related" ? kind : "set") + "=" + ids.join(",")
  );
}
function refreshDashboard() {
  const grades = new Map();
  const rated = new Set();
  for (const { id } of items) {
    const first = load("first:" + id),
      latest = load("latest:" + id);
    if (typeof first === "boolean" || done("quiz:" + id)) {
      grades.set(id, {
        first: typeof first === "boolean" ? first : undefined,
        latest: typeof latest === "boolean" ? latest : undefined,
      });
    }
    if (done("card:" + id)) rated.add(id);
  }
  const rec = recommend({
    items,
    grades,
    current: getRound("active", allowed),
    last: getRound("last", allowed),
    due: [],
    rated,
  });
  const { stats, hero } = rec;
  const set = (selector, text) => {
    find(selector).textContent = text;
  };
  set(".hero h2", hero.title);
  set("[data-action]", hero.button);
  set("[data-kicker]", hero.kicker);
  set("[data-count]", rec.count);
  set("[data-duration]", rec.remaining * 2 + " min");
  find(".hero .start").href = practiceLink(hero.kind === "resume" ? "resume" : "quiz", hero.ids);
  for (const label of all("[data-progress]")) {
    label.textContent =
      label.dataset.progress === "quiz"
        ? stats.tried
        : label.dataset.progress === "card"
          ? rated.size
          : label.dataset.items.split(" ").filter((id) => done("lesson:" + id)).length;
  }
  const pct = Math.round((stats.objectives.size * 100) / Number(dashboard.dataset.goals));
  find(".progress-ring").style.background = "conic-gradient(var(--brand) " + pct + "%,#edeafb 0)";
  set(".progress-ring b", pct + "%");
  set("[data-objectives]", stats.objectives.size);
  set("[data-accuracy]", stats.accuracy === null ? "—" : stats.accuracy + "%");
  set("[data-session-label]", rec.sessionLabel);
  set("[data-session-score]", rec.sessionValue);
  for (const el of all("[data-mastery]")) el.textContent = stats.domains[el.dataset.mastery].label;
  const value = load("minutes");
  const minutes = [10, 15, 20].includes(value) ? value : 20;
  find(".minutes select").value = String(minutes);
  find(".minutes").hidden = false;
  const day = today(),
    label = dayStatus(day, minutes);
  find(".day-status").hidden = !label;
  set(".day-status span", label);
  const rows = activities(rec, minutes, [], day);
  find("[data-activities]").replaceChildren(
    ...rows.map((row) => {
      const a = templates.get(row.kind === "resume" ? "quiz" : row.kind).cloneNode(true);
      a.href = practiceLink(row.kind, row.ids);
      find("strong", a).textContent = row.title;
      find("small", a).textContent = row.detail + " · " + row.minutes + " min";
      return a;
    }),
  );
  find(".goal-note").hidden = rows.length > 0;
  if (!rows.length)
    set(
      ".goal-note",
      spent(day) >= minutes
        ? "You’ve met today’s goal. Increase your time or use the banner to keep studying."
        : "Increase your study time to fit another activity.",
    );
  find("[data-storage-warning]").hidden = available;
  const link = find(".summary .foot-link");
  const match = JSON.parse(link.dataset.reviewLinks).find((c) =>
    c.ids.some((id) => rec.misses.includes(id)),
  );
  link.href = match
    ? match.path
    : rec.cards.length
      ? practiceLink("cards", rec.cards.slice(0, 5))
      : dashboard.dataset.cards;
  find("span", link).textContent = match ? match.title : "Review flashcards";
}
function refresh() {
  if (read) {
    const value = done("lesson:" + read.dataset.read);
    read.setAttribute("aria-pressed", String(value));
    find("span", read).textContent = value ? "Read · Undo" : "Mark as read";
  }
  for (const badge of all("[data-status]")) {
    badge.firstChild.textContent = done("lesson:" + badge.dataset.status)
      ? "Read again "
      : "Read lesson ";
  }
  if (dashboard) refreshDashboard();
}
if (read) {
  read.hidden = false;
  read.onclick = () => {
    const key = "lesson:" + read.dataset.read;
    const value = !done(key);
    record(key, value);
    logActivity("readings", value ? 1 : -1);
    refresh();
  };
}
if (dashboard) {
  find(".minutes select").onchange = (e) => {
    save("minutes", Number(e.target.value));
    refreshDashboard();
  };
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden) refreshDashboard();
  });
}
refresh();
addEventListener("pageshow", refresh);
addEventListener("storage", refresh);

function focusOn(element) {
  element.focus({ preventScroll: true });
  element.scrollIntoView({ block: "start" });
}
// A custom set can span several objectives. Only load the static pages named
// in this directory, never a URL supplied in the fragment or browser storage.
async function loadSet(section, ids) {
  const directory = new Map();
  for (const a of all("#objectives [data-ids]")) {
    for (const id of a.dataset.ids.split(" ")) directory.set(id, a.pathname);
  }
  if (ids.length > 30 || new Set(ids).size !== ids.length || !ids.every((id) => directory.has(id)))
    throw new Error("Unknown set");
  const bank = new Map();
  function collect(root) {
    for (const item of all("#" + section.id + " [data-item]", root)) {
      bank.set(item.dataset.item, item);
    }
  }
  collect(document);
  const paths = new Set(ids.filter((id) => !bank.has(id)).map((id) => directory.get(id)));
  await Promise.all(
    [...paths].map(async (path) => {
      const response = await fetch(path, { mode: "same-origin", redirect: "error" });
      if (!response.ok) throw new Error("Objective unavailable");
      const doc = new DOMParser().parseFromString(await response.text(), "text/html");
      collect(doc);
    }),
  );
  if (ids.some((id) => !bank.has(id))) throw new Error("Incomplete set");
  const result = find("[data-results]", section);
  section.replaceChildren(...ids.map((id) => bank.get(id)), result);
}
async function setupSession(section) {
  const cards = section.dataset.session === "flashcards";
  const name = find("[data-session-name]");
  const requested = name && location.hash.match(/^#(resume|set|related)=([a-z0-9,-]+)$/);
  let related = false;
  if (requested) {
    section.hidden = true;
    name.textContent = "Loading practice…";
    try {
      const ids = requested[2].split(",");
      await loadSet(section, ids);
      related = requested[1] === "related" && ids.length === 1;
      name.textContent = cards
        ? "Your review deck"
        : related
          ? "Compare the requirements"
          : "Your practice set";
    } catch {
      name.textContent = "This set is unavailable. Showing the introductory set instead.";
    }
    section.hidden = false;
  }
  const items = all("[data-item]", section);
  const result = find("[data-results]", section);
  const repeat = find("[data-repeat]", result);
  let queue = items,
    index = 0,
    score = 0,
    missed = [],
    results = [];
  function start(nextQueue, restore = false) {
    queue = nextQueue;
    index = score = 0;
    missed = [];
    results = [];
    if (restore && !cards) {
      const ids = queue.map((q) => q.dataset.item);
      const active = getRound("active", new Set(ids));
      if (active && active.ids.join() === ids.join()) {
        index = active.answered;
        score = active.correct;
        results = active.results.slice();
        missed = queue.filter((_, i) => results[i] === false);
      }
    }
    for (const item of items) {
      item.hidden = true;
      const details = find("details", item);
      details.open = false;
      details.hidden = !cards;
      find("[data-controls]", item).hidden = false;
      const position = queue.indexOf(item);
      if (cards) {
        if (position >= 0)
          find(".tag", item).textContent =
            "Card " +
            (position + 1) +
            " of " +
            queue.length +
            " · " +
            find(".tag", item).textContent.split(" · ").pop();
      } else {
        if (position >= 0) {
          const progress = find("progress", item);
          progress.max = queue.length;
          progress.value = position + 1;
          find(".eyebrow", item).textContent =
            queue.length === 1
              ? "Single scenario"
              : "Question " + (position + 1) + " of " + queue.length;
          find("[data-next] span", item).textContent =
            position + 1 === queue.length ? "See score" : "Next question";
        }
        find("[data-graded]", item).hidden = true;
        find("[data-check]", item).disabled = true;
        for (const input of all("input", item)) {
          input.disabled = false;
          input.checked = false;
          input.parentElement.className = "option";
        }
      }
    }
    result.hidden = true;
    queue[index].hidden = false;
  }
  function advance() {
    queue[index].hidden = true;
    ++index;
    if (index < queue.length) {
      queue[index].hidden = false;
      focusOn(find("h2", queue[index]));
      return;
    }
    result.hidden = false;
    const heading = find("h2", result);
    heading.textContent = cards ? "Deck complete" : "Quiz complete";
    find("p", result).textContent = cards
      ? "You recalled " +
        score +
        " of " +
        queue.length +
        " cards. " +
        (missed.length
          ? "Practice the remaining " + missed.length + " again."
          : "You got every card in this round.")
      : "You answered " +
        score +
        " of " +
        queue.length +
        " questions correctly (" +
        Math.round((score / queue.length) * 100) +
        "%).";
    repeat.hidden = !missed.length;
    focusOn(heading);
  }
  const restart = find("[data-restart]", result);
  restart.onclick = () => {
    if (!cards && queue.length === 1 && !requested && items.length > 1) {
      location.hash = "quiz";
      return;
    }
    start(items);
    focusOn(find("h2", queue[0]));
  };
  repeat.onclick = () => {
    start(missed);
    focusOn(find("h2", queue[0]));
  };
  for (const item of items) {
    const id = item.dataset.item;
    const details = find("details", item);
    if (cards) {
      details.ontoggle = () => {
        find("summary", details).textContent = details.open ? "Hide answer" : "Show answer";
      };
      function rate(known) {
        if (known) score++;
        else missed.push(item);
        record("card:" + id);
        logActivity("cards");
        advance();
      }
      find("[data-got]", item).onclick = () => rate(true);
      find("[data-review]", item).onclick = () => rate(false);
      continue;
    }
    const inputs = all("input", item);
    const count = inputs.filter((i) => i.dataset.answer === "yes").length;
    const check = find("[data-check]", item);
    item.onchange = () => {
      const selected = inputs.filter((i) => i.checked).length;
      check.disabled = selected !== count;
      for (const i of inputs) {
        i.parentElement.classList.toggle("chosen", i.checked);
        if (count > 1) i.disabled = selected === count && !i.checked;
      }
    };
    check.onclick = () => {
      let correct = true;
      for (const input of inputs) {
        const right = input.dataset.answer === "yes";
        input.disabled = true;
        input.parentElement.className =
          "option" + (right ? " right" : input.checked ? " incorrect" : "");
        if (input.checked !== right) correct = false;
      }
      if (correct) score++;
      else missed.push(item);
      record("quiz:" + id);
      if (typeof load("first:" + id) !== "boolean") save("first:" + id, correct);
      save("latest:" + id, correct);
      logActivity("questions");
      if (related) logActivity("comparisons");
      results.push(correct);
      const ids = queue.map((q) => q.dataset.item);
      if (results.length === ids.length) {
        save("last", { ids, results });
        // A related single case opened in another tab must not discard the original quiz.
        if (load("active")?.ids?.join?.() === ids.join()) save("active", null);
      } else save("active", { ids, results });
      find("[data-controls]", item).hidden = true;
      const feedback = find("[data-graded]", item),
        message = find("strong", feedback);
      feedback.hidden = false;
      message.textContent = correct ? "Correct" : "Incorrect";
      message.className = correct ? "ok" : "wrong";
      details.hidden = false;
      details.open = true;
      const summary = find("summary", details);
      summary.textContent =
        message.textContent + " · " + summary.textContent.replace(/^(Correct|Incorrect) · /, "");
      focusOn(summary);
    };
    find("[data-next]", item).onclick = advance;
  }
  // Keep the full objective and single-case links navigable with Back and Forward.
  if (cards) return start(items);
  let current = null;
  function selectCase() {
    const target = items.find((item) => item.dataset.item === location.hash.slice(1));
    if (current === target) return;
    current = target;
    find("span", restart).textContent = target ? "Start full quiz" : "Retry quiz";
    start(target ? [target] : items, true);
  }
  selectCase();
  addEventListener("hashchange", selectCase);
}
for (const section of all("[data-session]")) setupSession(section);

const modes = find("[data-modes]");
if (modes) {
  function activate() {
    const id = location.hash === "#flashcards" ? "flashcards" : "quiz";
    for (const section of all("[data-session]")) section.hidden = section.id !== id;
    for (const link of all('nav a[href$="/practice-questions/"], nav a[href$="/flashcards/"]')) {
      if (link.pathname.endsWith("/flashcards/") === (id === "flashcards"))
        link.setAttribute("aria-current", "location");
      else link.removeAttribute("aria-current");
    }
    for (const link of all("a", modes)) {
      const active = link.hash === "#" + id;
      link.className = active ? "primary" : "secondary";
      if (active) link.setAttribute("aria-current", "true");
      else link.removeAttribute("aria-current");
    }
    if (location.hash === "#flashcards" || location.hash === "#quiz")
      modes.scrollIntoView({ block: "nearest" });
  }
  activate();
  addEventListener("hashchange", activate);
}
