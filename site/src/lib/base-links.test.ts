import assert from "node:assert/strict";
import { test } from "node:test";
import { markdownToHtml, mdxToJs } from "satteri";
import { baseLinks } from "./base-links.mjs";

const LINKS = ["/vehicles/", "/cardata/codes/", "//cdn.example/x.js", "https://example.com/", "#steps", "procedures/x/", "/cardata"];
const md = LINKS.map((h, i) => `[${i}](${h})`).join(" ");
const hrefs = (html: string) => [...html.matchAll(/href="([^"]*)"/g)].map((m) => m[1]);

test("Markdown: root-relative links get the base path", async () => {
  const { html } = await markdownToHtml(md, { hastPlugins: [baseLinks("/cardata/")] });
  assert.deepEqual(hrefs(html), ["/cardata/vehicles/", "/cardata/codes/", "//cdn.example/x.js", "https://example.com/", "#steps", "procedures/x/", "/cardata"]);
});

test("Markdown: no base path leaves links alone", async () => {
  const { html } = await markdownToHtml("[v](/vehicles/)", { hastPlugins: [baseLinks("/")] });
  assert.deepEqual(hrefs(html), ["/vehicles/"]);
});

test("MDX: links in the text get the base path", async () => {
  const { code } = await mdxToJs("See [your car's page](/vehicles/).\n\n<YouTube url=\"/x\" />\n", { hastPlugins: [baseLinks("/cardata/")] });
  assert.match(code, /"\/cardata\/vehicles\/"/);
  assert.doesNotMatch(code, /"\/vehicles\/"/);
});
