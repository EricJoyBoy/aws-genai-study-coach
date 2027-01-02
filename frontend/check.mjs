import { checkLinks, checkReader } from "./check-reader.mjs";
import { checkLanguage } from "./check-language.mjs";
import { checkGuides } from "./check-guides.mjs";
import { checkCoaching } from "./check-coaching.mjs";
import { chromium } from "playwright-core";
import assert from "node:assert/strict";
import { readFile, mkdir, mkdtemp, writeFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";
import { once } from "node:events";

const root = fileURLToPath(new URL("../", import.meta.url));
const dir = await mkdtemp(join(tmpdir(), "coach-test-"));
const questions = JSON.parse(
  await readFile(join(root, "content/questions.json"), "utf8"),
);
const synthetic = process.argv.includes("--synthetic");
const fixtures = join(dir, "vault");
if (synthetic) {
  for (const folder of ["a", "b"])
    await mkdir(join(fixtures, folder), { recursive: true });
  await writeFile(
    join(fixtures, "a/Nota A.md"),
    "# Prima\n\n```python\n\tdemo_token\n\n```\n",
  );
  await writeFile(
    join(fixtures, "b/Nota A.md"),
    "# Seconda\n## Città\n## Costo\n\n## Costo\n",
  );
  await writeFile(
    join(fixtures, "a/Indice.md"),
    [
      "# Qui",
      "",
      "[Relativo](../b/Nota%20A.md#citt%C3%A0) [Locale](#qui)",
      "[[Nota A]] [[b/Nota A#Costo]] [Fuori](../../Nota.md)",
      "",
      "| Nota | Azione |",
      "| --- | --- |",
      "| [[b/Nota A\\|Uno]] | Prova |",
      "| [[b/Nota A|Due]] | Prova |",
      "",
      "`[[Ignora]]` ![Immagine](https://example.org/a.png)",
      "",
      "<script>throw new Error('inert')</script>",
    ].join("\n"),
  );
}
const server = spawn(
  ".venv/bin/python",
  [
    "-m",
    "uvicorn",
    "--no-access-log",
    "backend.main:app",
    "--host",
    "127.0.0.1",
    "--port",
    "0",
  ],
  {
    cwd: root,
    env: {
      ...process.env,
      DATA_DIR: dir,
      ...(synthetic ? { VAULT_PATH: fixtures } : {}),
    },
    stdio: ["ignore", "inherit", "pipe"],
  },
);
let browser;
try {
  const url = await new Promise((resolve, reject) => {
    server.stderr.on("data", (data) => {
      const match = String(data).match(/http:\/\/127\.0\.0\.1:\d+/);
      if (match) resolve(match[0]);
    });
    server.once("exit", () => reject(Error("Server non disponibile")));
    server.once("error", reject);
  });
  browser = await chromium.launch({ channel: "chrome", headless: true });
  const page = await browser.newPage({
    viewport: { width: 1440, height: 1000 },
    hasTouch: true,
  });
  page.setDefaultTimeout(6000);
  const errors = [];
  page.on("pageerror", (e) => errors.push(String(e)));
  page.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text());
  });
  await page.route("**/*", (r) => {
    if (
      r
        .request()
        .url()
        .startsWith(url + "/")
    )
      return r.continue();
    errors.push("Richiesta esterna");
    return r.abort();
  });
  await page.goto(url);
  const text = (s) => page.getByText(s, { exact: true });
  const button = (s) => page.getByRole("button", { name: s, exact: true });
  async function snap(name) {
    await page.evaluate(() => document.fonts.ready);
    if (process.env.SHOTS) {
      await mkdir(process.env.SHOTS, { recursive: true });
      await page.screenshot({
        path: join(process.env.SHOTS, name + ".png"),
        fullPage: true,
        animations: "disabled",
      });
    }
    assert.equal(
      await page.evaluate(
        () => document.documentElement.scrollWidth > window.innerWidth,
      ),
      false,
      name,
    );
  }
  await button("Start quick check").waitFor();
  assert.equal(await page.title(), "Today · Study Coach");
  assert.equal(await page.locator("html").getAttribute("lang"), "en");
  assert.equal(await page.locator(".language-switch").count(), 0);
  await text("Try 5 exam scenarios").waitFor();
  assert.equal(await page.locator(".plan .activity").count(), 3);
  assert.equal(await page.locator("[data-accuracy]").innerText(), "—");
  await snap("home");
  await page.setViewportSize({ width: 320, height: 800 });
  await snap("small");
  await page.setViewportSize({ width: 390, height: 844 });
  await snap("phone");
  await page.setViewportSize({ width: 1280, height: 800 });
  const hasVault = (await page.locator(".count").textContent()) === "105";
  if (hasVault) {
    await page.getByRole("searchbox").fill("Hybrid Search");
    await page
      .locator(".row-action")
      .filter({ hasText: "Hybrid Search" })
      .first()
      .click();
    await page.locator(".markdown h1").waitFor();
    await button("Mark as read").click();
    await button("Read").waitFor();
    await page.locator(".markdown .wiki.ok").first().click();
    await page
      .locator(".markdown h1")
      .filter({ hasNotText: "Hybrid Search" })
      .waitFor();
    await button("Back").click();
    await page
      .locator(".markdown h1")
      .filter({ hasText: "Hybrid Search" })
      .waitFor();
    await button("Back to library").first().click();
    await page.getByRole("searchbox").waitFor();
    assert.equal(
      await page.getByRole("searchbox").inputValue(),
      "Hybrid Search",
    );
    await page.locator('a[href="#today"]').first().click();
    // The reference reader just used one five-minute block. Verify the adjusted
    // plan before starting a fresh budget for the same checks as a clean profile.
    await text("Done today · 1 reading").waitFor();
    await page.getByLabel("Study time today").selectOption("10");
    await text("2 questions · 4 min").waitFor();
    await text("1 card · 1 min").waitFor();
    await button("Recalculate plan").click();
  }
  await page.getByLabel("Study time today").selectOption("10");
  assert.equal(await page.locator(".plan .activity").count(), 1);
  await page.getByTitle("Skip for today").first().click();
  await page.getByText("Postponed", { exact: true }).first().waitFor();
  await page.getByTitle("Restore", { exact: true }).first().click();
  await page.getByLabel("Study time today").selectOption("15");
  assert.equal(await page.locator(".plan .activity").count(), 2);
  await page.getByLabel("Study time today").selectOption("20");
  await button("Start quick check").click();
  const firstSet = ["rag-01", "agent-01", "safety-01", "cost-01", "eval-01"];
  for (let i = 0; i < 5; i++) {
    const q = questions.find((q) => q.id === firstSet[i]);
    assert.equal(q.task[0], String(i + 1));
    await text(q.question).waitFor();
    if (!i) await snap("quiz");
    const opt = q.options.find((o) => q.correct.includes(o.id) === !!i);
    await text(opt.text).click();
    await button("Submit answer").click();
    await text(i ? "Correct answer" : "Incorrect answer").waitFor();
    if (hasVault && !i) {
      const quizUrl = page.url();
      const trigger = button("Hybrid Search");
      await trigger.focus();
      const scroll = await page.evaluate(() => window.scrollY);
      await page.keyboard.press("Enter");
      const heading = page.locator(".markdown .highlight");
      await heading.waitFor();
      assert.equal(await heading.innerText(), "When to Use");
      await page.locator(".source-card .matched").waitFor();
      await snap("reader");
      const start = page.url();
      const top = await page
        .locator(".reading-scroll")
        .evaluate((el) => el.scrollTop);
      await page
        .locator(".markdown .wiki")
        .filter({ hasText: "RAG Troubleshooting" })
        .click();
      const linked = page
        .locator(".markdown h1")
        .filter({ hasText: "RAG Troubleshooting" });
      await linked.waitFor();
      await page.goBack();
      await heading.waitFor();
      assert.equal(page.url(), start);
      assert(
        Math.abs(
          (await page
            .locator(".reading-scroll")
            .evaluate((el) => el.scrollTop)) - top,
        ) < 3,
      );
      await page.goForward();
      await linked.waitFor();
      await page.reload();
      await linked.waitFor();
      await button("Back").click();
      await heading.waitFor();
      await page.reload();
      await heading.waitFor();
      assert.equal(await heading.innerText(), "When to Use");
      await page.keyboard.press("Escape");
      await text("Incorrect answer").waitFor();
      assert.equal(page.url(), quizUrl);
      await page.waitForFunction(
        () => document.activeElement?.id === "ref-rag-01",
      );
      assert(
        Math.abs((await page.evaluate(() => window.scrollY)) - scroll) < 3,
      );
      assert.equal(
        await page.locator(".incorrect[aria-pressed=true]").count(),
        1,
      );
      const saved = await (await page.request.get(url + "/api/state")).json();
      assert.equal(saved.history.length, 1);
      assert.equal(saved.history[0].items.filter((x) => x.selected).length, 1);
    }
    if (i === 1) {
      await page.goto(url + "/#today");
      await page.reload();
      await text("Question 3 of 5").first().waitFor();
      await snap("resume");
      await button("Resume quiz").click();
    } else await button(i === 4 ? "View results" : "Next question").click();
  }
  await text("4 / 5 correct").waitFor();
  await page.reload();
  await text("4 / 5 correct").waitFor();
  await page.goto(url + "/#today");
  await button("Review 1 mistake").waitFor();
  assert.equal(await page.locator("[data-accuracy]").innerText(), "80%");
  assert.equal(await page.locator(".progress-ring b").innerText(), "25%");
  await snap("mistakes");
  await button("Review 1 mistake").click();
  await text(
    questions[0].options.find((o) => questions[0].correct.includes(o.id)).text,
  ).click();
  await button("Submit answer").click();
  await button("View results").click();
  await text("1 / 1 correct").waitFor();
  await page.locator('a[href="#history"]').first().click();
  await text("4 / 5").waitFor();
  await text("1 / 1").waitFor();
  await page.locator('a[href="#flashcards"]').first().click();
  await button("Study 5 cards").click();
  await button("Show answer").click();
  await button("Good").click();
  await text("Card 2 of 5").waitFor();
  await page.locator('a[href="#statistics"]').first().click();
  await text("80%").waitFor();
  await snap("stats");
  await page.setViewportSize({ width: 390, height: 844 });
  for (const [view, title] of Object.entries({
    quiz: "Quiz",
    library: "Library",
    path: "Study path",
    flashcards: "Flashcards",
    settings: "Settings",
    statistics: "Statistics",
    history: "History",
  })) {
    await button("Open menu").click();
    await page
      .locator('aside a[href="#' + view + '"]')
      .first()
      .click();
    await page.waitForURL("**/#" + view);
    await page.locator("h1").filter({ hasText: title }).waitFor();
    await snap("phone-" + view);
  }
  if (hasVault) await checkReader({ page, url, snap });
  if (synthetic) await checkLinks(page, url);
  await checkLanguage({ page, url, snap, hasVault, questions });
  await checkGuides({ page, url, snap, hasVault, questions });
  await checkCoaching({ page, url, snap, hasVault, questions });
  await page.setViewportSize({ width: 1440, height: 940 });
  await page.goto(url + "/#library");
  await page.locator('.library-tabs a[href="#lessons"]').click();
  const lessons = page.locator(".lesson-preview");
  await lessons.nth(7).waitFor();
  assert.equal(await lessons.count(), 8);
  await snap("lessons");
  await page.setViewportSize({ width: 320, height: 800 });
  await snap("lessons-mobile");
  const search = page.getByRole("searchbox", {
    name: "Search lessons or skills",
  });
  await search.fill("2.2.2");
  await page.reload();
  await button("Serving Large Models").waitFor();
  assert.equal(await lessons.count(), 1);
  await button("Serving Large Models").click();
  await text("Separate download from startup").first().waitFor();
  await button("Mark as read").click();
  await button("Read").waitFor();
  await button("Back to lessons").first().click();
  assert.equal(await search.inputValue(), "2.2.2");
  await lessons.getByRole("link", { name: "Review 3 cards" }).click();
  await text("Card 1 of 3").waitFor();
  await page.goBack();
  const created = page.waitForResponse(url + "/api/sessions");
  await lessons.getByRole("button", { name: "Practice 3 questions" }).click();
  const session = await (await created).json();
  assert.deepEqual(session.items.map((q) => q.skill).sort(), [
    "2.2.2",
    "4.2.5",
    "4.2.5",
  ]);
  await text(session.items[0].question).waitFor();
  await page.setViewportSize({ width: 1440, height: 940 });
  await page.goto(url + "/#comparisons");
  await page.locator(".compare-card").first().waitFor();
  assert.equal(await page.locator(".compare-card").count(), 8);
  await snap("comparison-hub");
  await page
    .getByRole("searchbox", { name: "Search comparisons" })
    .fill("hybrid");
  await page.locator(".compare-card").click();
  await page.locator(".comparison-matrix input").last().check();
  await page.locator(".compare-cases input").last().check();
  await page.locator(".compare-scenario:visible summary").click();
  assert.equal(
    await page.locator(".compare-scenario:visible h3").innerText(),
    "Hybrid search",
  );
  await snap("comparison-detail");
  await page.setViewportSize({ width: 320, height: 840 });
  await snap("comparison-phone");
  await button("Find a product code").click();
  await text(questions[0].question).waitFor();
  await text(questions[0].options[0].text).click();
  await button("Submit answer").click();
  await page.locator(".exam-reasoning").waitFor();
  await snap("reasoning-phone");
  await button("Try the other scenario").click();
  await text(questions[1].question).waitFor();
  assert.deepEqual(errors, []);
  console.log(
    "OK · desktop, mobile, sessione 4/5, ripasso 1/1, flashcard e statistiche. Vault di riferimento:",
    hasVault,
  );
} finally {
  if (browser) await browser.close();
  server.kill();
  if (server.exitCode === null && server.signalCode === null)
    await once(server, "exit");
  await rm(dir, { recursive: true, force: true });
}
