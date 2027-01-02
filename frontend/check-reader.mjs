import assert from "node:assert/strict";

// This runs against check.mjs's temporary server and isolated Chrome context.
export async function checkReader({ page, url, snap }) {
  const request = async (path) =>
    (await page.request.get(url + "/api/" + path)).json();
  const { notes } = await request("state");
  const byName = (name) => notes.find((n) => n.title === name);
  const open = async (name, section = "") => {
    const hash =
      "#library/" +
      byName(name).id +
      (section && "/" + encodeURIComponent(section));
    await page.goto(url + "/" + hash);
    await page.locator("article.markdown").filter({ visible: true }).waitFor();
    await page.getByRole("article", { name, exact: true }).waitFor();
  };
  const button = (name) => page.getByRole("button", { name, exact: true });
  const code = page.locator(".code-frame");
  await page.setViewportSize({ width: 1440, height: 940 });
  await open("Hybrid Search", "when-to-use");
  await page.locator(".source-card .matched").waitFor();
  const technical = page.locator(".source-links a").first();
  assert.match(await technical.getAttribute("href"), /kb-test-config\.html$/);
  assert.equal(await technical.getAttribute("target"), "_blank");
  assert.match(await technical.getAttribute("rel"), /noreferrer/);
  assert.match(await page.locator(".exam-link").innerText(), /1\.5\.4/);
  await page.getByText("Referenced by", { exact: false }).first().click();
  await page
    .locator(".connection summary")
    .filter({ hasText: "RAG Troubleshooting" })
    .click();
  await button("Open line 53").click();
  await page.locator("tr.highlight").waitFor();
  assert.match(await page.locator("tr.highlight").innerText(), /Hybrid Search/);
  await page
    .locator("tr.highlight .wiki")
    .filter({ hasText: "Hybrid Search" })
    .click();
  await page
    .getByRole("article", { name: "Hybrid Search", exact: true })
    .waitFor();
  await open("AWS CloudTrail", "event-types");
  for (const id of ["audit-01", "aip-3-3-4-02"]) {
    await page
      .locator(".source-card")
      .filter({ hasText: id })
      .locator(".matched")
      .waitFor();
  }
  await page.locator(".edition-note").waitFor();
  assert.match(
    await page.locator(".markdown").innerText(),
    /management events/,
  );
  await open("RAG Troubleshooting", "retrieval-quality-deep-dive");
  assert.equal(
    await page
      .locator(".source-card")
      .filter({ hasText: "rag-02" })
      .locator(".source-links a")
      .count(),
    2,
  );
  assert.match(await code.first().innerText(), /\[\[Hybrid Search\]\]/);
  assert.equal(await code.locator(".wiki").count(), 0);
  await open(
    "AWS Step Functions",
    "core-asl-example-document-processing-pipeline",
  );
  await code.first().locator(".hljs-attr").first().waitFor();
  const json = await code.first().locator("code").textContent();
  JSON.parse(json);
  assert.equal(json.trimEnd().split("\n").length, 93);
  await page
    .context()
    .grantPermissions(["clipboard-read", "clipboard-write"], { origin: url });
  await code.first().getByText("Copy", { exact: true }).click();
  await code.first().getByText("Copied", { exact: true }).waitFor();
  assert.equal(await page.evaluate(() => navigator.clipboard.readText()), json);
  await snap("json");

  for (const width of [390, 320]) {
    await page.setViewportSize({ width, height: 820 });
    await page.locator(".left-rail").waitFor({ state: "detached" });
    await snap("reader-" + width);
    const top = await page
      .locator(".reading-scroll")
      .evaluate((el) => el.scrollTop);
    await button("Contents").click();
    await page.locator("dialog[open]").waitFor();
    await page.keyboard.press("Escape");
    await page.locator("dialog").waitFor({ state: "detached" });
    assert(
      await button("Contents").evaluate((el) => document.activeElement === el),
      "Ritorno focus a Indice",
    );
    assert.equal(
      await page.locator(".reading-scroll").evaluate((el) => el.scrollTop),
      top,
    );
    await code.first().getByText("Wrap lines", { exact: true }).click();
    assert.equal(await code.first().locator("code").textContent(), json);
    await snap("reader-wrap-" + width);
  }
  await page.setViewportSize({ width: 390, height: 844 });
  await open("Hybrid Search", "when-to-use");
  await page.locator(".reader-switches button").last().tap();
  await page.locator("dialog .source-card").waitFor();
  await snap("reader-sources");
  await button("Close panel").tap();
  await button("Reading preferences").click();
  await button("Switch to dark mode").click();
  await button("Increase text size").click();
  await button("Close panel").click();
  await page.reload();
  await page.locator(".dark-reader article").waitFor();
  assert.equal(
    await page
      .locator(".markdown")
      .evaluate((el) => getComputedStyle(el).fontSize),
    "17px",
  );
  await button("Reading preferences").click();
  await button("Reset preferences").click();
  await button("Close panel").click();
  await open("AWS Strands", "complete-production-example");
  const python = code.last();
  await python.locator(".hljs-keyword").first().waitFor();
  await python.getByText("Wrap lines", { exact: true }).click();
  await snap("reader-python");
  await page.evaluate(() =>
    Object.defineProperty(navigator.clipboard, "writeText", {
      configurable: true,
      value: () => Promise.reject(new Error("permission denied")),
    }),
  );
  await python.getByText("Copy", { exact: true }).click();
  await python.getByRole("status").waitFor();
  assert.equal(
    await page.evaluate(() => window.getSelection().getRangeAt(0).toString()),
    await python.locator("code").textContent(),
  );
  await page.evaluate(() => delete navigator.clipboard.writeText);

  if (process.env.ALL_NOTES) {
    await page.setViewportSize({ width: 1440, height: 900 });
    let blocks = 0,
      links = 0;
    for (const note of notes) {
      const doc = await request("notes/" + note.id);
      assert.ok(
        doc.links.every((l) => l.status === "ok"),
        note.title,
      );
      await open(note.title);
      const expected = [
        ...doc.body.matchAll(/^([ \t]*)```[^\n]*\n([\s\S]*?)^\1```[ \t]*$/gm),
      ].map(([, indent, body]) =>
        body
          .split("\n")
          .map((line) =>
            line.startsWith(indent) ? line.slice(indent.length) : line,
          )
          .join("\n"),
      );
      const actual = await page.locator(".code-frame code").allTextContents();
      assert.equal(actual.length, expected.length, note.title);
      for (let i = 0; i < actual.length; i++)
        assert(actual[i] === expected[i], note.title + " · blocco " + i);
      blocks += actual.length;
      const rendered = await page.locator("article .wiki").count();
      if (rendered !== doc.links.length)
        console.warn(
          note.title +
            ": " +
            rendered +
            " link resi, " +
            doc.links.length +
            " indicizzati",
        );
      links += rendered;
    }
    assert.equal(blocks, 360);
    assert.equal(links, 1184);
    console.log(
      "OK ·",
      blocks,
      "blocchi integri e",
      links,
      "collegamenti nelle",
      notes.length,
      "note.",
    );
  }
}

export async function checkLinks(page, url) {
  const button = (name) => page.getByRole("button", { name, exact: true });
  await page.goto(url + "/#library");
  await page.locator(".row-action").filter({ hasText: "Indice" }).click();
  await page.locator(".markdown").waitFor();
  assert.equal(
    await page
      .locator(".markdown img,.markdown script,.markdown code .wiki")
      .count(),
    0,
  );
  assert.equal(await page.locator(".markdown .wiki").count(), 7);
  assert.equal(await page.locator(".markdown table td").count(), 4);
  await page.locator(".markdown .wiki").filter({ hasText: "Relativo" }).click();
  await page
    .locator(".markdown .highlight")
    .filter({ hasText: "Città" })
    .waitFor();
  await page.goBack();
  await page.locator(".markdown .wiki").filter({ hasText: "Locale" }).click();
  await page
    .locator(".markdown .highlight")
    .filter({ hasText: "Qui" })
    .waitFor();
  await page.locator(".markdown .ambiguous").first().click();
  await button("b/Nota A.md").click();
  await page.locator(".markdown h1").filter({ hasText: "Seconda" }).waitFor();
  await page.goBack();
  await page.locator(".markdown .ambiguous").last().click();
  await page.locator("dialog button").filter({ hasText: "line 5" }).click();
  await page.locator('.markdown .highlight[data-line="5"]').waitFor();
  await page.goBack();
  await page.locator(".markdown .blocked").click();
  await page.getByText("Path not allowed").waitFor();
  await page.keyboard.press("Escape");
  await page.locator(".reading").waitFor();
  await page.locator(".reader-return").click();
  const list = page.locator(".row-action").filter({ hasText: "Nota A" });
  await list.first().waitFor();
  assert.equal(page.url(), url + "/#library");
  assert.equal(await list.count(), 2);
  await list.filter({ hasText: "a/Nota A.md" }).click();
  await page.locator(".markdown h1").filter({ hasText: "Prima" }).waitFor();
  await page.locator(".reader-return").click();
  await page.getByRole("searchbox").fill("demo_token");
  await page.locator(".row-action").filter({ hasText: "demo_token" }).click();
  await page.locator(".code-frame.highlight").waitFor();
  assert.equal(
    await page.locator("pre code").textContent(),
    "\tdemo_token\n\n",
  );
  await page.reload();
  await page.locator(".reader-return").click();
  await page.locator(".row-action").filter({ hasText: "demo_token" }).waitFor();
  assert.equal(await page.getByRole("searchbox").inputValue(), "demo_token");
  console.log(
    "OK · link relativi, tabelle, duplicati, percorso escluso, ricerca e ricarica.",
  );
}
