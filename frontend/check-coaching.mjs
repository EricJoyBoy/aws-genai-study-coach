import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

export async function checkCoaching({ page, url, snap, hasVault, questions }) {
  const button = (name) => page.getByRole("button", { name, exact: true });
  const visit = (path) => page.goto(url + "/#" + path);
  const api = async (path, data) => {
    const endpoint = url + "/api/" + path;
    const r = data
      ? await page.request.post(endpoint, { data })
      : await page.request.get(endpoint);
    assert.ok(r.ok(), path + " " + r.status());
    return r.json();
  };
  const submit = button("Submit");
  const pick = async (text) => {
    await page.locator("button.option").filter({ hasText: text }).click();
    await page.locator("button.option[aria-pressed=true]").first().waitFor();
    await submit.click();
    await page.locator(".feedback [role=status]").waitFor();
  };
  await page.setViewportSize({ width: 390, height: 844 });
  await visit("quiz");
  await page.reload();
  const lesson = page
    .locator(".lesson-link:enabled")
    .filter({ hasText: "Retrieval strategy" });
  await lesson.press("Enter");
  await button("Hint").click();
  await button("Another hint").waitFor();
  assert.equal(await page.locator(".option").count(), 0);
  await page.reload();
  await button("Another hint").waitFor();
  await snap("guided-hint");
  await button("Show choices").click();
  await pick("generation temperature");
  await page.getByText(/Can a generation setting/).waitFor();
  await snap("guided-feedback");
  if (hasVault) {
    await button("Hybrid Search").click();
    await page
      .locator(".markdown .highlight")
      .filter({ hasText: "When to Use" })
      .waitFor();
    await page.locator(".reader-return").first().click();
  }
  await button("Change one constraint").click();
  await pick("Rerank all fifteen");
  assert.match(
    await page.locator(".feedback [role=status]").innerText(),
    /Correct/,
  );
  await visit("history");
  await page.getByText(/Hints used 1/).waitFor();
  await snap("guided-history");

  // Advance one deadline in this isolated backup, preserving the 168-hour relation.
  const backup = await api("backup");
  const { attempts, checks } = backup.coach;
  const check = checks[0];
  const initial = attempts.find((a) => a.id === check.origin);
  for (const [obj, field] of [
    [initial, "createdAt"],
    [initial, "ended"],
    [check, "dueAt"],
  ])
    obj[field] = new Date(Date.parse(obj[field]) - 8 * 86400000).toISOString();
  await api("restore", backup);
  await visit("today");
  await page.reload();
  const due = page
    .locator(".plan .row-action")
    .filter({ hasText: "Independent check" });
  await due.waitFor();
  await button("Later").click();
  await button("Restore check").click();
  await due.click();
  await button("Skip check").waitFor();
  assert.equal(
    await page
      .locator(".training .guide-links, .training a[href^='#tutor']")
      .count(),
    0,
  );
  await page.reload();
  await button("Skip check").waitFor();
  await snap("independent-check");
  const cases = JSON.parse(
    await readFile(
      new URL("../content/coach-cases.json", import.meta.url),
      "utf8",
    ),
  );
  const prompt = await page.locator(".training .question").innerText();
  const active = cases.find((q) => q.question === prompt);
  assert.equal(active.role, "check");
  await pick(active.options.find((o) => active.correct.includes(o.id)).text);
  await visit("statistics");
  await page.getByText("1 / 1 correct without help").waitFor();

  await page.setViewportSize({ width: 1300, height: 950 });
  await visit("quiz");
  await page
    .locator(".lesson-link")
    .filter({ hasText: "Retrieval granularity" })
    .click();
  await button("Show choices").click();
  await pick(questions.find((q) => q.id === "aip-1-5-1-01").options[0].text);
  const guides = page.locator(".training .guide-links button");
  assert.equal(await guides.count(), 2);
  for (const i of [0, 1]) {
    await guides.nth(i).click();
    await button("Back to guided practice").click();
    await page.locator(".feedback [role=status]").waitFor();
  }

  await visit("tutor");
  const ask = async (query) => {
    await page.getByLabel("Your question").fill(query);
    await button("Preview sources").click();
    await page
      .getByRole("heading", { name: query, exact: true })
      .first()
      .waitFor();
    assert.equal(await button("Send to Bedrock").count(), 0);
  };
  await ask("ZZZ99999999");
  await page.getByText(/couldn't find enough evidence/).waitFor();
  await page.setViewportSize({ width: 320, height: 800 });
  await ask("hybrid search");
  await page.locator(".source-excerpt").first().waitFor();
  await snap("source-tutor");
  await page.setViewportSize({ width: 1300, height: 950 });
  // Confirm the UI does not submit a question implicitly. No AWS config or credentials are used.
  let confirmations = 0;
  const previewURL = url + "/api/tutor/preview";
  const askURL = url + "/api/tutor/ask";
  const local = await api("tutor/preview", { question: "hybrid search" });
  const quote = local.passages[0].text.slice(0, 20);
  await page.route(previewURL, (r) =>
    r.fulfill({
      json: {
        ...local,
        previewId: "mock",
        model: "mock-model",
        region: "test",
        estimate: 0.01,
        blocked: null,
      },
    }),
  );
  await page.route(askURL, (r) => {
    assert.deepEqual(r.request().postDataJSON(), { previewId: "mock" });
    confirmations++;
    return r.fulfill({
      json: { claims: [{ text: "Simulated reply.", citation: "S1", quote }] },
    });
  });
  await page.getByLabel("Your question").fill("hybrid search");
  await button("Preview sources").click();
  await button("Send to Bedrock").waitFor();
  await page.getByLabel("Your question").fill("hybrid search?");
  await button("Send to Bedrock").waitFor({ state: "detached" });
  await page.getByLabel("Your question").fill("hybrid search");
  await button("Preview sources").click();
  assert.equal(confirmations, 0);
  await button("Send to Bedrock").click();
  await page.getByText("Simulated reply.").waitFor();
  assert.equal(confirmations, 1);
  await page.unroute(previewURL);
  await page.unroute(askURL);
  await button("Clear conversation").click();
  const guide = (await api("state")).guides.find(
    (g) => g.status === "reviewed" && g.id === "certup-chunking",
  );
  assert.ok(guide);
  await page
    .locator(".training fieldset select")
    .first()
    .selectOption("guide:" + guide.id);
  await ask(guide.title);
  await page.locator(".source-excerpt button").first().click();
  await button("Back to source tutor").click();
  await page.locator(".source-excerpt").first().waitFor();
  await visit("quiz");
  await page.locator(".lesson-link").first().waitFor();
  if (hasVault) {
    await page.setViewportSize({ width: 1300, height: 950 });
    const cases = JSON.parse(
      await readFile(
        new URL("../backend/coach-eval.json", import.meta.url),
        "utf8",
      ),
    );
    let opened = 0;
    for (const [id, query] of cases) {
      if (!id) continue;
      const expected = questions.find((q) => q.id === id);
      await visit("tutor");
      await ask(query);
      const citation = page
        .locator(".source-excerpt button")
        .filter({ hasText: expected.note + " · " + expected.section + " · L" })
        .first();
      const line = Number((await citation.innerText()).match(/L(\d+)$/)[1]);
      await citation.click();
      const target = page.locator(".markdown .highlight").first();
      await target.waitFor();
      const reached = await target.evaluate((el, n) => {
        const box = el.getBoundingClientRect();
        return (
          Number(el.dataset.line) <= n &&
          Number(el.dataset.end || el.dataset.line) >= n &&
          box.bottom > 0 &&
          box.top < innerHeight
        );
      }, line);
      assert.ok(reached, id + " · L" + line);
      opened++;
    }
    assert.equal(opened, 15);
    console.log("OK · 15 tutor citations open the expected passages.");
  }
  console.log(
    "OK · Guided practice, contrast, independent check, backup, sources.",
  );
}
