import assert from "node:assert/strict";

export async function checkGuides({ page, url, snap, hasVault, questions }) {
  const button = (name) => page.getByRole("button", { name, exact: true });
  const text = (value) => page.getByText(value, { exact: true });
  const search = page.getByRole("searchbox", {
    name: "Search guides or skills",
  });
  const filter = (name) => page.getByLabel(name, { exact: true });
  const fits = async (label) =>
    assert.ok(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= window.innerWidth,
      ),
      label,
    );
  const state = await (await page.request.get(url + "/api/state")).json();
  const guides = state.guides;
  assert.equal(state.guideError, null);
  assert.equal(guides.length, 58);
  const bySkill = new Map();
  const applied = new Map();
  for (const { id, title, bindings } of guides) {
    for (const b of bindings) {
      assert.equal(b.available, true, id);
      if (hasVault) assert.ok(b.noteId, id);
      const q = questions.find((q) => q.id === b.questionId);
      assert.equal(q.skill, b.skill);
      assert.equal(q.version, b.version);
      assert.deepEqual(state.questions.find((x) => x.id === q.id).card, q.card);
      const bank = b.practiceSet === 2 ? applied : bySkill;
      if (!bank.has(q.skill)) bank.set(q.skill, { q, links: [] });
      const entry = bank.get(q.skill);
      assert.equal(entry.q.id, q.id);
      entry.links.push(b.title ?? title);
    }
  }
  assert.equal(bySkill.size, 76);
  assert.equal(applied.size, 14);
  assert.equal(
    new Set([...bySkill.keys()].map((skill) => skill.slice(0, 3))).size,
    20,
  );
  const phaseSkills = (n, set = 1) =>
    new Set(
      guides.flatMap((g) =>
        g.bindings
          .filter((b) => b.phase === n && b.practiceSet === set)
          .map((b) => b.skill),
      ),
    );
  const phase = (n) =>
    page.locator('.guide-phases a[href="#guides/phase/' + n + '"]');
  assert.equal(phaseSkills(1).size, 5);
  assert.equal(phaseSkills(2).size, 15);
  assert.equal(bySkill.get("1.5.1").links.length, 2);

  await page.setViewportSize({ width: 1440, height: 940 });
  await page.goto(url + "/#library");
  await page.locator('.library-tabs a[href="#guides"]').click();
  await button("Practice 90 questions").waitFor();
  const previews = page.locator(".guide-preview");
  assert.equal(await previews.count(), 58);
  await phase(1).click();
  await button("Practice 5 skills").waitFor();
  assert.equal(await previews.count(), 6);
  await snap("guides");
  await page.setViewportSize({ width: 390, height: 844 });
  await snap("guides-phone");
  await button("Filter guides").click();
  assert.equal(await filter("Original language").count(), 0);
  assert.ok(guides.every((g) => g.language === "en"));
  await filter("Domain").selectOption("3");
  assert.equal(await previews.count(), 1);
  await filter("Access").selectOption("cloud");
  await page
    .getByText("No guides match your search", { exact: false })
    .waitFor();
  assert.equal(await page.locator(".guide-list .primary").count(), 0);
  await filter("Domain").selectOption("");
  assert.equal(await previews.count(), 2);
  await filter("Domain").selectOption("1");
  await filter("Objective").selectOption("1.5");
  await filter("Skill").selectOption("1.5.1");
  assert.equal(await previews.count(), 1);
  await page.locator("#guide-bedrock-samples-chunking").waitFor();
  await button("Clear filters").click();
  await page.setViewportSize({ width: 1440, height: 940 });
  await search.fill("1.5.1");
  await button("Practice 1 skill").waitFor();
  assert.equal(await previews.count(), 2);
  await filter("Skill").selectOption("1.5.1");
  await page.reload();
  await page.locator("#guide-certup-chunking").waitFor();
  assert.equal(await search.inputValue(), "1.5.1");
  assert.equal(await filter("Skill").inputValue(), "1.5.1");
  assert.equal(await previews.count(), 2);
  await page.locator("#guide-certup-chunking").click();
  await page.waitForURL("**/#guides/certup-chunking/1.5.1");
  await page
    .getByRole("heading", { name: "Chunking technical manuals" })
    .waitFor();
  await page.goBack();
  await button("Practice 1 skill").waitFor();
  assert.equal(await search.inputValue(), "1.5.1");
  assert.equal(await filter("Skill").inputValue(), "1.5.1");
  assert.equal(await previews.count(), 2);
  await button("Clear filters").click();

  async function completePhase(number, count, bank = bySkill) {
    // Follow the order of the actual session. Answers are shuffled on the server.
    const created = page.waitForResponse(url + "/api/sessions");
    await button("Practice " + count + " skills").click();
    const { items } = await (await created).json();
    assert.equal(items.length, count);
    assert.deepEqual(new Set(items.map((q) => q.skill)), phaseSkills(number));
    for (const [i, item] of items.entries()) {
      const { q, links } = bank.get(item.skill);
      assert.equal(item.id, q.id);
      assert.equal(item.correct, null);
      assert.equal(item.explanations, null);
      await text(q.question).waitFor();
      await fits("Question " + q.id);
      assert.equal(await page.locator(".guide-links").count(), 0);
      const submit = button("Submit answer");
      if (q.correct.length === 2) await text("Choose 2 answers").waitFor();
      for (const key of q.correct) {
        assert.ok(await submit.isDisabled());
        await text(q.options.find((o) => o.id === key).text).click();
        if (q.correct.length === 2 && key === q.correct[0]) {
          const chosen = page.locator(".chosen[aria-pressed=true] .grow");
          const expected = q.options.find((o) => o.id === key).text;
          assert.equal(await chosen.innerText(), expected, q.id);
          await page.reload();
          await text(q.question).waitFor();
          assert.equal(await chosen.innerText(), expected, q.id);
          assert.ok(await submit.isDisabled());
        }
      }
      await submit.click();
      await text("Correct answer").waitFor();
      await fits("Feedback " + q.id);
      const feedback = await page.locator(".feedback > p").allTextContents();
      assert.deepEqual(
        feedback,
        item.options.map(
          ({ id }, index) =>
            String.fromCharCode(65 + index) +
            " · " +
            q.options.find((o) => o.id === id).explanation,
        ),
      );
      const targets = await page
        .locator(".feedback .guide-links button")
        .allTextContents();
      assert.deepEqual(
        targets.map((title) => title.trim()).sort(),
        links.sort(),
      );
      if (!i || q.skill === "3.3.3" || number === 3 || bank === applied) {
        const current = page.url();
        await button(links[0]).click();
        await page.locator("#guide-card").waitFor();
        assert.equal(
          await page.locator("#guide-card").getAttribute("href"),
          "#flashcards/" + q.id,
        );
        if (
          q.skill === "3.3.3" ||
          (number === 3 && !["1.2.1", "1.2.4"].includes(q.skill))
        ) {
          await page.locator("#guide-case").waitFor();
          assert.equal(await page.locator("#guide-case").inputValue(), q.skill);
        }
        await button("Back to quiz").click();
        await text("Correct answer").waitFor();
        assert.equal(page.url(), current);
        assert.deepEqual(
          await page.locator(".option .grow").allTextContents(),
          item.options.map((o) => o.text),
        );
      }
      await button(
        i === items.length - 1 ? "View results" : "Next question",
      ).click();
    }
    await text(count + " / " + count + " correct").waitFor();
  }
  await completePhase(1, 5);
  await page.goto(url + "/#guides");
  await phase(2).click();
  await button("Practice 15 skills").waitFor();
  assert.equal(await previews.count(), 14);
  await snap("guides-l2");
  const shared = guides.find((g) => g.id === "alaudeen-part-2");
  assert.deepEqual(shared.bindings.map((b) => b.skill).sort(), [
    "2.5.1",
    "3.3.3",
  ]);
  await search.fill("3.3.3");
  await button("Practice 1 skill").waitFor();
  assert.equal(await previews.count(), 1);
  await previews.click();
  const pick = page.locator("#guide-case");
  await pick.waitFor();
  assert.equal(await pick.inputValue(), "3.3.3");
  await page.getByText("Worked example", { exact: true }).click();
  const b = shared.bindings.find((b) => b.skill === "3.3.3");
  await text(b.example).waitFor();
  await page.setViewportSize({ width: 390, height: 844 });
  await snap("shared-phone");
  await pick.selectOption("2.5.1");
  await page.waitForURL("**/#guides/" + shared.id + "/2.5.1");
  await page.reload();
  await pick.waitFor();
  assert.equal(await pick.inputValue(), "2.5.1");
  const gateway = bySkill.get("2.5.1").q;
  await text(
    shared.bindings.find((b) => b.skill === "2.5.1").example,
  ).waitFor();
  assert.equal(
    await page
      .getByRole("link", { name: "AWS technical reference" })
      .getAttribute("href"),
    gateway.source,
  );
  await page.setViewportSize({ width: 1440, height: 940 });
  if (hasVault) {
    await page.locator("#guide-note").click();
    const card = page.locator(".source-card").filter({ hasText: gateway.id });
    await card.locator(".matched").waitFor();
    assert.match(await card.locator("p").first().innerText(), /10 ?MB/);
    assert.ok(await card.locator(".source-quiz button").isEnabled());
    await page.locator("#section-" + shared.id).click();
    assert.equal(await pick.inputValue(), "2.5.1");
    await button("Back to note").click();
    await button("Back to guides").first().click();
  }
  await button("Back to guides").click();
  await button("Practice 1 skill").waitFor();
  assert.equal(await search.inputValue(), "3.3.3");
  await button("Clear filters").click();
  await page.setViewportSize({ width: 320, height: 800 });
  await fits("Phase 2 mobile controls");
  async function reviewPhase(number, count, bank = bySkill) {
    const review = page.getByRole("link", {
      name: "Review " + count + " cards",
    });
    await review.click();
    await text("Card 1 of " + count).waitFor();
    const cards = new Set();
    for (let n = 1; n <= count; n++) {
      await text("Card " + n + " of " + count).waitFor();
      const front = await page.locator(".flash h2").innerText();
      const q = questions.find((q) => q.card.front === front);
      assert.equal(q.id, bank.get(q.skill).q.id);
      cards.add(q.skill);
      await button("Show answer").click();
      await text(q.card.back).waitFor();
      await fits("Flashcard " + q.id);
      if (
        q.skill === "3.3.3" ||
        q.skill === "1.5.6" ||
        (bank === applied && q.skill === "2.1.4")
      ) {
        await page.locator(".flash .guide-links button").click();
        assert.equal(
          await pick.inputValue(),
          bank === applied ? q.id : q.skill,
        );
        await button("Back to flashcards").click();
        await text(q.card.back).waitFor();
      }
      await button("Good").click();
    }
    assert.deepEqual(cards, phaseSkills(number));
    await text(
      "You reviewed " +
        count +
        " cards. Your new review dates have been saved.",
    ).waitFor();
    await page.goBack();
  }
  await reviewPhase(2, 15);
  await completePhase(2, 15);
  await fits("Phase 2 results");
  await page.setViewportSize({ width: 1440, height: 940 });
  await page.goto(url + "/#guides");
  await phase(3).click();
  await button("Practice 16 skills").waitFor();
  assert.equal(phaseSkills(3).size, 16);
  assert.equal(await previews.count(), 8);
  await snap("guides-l3");
  const cases = guides.flatMap((g) =>
    g.bindings.filter((b) => b.phase === 3).map((b) => ({ g, b })),
  );
  for (const { g, b } of cases) {
    const suffix = g.bindings.length > 1 ? "/" + b.skill : "";
    const path = "#guides/" + g.id + suffix;
    assert.equal(
      await page.locator('.guide-preview a[href="' + path + '"]').count(),
      1,
      b.skill,
    );
  }
  await page
    .locator('.guide-more a[href="#guides/alaudeen-part-1/1.5.6"]')
    .click();
  await pick.waitFor();
  assert.equal(await pick.inputValue(), "1.5.6");
  await button("Back to guides").click();
  await search.fill("1.4.4");
  await button("Practice 1 skill").waitFor();
  assert.equal(await previews.count(), 1);
  await previews.locator("h3 a").click();
  await pick.waitFor();
  assert.equal(await pick.inputValue(), "1.4.4");
  await text("Worked example").click();
  const chapter = guides.find((g) => g.id === "alaudeen-part-1");
  for (const c of chapter.bindings) {
    await pick.selectOption(c.skill);
    await text(c.title ?? chapter.title)
      .first()
      .waitFor();
    await text(c.summary ?? chapter.summary).waitFor();
    await text(c.example ?? chapter.example).waitFor();
    await text(c.limitation ?? chapter.limitation).waitFor();
    assert.equal(
      await page.locator("#guide-card").getAttribute("href"),
      "#flashcards/" + c.questionId,
    );
    assert.equal(
      await page
        .getByRole("link", { name: "AWS technical reference" })
        .getAttribute("href"),
      bySkill.get(c.skill).q.source,
    );
  }
  await pick.selectOption("1.4.4");
  await page.reload();
  await pick.waitFor();
  assert.equal(await pick.inputValue(), "1.4.4");
  if (hasVault) {
    await page.locator("#guide-note").click();
    const card = page
      .locator(".source-card")
      .filter({ hasText: "aip-1-4-4-01" });
    await card.waitFor();
    assert.match(
      await card.locator("p").first().innerText(),
      /September 30, 2026/,
    );
    await page.locator("#section-alaudeen-part-1").click();
    assert.equal(await pick.inputValue(), "1.4.4");
    await button("Back to note").click();
    await button("Back to guides").first().click();
  }
  await page.setViewportSize({ width: 320, height: 800 });
  await fits("Confluence on mobile");
  await snap("confluence-l3");
  await button("Back to guides").click();
  await button("Practice 1 skill").waitFor();
  assert.equal(await search.inputValue(), "1.4.4");
  await button("Clear filters").click();
  await fits("Phase 3 controls");
  await reviewPhase(3, 16);
  await completePhase(3, 16);
  await fits("Phase 3 results");
  for (const [phaseNumber, count] of [
    [4, 14],
    [5, 6],
    [6, 10],
    [7, 10],
  ]) {
    await page.goto(url + "/#guides");
    await phase(phaseNumber).click();
    await button("Practice " + count + " skills").waitFor();
    assert.equal(phaseSkills(phaseNumber).size, count);
    await fits("Phase " + phaseNumber + " controls");
    await reviewPhase(phaseNumber, count);
    await completePhase(phaseNumber, count);
  }
  await page.setViewportSize({ width: 1440, height: 940 });
  await page.goto(url + "/#guides");
  await phase(4).click();
  assert.deepEqual(phaseSkills(4, 2), phaseSkills(4));
  await page.getByRole("link", { name: "Set 2 · Applied" }).click();
  await page.waitForURL("**/#guides/phase/4/2");
  await page.reload();
  await button("Practice 14 skills").waitFor();
  await snap("guides-l4");
  await search.fill("CertUp Italian");
  await button("Practice 3 skills").waitFor();
  assert.equal(await previews.count(), 3);
  assert.equal(await previews.filter({ hasText: "Italian link" }).count(), 3);
  for (const guide of guides.filter((g) => g.italianReading)) {
    await page.locator("#guide-" + guide.id).click();
    const reading = page.getByRole("link", { name: "CertUp · Italian lesson" });
    assert.equal(await reading.getAttribute("href"), guide.italianReading);
    assert.equal(await reading.getAttribute("hreflang"), "it");
    assert.match(await reading.getAttribute("rel"), /noopener noreferrer/);
    await button("Back to guides").click();
    await button("Practice 3 skills").waitFor();
  }
  await search.fill("2.1.4");
  await button("Practice 1 skill").waitFor();
  await page.locator("#guide-aws-2-1-4").click();
  const parallel = applied.get("2.1.4").q;
  assert.equal(await pick.inputValue(), parallel.id);
  await pick.selectOption("2.1.4");
  await page.waitForURL("**/#guides/aws-2-1-4/2.1.4");
  await pick.selectOption(parallel.id);
  await page.waitForURL("**/#guides/aws-2-1-4/" + parallel.id);
  await page.reload();
  assert.equal(await pick.inputValue(), parallel.id);
  await button("Back to guides").click();
  await button("Clear filters").click();
  await page.setViewportSize({ width: 320, height: 800 });
  await fits("Phase 4 practice set controls");
  await snap("guides-l4-mobile");
  await reviewPhase(4, 14, applied);
  await completePhase(4, 14, applied);
  await page.setViewportSize({ width: 1440, height: 940 });
  await page.goto(url + "/#path/1");
  await button(bySkill.get("1.5.3").links[0]).click();
  assert.equal(await pick.inputValue(), "1.5.3");
  await page.goto(url + "/#guides/certup-chunking");
  await text("Chunking technical manuals").first().waitFor();
  assert.equal(await pick.inputValue(), "1.5.1");
  await page.goto(url + "/#path/3");
  await page.locator('[id="path-3.3-' + shared.id + '"]').click();
  assert.equal(await pick.inputValue(), "3.3.3");
  if (hasVault) {
    await page.locator("#guide-note").click();
    const highlight = page.locator(".markdown .highlight");
    await highlight.waitFor();
    assert.equal(await highlight.innerText(), bySkill.get("3.3.3").q.section);
  }
  await page.goto(url + "/#guides/certup-architecture");
  await button("Practice this skill").waitFor();
  if (hasVault) {
    await page.locator("#guide-note").click();
    const highlight = page.locator(".markdown .highlight");
    await highlight.waitFor();
    assert.equal(await highlight.innerText(), bySkill.get("1.1.1").q.section);
  }
  await page.goto(url + "/#path/1");
  await page.locator("#path-1\\.5-certup-chunking").click();
  await button("Back to study path").waitFor();
  await text("Worked example").click();
  await text(guides.find((g) => g.id === "certup-chunking").example).waitFor();
  await page.reload();
  await page.locator(".guide-decision details[open] p").waitFor();
  const original = page.getByRole("link", { name: "Open original" });
  assert.equal(
    await original.getAttribute("href"),
    guides.find((g) => g.id === "certup-chunking").url,
  );
  assert.equal(await original.getAttribute("target"), "_blank");
  assert.match(await original.getAttribute("rel"), /noopener noreferrer/);
  await snap("guide-detail");
  const chunking = bySkill.get("1.5.1").q;
  assert.equal(
    await page
      .getByRole("link", { name: "AWS technical reference" })
      .getAttribute("href"),
    chunking.source,
  );
  const note = page.locator("#guide-note");
  if (hasVault) {
    await note.click();
    const heading = page.locator(".markdown .highlight");
    await heading.waitFor();
    assert.equal(await heading.innerText(), chunking.section);
    await page.locator("#section-bedrock-samples-chunking").click();
    await button("Back to note").click();
    await heading.waitFor();
    await page
      .locator(".source-quiz button")
      .filter({ hasText: chunking.id })
      .click();
    await text(chunking.question).waitFor();
    await page.goBack();
    await heading.waitFor();
    await button("Back to guides").first().click();
  } else if (!state.notes.some((n) => !n.lesson)) {
    assert.ok(await note.isDisabled());
    await text("This section is unavailable in your vault.").waitFor();
  }
  await page.setViewportSize({ width: 390, height: 844 });
  await page.locator("#guide-card").waitFor();
  await text("Worked example").click();
  await snap("guide-phone");
  await page.locator("#guide-card").click();
  await text(chunking.card.front).waitFor();
  assert.equal(await page.locator(".guide-links").count(), 0);
  await button("Show answer").click();
  await text(chunking.card.back).waitFor();
  await page
    .locator("#review-" + chunking.id + "-bedrock-samples-chunking")
    .click();
  await button("Back to flashcards").click();
  await text(chunking.card.back).waitFor();
  await button("Good").click();
  await text(
    "You reviewed 1 card. Your new review dates have been saved.",
  ).waitFor();
  await page.goto(url + "/#guides/certup-observability");
  await button("Practice this skill").click();
  await text(bySkill.get("4.3.2").q.question).waitFor();
  await snap("guide-quiz-phone");
  await page.goto(url + "/#quiz");
  await filter("Domain").selectOption("1");
  await filter("Number of questions").selectOption("57");
  const domainSession = page.waitForResponse(url + "/api/sessions");
  await button("Start quiz").click();
  const { items } = await (await domainSession).json();
  assert.equal(items.length, 57);
  assert.equal(new Set(items.map((item) => item.skill)).size, 28);
  assert.ok(items.every((item) => item.skill.startsWith("1.")));
  await text(items[0].question).waitFor();
  await page.goto(url + "/#quiz");
  await filter("Domain").selectOption("2");
  await filter("Number of questions").selectOption("50");
  const domain2 = page.waitForResponse(url + "/api/sessions");
  await button("Start quiz").click();
  const { items: integration } = await (await domain2).json();
  assert.equal(integration.length, 50);
  assert.equal(new Set(integration.map((item) => item.skill)).size, 25);
  assert.deepEqual(
    new Set(integration.map((item) => item.id)),
    new Set(questions.filter((q) => q.skill.startsWith("2.")).map((q) => q.id)),
  );
  await text(integration[0].question).waitFor();
  await page.goto(url + "/#statistics");
  await text("98 / 98").first().waitFor();
  await text(
    "197 questions in the catalog · 197 available · 0 skills without a question",
  ).waitFor();
  console.log(
    "OK · 58 guides, seven phases, 90 cases, shared reading, flashcards and review.",
  );
}
