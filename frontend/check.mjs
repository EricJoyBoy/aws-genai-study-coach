import { chromium } from "playwright-core";
import assert from "node:assert/strict";
import { readFile, mkdir, mkdtemp } from "node:fs/promises";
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
    env: { ...process.env, DATA_DIR: dir },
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
  await button("Inizia quiz").waitFor();
  await snap("home");
  await page.setViewportSize({ width: 390, height: 844 });
  await snap("phone");
  await page.setViewportSize({ width: 1280, height: 800 });
  const hasVault = (await page.locator(".count").textContent()) === "97";
  if (hasVault) {
    await page.getByRole("searchbox").fill("Hybrid Search");
    await page
      .locator(".row-action")
      .filter({ hasText: "Hybrid Search" })
      .first()
      .click();
    await page.locator("dialog h1").waitFor();
    await button("Segna letta").click();
    await button("Già letta").waitFor();
    await page.locator("dialog .wiki").first().click();
    await page
      .locator("dialog h1")
      .filter({ hasNotText: "Hybrid Search" })
      .waitFor();
    await button("Indietro").click();
    await page
      .locator("dialog h1")
      .filter({ hasText: "Hybrid Search" })
      .waitFor();
    await button("Chiudi nota").click();
    await page.locator('a[href="#oggi"]').first().click();
  }
  await page.getByLabel("Tempo per oggi").selectOption("10");
  await page.getByTitle("Rimanda per oggi").first().click();
  await page.getByText("Rinviato", { exact: true }).first().waitFor();
  await page.getByTitle("Ripristina", { exact: true }).first().click();
  await page.getByLabel("Tempo per oggi").selectOption("20");
  await button("Inizia quiz").click();
  for (let i = 0; i < 5; i++) {
    const q = questions[i];
    await text(q.question).waitFor();
    if (!i) await snap("quiz");
    const opt = q.options.find((o) => q.correct.includes(o.id) === !!i);
    await text(opt.text).click();
    await button("Conferma risposta").click();
    await text(i ? "Risposta corretta" : "Risposta errata").waitFor();
    if (hasVault && !i) {
      await button("Hybrid Search").click();
      await page.locator("dialog .highlight").waitFor();
      await snap("reader");
      await page.keyboard.press("Escape");
    }
    await button(i === 4 ? "Vedi risultati" : "Prossima domanda").click();
  }
  await text("4 / 5 risposte corrette").waitFor();
  await page.reload();
  await text("4 / 5 risposte corrette").waitFor();
  await button("Ripassa gli errori").click();
  await text(
    questions[0].options.find((o) => questions[0].correct.includes(o.id)).text,
  ).click();
  await button("Conferma risposta").click();
  await button("Vedi risultati").click();
  await text("1 / 1 risposte corrette").waitFor();
  await page.locator('a[href="#storico"]').first().click();
  await text("4 / 5").waitFor();
  await text("1 / 1").waitFor();
  await page.locator('a[href="#flashcard"]').first().click();
  await button("Studia 5 carte").click();
  await button("Mostra risposta").click();
  await button("Buono").click();
  await text("Carta 2 di 5").waitFor();
  await page.locator('a[href="#statistiche"]').first().click();
  await text("80%").waitFor();
  await snap("stats");
  await page.setViewportSize({ width: 390, height: 844 });
  for (const view of [
    "quiz",
    "libreria",
    "percorso",
    "flashcard",
    "impostazioni",
  ]) {
    await button("Apri menu").click();
    await page
      .locator('aside a[href="#' + view + '"]')
      .first()
      .click();
    await page.waitForURL("**/#" + view);
    await page
      .locator("h1")
      .filter({ hasText: new RegExp(view, "i") })
      .waitFor();
    await snap("phone-" + view);
  }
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
}
