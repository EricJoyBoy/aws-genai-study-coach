import assert from "node:assert/strict";

export async function checkLanguage({ page, url, snap, hasVault, questions }) {
  const button = (name) => page.getByRole("button", { name, exact: true });
  const text = (value) => page.getByText(value, { exact: true });
  const nav = (path) =>
    page
      .locator('aside a[href="#' + path + '"]')
      .first()
      .click();

  // An old browser preference or bookmark must still open the English site.
  await page.setViewportSize({ width: 1440, height: 940 });
  await page.evaluate(() =>
    localStorage.setItem("study-language", JSON.stringify("it")),
  );
  await page.goto(url + "/?lang=it#storico");
  await text("Quiz sessions").waitFor();
  assert.equal(page.url(), url + "/#history");
  assert.equal(await page.title(), "History · Study Coach");
  assert.equal(await page.locator("html").getAttribute("lang"), "en");
  assert.match(
    await page.locator('meta[name="description"]').getAttribute("content"),
    /^Practice for/,
  );
  assert.equal(await button("Italiano").count(), 0);
  assert.equal(await button("English").count(), 0);
  await text("RAG and hybrid search").waitFor();
  await text("Review mistakes").waitFor();
  await text("4 / 5").click();
  await text("4 / 5 correct").waitFor();
  await text(questions[0].question).click();
  await text("Incorrect answer").waitFor();
  for (const { explanation } of questions[0].options) {
    await page
      .locator(".feedback p")
      .filter({ hasText: explanation })
      .waitFor();
  }
  if (hasVault) {
    await button("Hybrid Search").click();
    await text("Claim supported").waitFor();
    await text("Bedrock · Configuring retrieval").waitFor();
    await page
      .getByText("HYBRID combines vector and text search.", { exact: false })
      .waitFor();
    assert.match(page.url(), /\/#library\//);
    await button("Reading preferences").click();
    await button("Close panel").waitFor();
    assert.equal(await page.locator(".language-switch").count(), 0);
    await button("Close panel").click();
    await button("Back to question 1/5").first().click();
    await text("Incorrect answer").waitFor();
  }
  await nav("path");
  await text("1.1 · Design a solution").waitFor();
  await page
    .getByText("Choose an architecture that meets latency", { exact: false })
    .waitFor();
  await nav("quiz");
  await page.getByLabel("Objective", { exact: true }).selectOption("1.3");
  const count = questions.filter((q) => q.task === "1.3").length;
  await text(
    count + " questions available. Read the explanations after each answer.",
  ).waitFor();
  // Objective 1.3 contains both single- and multiple-answer cases after phase 2.
  const q = questions.find((q) => q.id === "quality-01");
  await nav("path");
  const task = page
    .locator("section.task")
    .filter({ has: page.getByRole("heading", { name: /^1\.3 ·/ }) });
  await task.locator(".skill-details summary").click();
  await task
    .locator(".skill-details .activity")
    .filter({ hasText: q.skill })
    .getByRole("button", { name: "Practice" })
    .click();
  await text(q.question).waitFor();
  await text("Choose 2 answers").waitFor();
  assert.equal(await page.locator(".exam-reasoning").count(), 0);
  for (const o of q.options.filter((o) => q.correct.includes(o.id))) {
    await text(o.text).click();
  }
  await button("Submit answer").click();
  await text("Correct answer").waitFor();
  const options = await page.locator(".option .grow").allTextContents();
  const feedback = await page.locator(".feedback p").allTextContents();
  for (const [i, value] of options.entries()) {
    const { explanation } = q.options.find((o) => o.text === value);
    assert.equal(
      feedback[i],
      String.fromCharCode(65 + i) + " · " + explanation,
    );
  }
  await snap("feedback");
  assert.equal(
    await page.locator(".exam-reasoning mark").innerText(),
    q.reasoning.cue,
  );
  const other = questions.find((entry) => entry.id === q.reasoning.related);
  await button("Try the other scenario").click();
  await text(other.question).waitFor();
  assert.equal(await page.locator(".exam-reasoning").count(), 0);
  for (const o of other.options.filter((o) => other.correct.includes(o.id))) {
    await text(o.text).click();
  }
  await button("Submit answer").click();
  await text("Correct answer").waitFor();
  await button("View results").click();
  await text("2 / 2 correct").waitFor();
  await nav("flashcards");
  await text(questions[0].card.front).click();
  await button("Show answer").click();
  await text(questions[0].card.back).waitFor();
  await button("Good").click();
  await text(
    "You reviewed 1 card. Your new review dates have been saved.",
  ).waitFor();
  await page.goto(url + "/?lang=en#quiz");
  await text("Set up your quiz").waitFor();
  assert.equal(page.url(), url + "/#quiz");
  await page.reload();
  await text("Set up your quiz").waitFor();
  console.log(
    "OK · English interface and content, old bookmarks, history, multiple answers and cards.",
  );
}
