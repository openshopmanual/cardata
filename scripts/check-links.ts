/**
 * Link checker for cited sources and references: outside links rot, and a manual full of dead
 * links loses trust. Checks every https URL in content/ (sources, references, image_source…).
 *
 *   npm run check-links            # all links
 *   npm run check-links -- --only youtube.com --verbose
 *   npm run check-links -- --open-issues   # file a "dead link" issue for each broken link (CI)
 *
 * YouTube links are checked through oEmbed, which also returns the real title and channel.
 * 401/403/429 answers mean "the site blocks scripts", not "broken"; they are listed separately.
 * Exits 1 if any link is definitely broken (404/410, unknown video, DNS failure), unless
 * --open-issues filed them: the issue importer then fixes each one through a pull request.
 */
import { execFileSync } from "node:child_process";
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";
import { checkLink, urlsIn, type LinkResult } from "./lib/links.ts";
import { loadTemplates, renderBody } from "./ingest/forms.ts";

const { values: opts } = parseArgs({
  options: { only: { type: "string" }, verbose: { type: "boolean", default: false }, "open-issues": { type: "boolean", default: false }, repo: { type: "string" } },
});
const root = fileURLToPath(new URL("..", import.meta.url));

function* files(dir: string): Generator<string> {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) yield* files(p);
    else if (/\.(ya?ml|mdx?)$/.test(name)) yield p;
  }
}

const found = new Map<string, Set<string>>();
for (const f of files(join(root, "content"))) {
  for (const url of urlsIn(readFileSync(f, "utf8"))) {
    if (!url.startsWith("https://")) continue;
    if (opts.only && !url.includes(opts.only)) continue;
    if (!found.has(url)) found.set(url, new Set());
    found.get(url)!.add(relative(root, f));
  }
}

type Result = LinkResult;
const check = checkLink;

// A few at a time, never two requests to the same host at once.
const urls = [...found.keys()];
const results: Result[] = [];
const busy = new Set<string>();
async function worker() {
  for (;;) {
    const i = urls.findIndex((u) => !busy.has(new URL(u).host));
    if (i < 0) {
      if (!urls.length) return;
      await new Promise((r) => setTimeout(r, 200));
      continue;
    }
    const [url] = urls.splice(i, 1);
    const host = new URL(url).host;
    busy.add(host);
    results.push(await check(url));
    await new Promise((r) => setTimeout(r, 500));
    busy.delete(host);
  }
}
await Promise.all(Array.from({ length: 4 }, worker));

const by = (s: Result["state"]) => results.filter((r) => r.state === s);
for (const s of ["broken", "error", "blocked"] as const) {
  const list = by(s);
  if (!list.length) continue;
  console.log(`\n${s.toUpperCase()} (${list.length})`);
  for (const r of list) console.log(`  ${r.url}\n    ${r.detail} · in ${[...found.get(r.url)!].join(", ")}`);
}
if (opts.verbose) {
  console.log(`\nOK (${by("ok").length})`);
  for (const r of by("ok")) console.log(`  ${r.url}  ${r.detail}`);
}
console.log(`\n${results.length} links: ${by("ok").length} ok, ${by("blocked").length} blocked, ${by("error").length} errors, ${by("broken").length} broken`);

/** One "dead link" issue per broken link, unless one is already open; the importer does the rest. */
function openIssues(broken: Result[]) {
  const repo = opts.repo ?? process.env.GITHUB_REPOSITORY;
  if (!repo) throw new Error("--open-issues needs --repo owner/name (or GITHUB_REPOSITORY).");
  const gh = (args: string[], input?: string) => execFileSync("gh", args, { encoding: "utf8", input, maxBuffer: 64 * 1024 * 1024 });
  const template = loadTemplates(join(root, ".github/ISSUE_TEMPLATE")).get("dead-link")!;
  const open = (JSON.parse(gh(["api", "--paginate", "--slurp", `repos/${repo}/issues?state=open&labels=dead-link&per_page=100`])) as { body: string | null }[][]).flat();
  let filed = 0;
  for (const r of broken) {
    if (open.some((i) => (i.body ?? "").includes(r.url))) continue;
    const where = [...found.get(r.url)!];
    const body = renderBody(template, {
      url: r.url,
      problem: template.fields.find((f) => f.id === "problem")!.options[0],
      page: where.join(", "),
      notes: `Found by the monthly link check: ${r.detail}.`,
    });
    const short = r.url.replace(/^https?:\/\/(www\.)?/, "");
    gh(["api", `repos/${repo}/issues`, "--input", "-"], JSON.stringify({ title: `[Dead link] ${short.length > 70 ? `${short.slice(0, 67)}…` : short}`, body, labels: template.labels }));
    filed++;
  }
  console.log(`Filed ${filed} dead-link issue(s); ${broken.length - filed} already had one.`);
}
if (opts["open-issues"] && by("broken").length) {
  openIssues(by("broken"));
  process.exit(0);
}
process.exit(by("broken").length ? 1 : 0);
