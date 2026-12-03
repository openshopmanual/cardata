import assert from "node:assert/strict";
import { test } from "node:test";
import { pageName, toWiki, wikiPages, type Doc } from "./publish-wiki.ts";

const doc = (file: string, text: string): Doc => ({ file, page: pageName(file), title: /^# (.+)$/m.exec(text)?.[1] ?? file, text });

test("docs become wiki pages with working links", () => {
  assert.equal(pageName("DATA-SOURCES.md"), "Data-sources");
  const docs = [
    doc("ARCHITECTURE.md", "# Architecture\n\nSee [DEVELOPMENT.md](DEVELOPMENT.md#the-issue-importer), [the importer](../scripts/ingest-issues.ts), [rules](../CONTRIBUTING.md#using-outside-sources), [NHTSA](https://api.nhtsa.gov/) and [below](#hosting)."),
    doc("DEVELOPMENT.md", "# Development\n"),
  ];
  const out = toWiki(docs[0], docs, "openshopmanual/cardata", "main");
  assert.match(out, /^> Generated from \[docs\/ARCHITECTURE\.md\]\(https:\/\/github\.com\/openshopmanual\/cardata\/blob\/main\/docs\/ARCHITECTURE\.md\)/);
  assert.match(out, /\[DEVELOPMENT\.md\]\(Development#the-issue-importer\)/, "a link to another doc becomes a wiki link");
  assert.match(out, /\[the importer\]\(https:\/\/github\.com\/openshopmanual\/cardata\/blob\/main\/scripts\/ingest-issues\.ts\)/);
  assert.match(out, /\[rules\]\(https:\/\/github\.com\/openshopmanual\/cardata\/blob\/main\/CONTRIBUTING\.md#using-outside-sources\)/);
  assert.match(out, /\[NHTSA\]\(https:\/\/api\.nhtsa\.gov\/\)/, "absolute links stay");
  assert.match(out, /\[below\]\(#hosting\)/, "anchors stay");

  const pages = wikiPages(docs, "openshopmanual/cardata", "main");
  assert.deepEqual([...pages.keys()].sort(), ["Architecture.md", "Development.md", "Home.md", "_Sidebar.md"]);
  assert.match(pages.get("Home.md")!, /- \[Architecture\]\(Architecture\)/);
});
