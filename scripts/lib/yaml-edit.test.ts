import assert from "node:assert/strict";
import { test } from "node:test";
import { appendIn, deleteIn, getIn, insertIn, setIn } from "./yaml-edit.ts";

const SRC = `# A comment that must survive
make: X
years: { from: 2016, to: 2021 }
body_styles: [Sedan, Coupe]
specs:
  - key: a
    value: "1"
    notes: A long line that a YAML printer would fold if it were allowed to reflow it, which would make noise in diffs.
  # comment before b
  - key: b
    value: two
    sources:
      - title: T
        url: https://x.example
references: []
`;

/** Lines of `before` that are missing from `after`, in order: an edit should only add or replace what it means to. */
function removedLines(before: string, after: string): string[] {
  const out: string[] = [];
  const rest = after.split("\n");
  let j = 0;
  for (const line of before.split("\n")) {
    const k = rest.indexOf(line, j);
    if (k < 0) out.push(line);
    else j = k + 1;
  }
  return out;
}

test("appending to a list only adds lines, in the file's own style", () => {
  const out = appendIn(SRC, ["specs"], { key: "c", value: "3 qt", years: { from: 2019, to: 2021 }, sources: [{ title: "p. 5" }] });
  assert.deepEqual(removedLines(SRC, out), []);
  assert.match(out, /\n {2}- key: c\n {4}value: 3 qt\n {4}years: \{ from: 2019, to: 2021 \}\n {4}sources:\n {6}- title: p\. 5\n/);
  assert.equal((getIn(out, ["specs"]) as unknown[]).length, 3);
});

test("inserting before an item keeps comments with their item", () => {
  const out = insertIn(SRC, ["specs"], 1, { key: "a2", value: "x" });
  assert.deepEqual(removedLines(SRC, out), []);
  assert.deepEqual((getIn(out, ["specs"]) as { key: string }[]).map((s) => s.key), ["a", "a2", "b"]);
  assert.ok(out.indexOf("# comment before b") < out.indexOf("key: b"));
});

test("setting a value replaces just that value", () => {
  const out = setIn(SRC, ["specs", 0, "value"], "80 ft-lb");
  assert.deepEqual(removedLines(SRC, out), ['    value: "1"']);
  assert.equal(getIn(out, ["specs", 0, "value"]), "80 ft-lb");
});

test("a new key goes after the one named", () => {
  const out = setIn(SRC, ["specs", 1, "notes"], "Note: with a colon", { after: "value" });
  assert.deepEqual(removedLines(SRC, out), []);
  assert.match(out, /value: two\n {4}notes: "Note: with a colon"\n {4}sources:/);
});

test("flow lists stay on one line; empty lists become blocks when they get maps", () => {
  let out = setIn(SRC, ["contributors"], ["me"]);
  out = appendIn(out, ["contributors"], "you");
  assert.match(out, /\ncontributors: \[me, you\]\n$/);
  out = appendIn(SRC, ["references"], { title: "R", url: "https://r.example" });
  assert.match(out, /\nreferences:\n {2}- title: R\n {4}url: https:\/\/r\.example\n$/);
});

test("deleting items and keys removes exactly their lines", () => {
  assert.deepEqual(getIn(deleteIn(SRC, ["specs", 0]), ["specs", 0, "key"]), "b");
  const noSources = deleteIn(SRC, ["specs", 1, "sources"]);
  assert.deepEqual(removedLines(SRC, noSources), ["    sources:", "      - title: T", "        url: https://x.example"]);
  const firstKey = deleteIn(SRC, ["specs", 1, "key"]);
  assert.match(firstKey, /\n {2}- value: two\n/);
});
