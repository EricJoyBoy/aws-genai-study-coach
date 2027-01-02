// Load the finished artifact at its real subpath, with no network access.
import { chromium } from "playwright-core";
import { readFileSync } from "node:fs";
import assert from "node:assert/strict";
import { resolve } from "node:path";

const root = "https://ericjoyboy.github.io/aws-genai-study-coach/";
const dist = resolve("website/dist");
const paths = Array.from(
  readFileSync(dist + "/sitemap.xml", "utf8").matchAll(/<loc>(.*?)<\/loc>/g),
  (m) => m[1],
);
const browser = await chromium.launch({ channel: "chrome", headless: true });
const errors = [];
async function tab(javaScriptEnabled = true) {
  const page = await browser.newPage({
    javaScriptEnabled,
    viewport: { width: 1440, height: 1000 },
  });
  page.setDefaultTimeout(4500);
  page.on("pageerror", (error) => errors.push(String(error)));
  await page.route("**/*", (route) => {
    const url = route.request().url();
    if (!url.startsWith(root)) {
      errors.push("Unexpected request " + url);
      return route.abort();
    }
    const filename = url.slice(root.length).split("#")[0];
    return route.fulfill({
      path: dist + "/" + filename + (filename.endsWith("/") || !filename ? "index.html" : ""),
    });
  });
  return page;
}
try {
  const page = await tab();
  const go = (path) => page.goto(root + path);
  const click = (selector) => page.locator(selector).click();
  async function capture(name) {
    if (process.env.PAGES_SHOTS)
      await page.screenshot({ path: resolve(process.env.PAGES_SHOTS, name + ".png") });
  }
  await go("");
  await page.evaluate(() => document.fonts.ready);
  await capture("desktop");
  await click(".hero .start");
  let session = page.locator("#quiz");
  async function answer() {
    const question = session.locator("[data-item]:visible");
    assert.ok(await question.locator(".exam-reasoning").isHidden());
    const check = question.locator("[data-check]");
    const options = question.locator('input[data-answer="yes"]');
    for (let i = 0; i < (await options.count()); i++) {
      assert.ok(await check.isDisabled());
      await options.nth(i).check();
    }
    await check.click();
    assert.ok(await question.locator(".exam-reasoning").isVisible());
    assert.ok(
      (await question.locator("h2").innerText()).includes(
        await question.locator(".exam-reasoning mark").innerText(),
      ),
    );
    assert.equal(await question.locator("[role=status]").innerText(), "Correct");
    assert.ok(await question.locator(".feedback p").first().isVisible());
    await question.locator("[data-next]").click();
  }
  for (let i = 0; i < 5; i++) await answer();
  assert.match(await session.locator("[data-results] p").innerText(), /5 of 5/);
  await click("#quiz [data-restart]");
  await click('#quiz [data-item]:visible input[data-answer="no"] >> nth=0');
  await click("#quiz [data-item]:visible [data-check]");
  assert.equal(await page.locator("[role=status]:visible").innerText(), "Incorrect");
  await click(".search");
  await page.locator("#finder input").fill("3.2.2");
  await page.keyboard.press("Enter");
  await page.waitForURL(/3-2-/);
  const multi = await session.locator("[data-item]:has(input[type=checkbox])").count();
  assert.ok(multi > 0);
  const length = await session.locator("[data-item]").count();
  for (let i = 0; i < length; i++) await answer();
  await click("#quiz [data-results] a");
  await page.locator("#flashcards:visible").waitFor();
  async function rate(again) {
    await click(".flash:visible summary");
    await click(".flash:visible " + (again ? "[data-review]" : "[data-got]"));
  }
  for (let i = 0; i < length; i++) await rate(i === 0);
  await click("#flashcards [data-repeat]");
  await rate(false);
  assert.match(await page.locator("#flashcards [data-results] p").innerText(), /1 of 1/);
  await go("lessons/");
  await page.locator(".lesson-card").first().click();
  await click("[data-read]");
  await go("");
  assert.deepEqual(await page.locator("[data-progress]").allTextContents(), [
    "1",
    String(length + 5),
    String(length),
  ]);
  await click('nav a[href$="/comparisons/"]');
  assert.equal(await page.locator(".compare-card").count(), 8);
  await capture("hub");
  await click('.compare-card[href$="/grounding-vs-relevance/"]');
  await page.locator(".comparison-matrix input").last().check();
  await click(".compare-scenario:visible summary");
  assert.equal(await page.locator(".compare-scenario:visible h3").innerText(), "Relevance");
  await page.locator(".compare-cases input").last().check();
  await click(".compare-scenario:visible summary");
  assert.equal(await page.locator(".compare-scenario:visible h3").innerText(), "Grounding");
  await capture("comparison");
  await click('.comparison a[href$="#aip-3-1-3-02"]');
  await page.locator("#aip-3-1-3-02:visible").waitFor();
  await answer();
  assert.match(await session.locator("[data-results] p").innerText(), /1 of 1/);
  await click("#quiz [data-restart]");
  await page.locator("#quiz [data-item]:visible").waitFor();
  await answer();
  assert.equal(await session.locator("[data-item]:visible").count(), 1);
  await go("");
  await page.setViewportSize({ width: 390, height: 844 });
  await capture("mobile");
  await click(".hamburger");
  await click('nav a[href$="/rag/"]');
  await page.waitForURL(root + "rag/");
  for (const url of paths) {
    await page.goto(url);
    await page.evaluate(() => document.fonts.ready);
    for (const width of [320, 390, 768, 1060, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
      assert.ok(overflow <= 1, url + " overflows by " + overflow + " at width " + width);
    }
    if (url.endsWith("/practice-questions/")) await capture("quiz");
    if (url.endsWith("/vector-search-operations/")) await capture("lesson");
  }
  const staticPage = await tab(false);
  await staticPage.goto(root + "comparisons/semantic-vs-hybrid-search/");
  await staticPage.locator(".compare-cases input").last().check();
  await staticPage.locator(".compare-scenario:visible summary").click();
  assert.equal(
    await staticPage.locator(".compare-scenario:visible h3").innerText(),
    "Hybrid search",
  );
  await staticPage.goto(root + "practice-questions/");
  assert.equal(await staticPage.locator(".question:visible").count(), 5);
  await staticPage.locator("details summary").first().click();
  assert.ok(await staticPage.locator("details p").first().isVisible());
  assert.deepEqual(errors, []);
  console.log(
    "Chrome passed for mobile and desktop, navigation, search, single and multiple answers, scores, cards, progress and static content.",
  );
} finally {
  await browser.close();
}
