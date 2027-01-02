// Progressive enhancement. All study material is present in the static HTML.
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

// One flag per item keeps concurrent tabs independent. Storage may be disabled.
const prefix = "aws-genai-study-coach:v1:";
const temporary = new Map();
function done(key) {
  try {
    return localStorage.getItem(prefix + key) === "1";
  } catch {
    return temporary.get(key) === true;
  }
}
function record(key, value = true) {
  temporary.set(key, value);
  try {
    if (value) localStorage.setItem(prefix + key, "1");
    else localStorage.removeItem(prefix + key);
  } catch {
    /* Keep the current session usable without persistence. */
  }
}
const read = find("[data-read]");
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
  const ring = find(".progress-ring");
  if (!ring) return;
  let completed = 0,
    total = 0;
  const counts = all("[data-progress]").map((label) => {
    const ids = label.dataset.items.split(" ");
    const count = ids.filter((id) => done(label.dataset.progress + ":" + id)).length;
    label.textContent = count;
    total += ids.length;
    completed += count;
    return count;
  });
  const a = (counts[0] / total) * 100,
    b = a + (counts[1] / total) * 100,
    c = (completed / total) * 100;
  ring.style.background =
    "conic-gradient(#7353ef 0 " +
    a +
    "%, #498eef " +
    a +
    "% " +
    b +
    "%, #ff994e " +
    b +
    "% " +
    c +
    "%, #eef0f7 " +
    c +
    "% 100%)";
  find("b", ring).textContent = (completed && c < 1 ? "<1" : Math.floor(c)) + "%";
}
if (read) {
  read.hidden = false;
  read.onclick = () => {
    const key = "lesson:" + read.dataset.read;
    record(key, !done(key));
    refresh();
  };
}
refresh();
addEventListener("pageshow", refresh);
addEventListener("storage", refresh);

function focusOn(element) {
  element.focus({ preventScroll: true });
  element.scrollIntoView({ block: "start" });
}
function setupSession(section) {
  const cards = section.dataset.session === "flashcards";
  const items = all("[data-item]", section);
  const result = find("[data-results]", section);
  const repeat = find("[data-repeat]", result);
  let queue = items,
    index = 0,
    score = 0,
    missed = [];
  function start(nextQueue) {
    queue = nextQueue;
    index = score = 0;
    missed = [];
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
    queue[0].hidden = false;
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
    if (!cards && queue.length === 1) {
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
      record("quiz:" + id);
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
    start(target ? [target] : items);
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
