/**
 * Issue importer: turns issues opened with the site's forms into pull requests.
 *
 *   npm run ingest-issues                          # dry run: what would happen to each open issue
 *   npm run ingest-issues -- --issue 12 --write    # apply one issue's changes to the working tree
 *   npm run ingest-issues -- --apply               # what the hourly workflow runs
 *
 * For each open issue made with one of the forms in .github/ISSUE_TEMPLATE:
 *   1. Check the form: required fields, then the converter's own checks (does the vehicle exist,
 *      is the spec key known, which engine does "1.5L turbo" mean, is the photo uploaded…).
 *   2. Problems → comment with what to fix and label `needs-info`. Edits are picked up next run.
 *   3. Valid → write the change on branch import/issue-<n>, run the site build (which validates
 *      all content), commit with the contributor as co-author, open or update a pull request,
 *      and start CI on it. A maintainer reviews and merges; merging closes the issue.
 *   4. Forms a person has to handle (corrections, new vehicles, diagrams) → `needs-maintainer`.
 *
 * State lives on GitHub: the importer's comments carry a fingerprint of the issue text, so an
 * issue is looked at again only after it is edited. Label an issue `no-import` to skip it.
 */
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";
import { checkLink, waybackSnapshot } from "./lib/links.ts";
import { Changes, Content } from "./ingest/content.ts";
import { loadTemplates, parseBody, templateFor } from "./ingest/forms.ts";
import { convert, handles, IMPORTER_VERSION } from "./ingest/index.ts";
import { downloadImage } from "./ingest/photos.ts";
import { noMention } from "./ingest/convert/text.ts";
import type { Issue, Net, Outcome } from "./ingest/types.ts";

const { values: opts } = parseArgs({
  options: {
    repo: { type: "string" },
    issue: { type: "string" },
    apply: { type: "boolean", default: false },
    write: { type: "boolean", default: false },
    force: { type: "boolean", default: false },
    max: { type: "string", default: "10" },
    base: { type: "string", default: "main" },
  },
});

const root = fileURLToPath(new URL("..", import.meta.url));
const run = (cmd: string, args: string[], input?: string) =>
  execFileSync(cmd, args, { cwd: root, encoding: "utf8", input, maxBuffer: 256 * 1024 * 1024, stdio: ["pipe", "pipe", "pipe"] });
const gh = (args: string[], input?: string) => run("gh", args, input);
const git = (...args: string[]) => run("git", args).trim();
const ghJson = <T>(args: string[], input?: string): T => JSON.parse(gh(args, input) || "null") as T;

const repo = opts.repo ?? process.env.GITHUB_REPOSITORY ?? gh(["repo", "view", "--json", "nameWithOwner", "-q", ".nameWithOwner"]).trim();
const REPO_URL = `https://github.com/${repo}`;
const base = opts.base;
const MARKER = /<!-- cardata-import fp=([0-9a-f]+) -->/;
const TRAILER = "Imported-from";
const LABELS = { info: "needs-info", maintainer: "needs-maintainer", pr: "import-pr", skip: "no-import" };

const net: Net = { checkLink, wayback: waybackSnapshot, download: downloadImage };
const today = new Date().toISOString().slice(0, 10);
const templates = loadTemplates(join(root, ".github/ISSUE_TEMPLATE"));

type GhIssue = { number: number; title: string; body: string | null; html_url: string; user: { login: string; id: number }; labels: { name: string }[]; pull_request?: unknown };
type GhComment = { body: string; user: { login: string; type: string }; author_association: string };

function listIssues(): Issue[] {
  const raw: GhIssue[] = opts.issue
    ? [ghJson<GhIssue>(["api", `repos/${repo}/issues/${opts.issue}`])]
    : ghJson<GhIssue[][]>(["api", "--paginate", "--slurp", `repos/${repo}/issues?state=open&sort=created&direction=asc&per_page=100`]).flat();
  return raw
    .filter((i) => !i.pull_request)
    .map((i) => ({ number: i.number, title: i.title, body: i.body ?? "", url: i.html_url, author: { login: i.user.login, id: i.user.id }, labels: i.labels.map((l) => l.name) }));
}

/** The fingerprint the importer last recorded on this issue, from its own comments only. */
function lastFingerprint(n: number): string | undefined {
  const comments = ghJson<GhComment[][]>(["api", "--paginate", "--slurp", `repos/${repo}/issues/${n}/comments?per_page=100`]).flat();
  const trusted = comments.filter((c) => c.user.login === "github-actions[bot]" || ["OWNER", "MEMBER", "COLLABORATOR"].includes(c.author_association));
  for (let i = trusted.length - 1; i >= 0; i--) {
    const m = MARKER.exec(trusted[i].body);
    if (m) return m[1];
  }
  return undefined;
}

const fingerprint = (i: Issue) => createHash("sha256").update(`${IMPORTER_VERSION}\n${i.title}\n${i.body}`).digest("hex").slice(0, 16);
const say = (s: string) => noMention(s).replaceAll("{repo}", REPO_URL);

function comment(n: number, body: string) {
  gh(["api", `repos/${repo}/issues/${n}/comments`, "--input", "-"], JSON.stringify({ body }));
}
function labels(n: number, add: string[], remove: string[] = []) {
  if (add.length) gh(["api", `repos/${repo}/issues/${n}/labels`, "--input", "-"], JSON.stringify({ labels: add }));
  for (const l of remove) {
    try {
      gh(["api", "-X", "DELETE", `repos/${repo}/issues/${n}/labels/${encodeURIComponent(l)}`]);
    } catch {
      /* wasn't there */
    }
  }
}

function writeToDisk(changes: Changes) {
  for (const [rel, data] of changes.files) {
    const p = join(root, rel);
    if (data === null) rmSync(p, { force: true });
    else {
      mkdirSync(dirname(p), { recursive: true });
      writeFileSync(p, data);
    }
  }
}

function report(i: Issue, template: string, o: Outcome, changes: Changes) {
  const head = `#${i.number} [${template}] ${i.title}`;
  console.log(`\n${head}\n  → ${o.kind}${o.kind === "change" ? `: ${o.title}` : ""}`);
  if (o.kind === "needs-info") for (const p of o.problems) console.log(`    ✗ ${say(p)}`);
  if (o.kind === "maintainer" || o.kind === "close") console.log(`    ${o.reason}`);
  if (o.kind === "change") {
    for (const [rel, data] of changes.files) console.log(`    ${data === null ? "-" : "+"} ${rel}`);
    for (const s of o.summary) console.log(`    · ${s}`);
    for (const r of o.review) console.log(`    ? ${r}`);
  }
}

/** Tail of a failed build, for the comment. */
function buildErrors(e: unknown): string {
  const out = `${(e as { stdout?: string }).stdout ?? ""}\n${(e as { stderr?: string }).stderr ?? ""}`;
  const lines = out.split("\n").filter((l) => /error|invalid|unknown|must|expected|✘/i.test(l));
  return (lines.length ? lines : out.split("\n")).slice(-25).join("\n").slice(-4000);
}

const coAuthor = (i: Issue) => `Co-authored-by: ${i.author.login} <${i.author.id}+${i.author.login}@users.noreply.github.com>`;

async function openPullRequest(i: Issue, o: Extract<Outcome, { kind: "change" }>, changes: Changes, marker: string) {
  const branch = `import/issue-${i.number}`;
  const existing = ghJson<{ number: number; url: string }[]>(["pr", "list", "--repo", repo, "--head", branch, "--state", "open", "--json", "number,url"]);

  // Never overwrite a person's work on the branch.
  if (git("ls-remote", "--heads", "origin", branch)) {
    git("fetch", "--quiet", "origin", base, branch);
    const commits = git("log", `origin/${base}..origin/${branch}`, `--format=%H %(trailers:key=${TRAILER},valueonly,separator=)`).split("\n").filter(Boolean);
    if (commits.some((c) => !c.split(" ")[1])) {
      const where = existing[0] ? `pull request #${existing[0].number}` : `branch \`${branch}\``;
      comment(i.number, `The issue changed, but ${where} has edits by a person, so the importer left it alone. Please update it by hand.\n\n${marker}`);
      labels(i.number, [LABELS.maintainer]);
      return;
    }
  }

  git("fetch", "--quiet", "origin", base);
  git("checkout", "--quiet", "-B", branch, `origin/${base}`);
  try {
    writeToDisk(changes);
    try {
      run("npm", ["run", "build:site"]);
    } catch (e) {
      comment(
        i.number,
        say(`Thanks! The importer turned this into a change, but the site build rejected it, so a maintainer will finish it by hand:\n\n\`\`\`\n${buildErrors(e)}\n\`\`\`\n\n${marker}`),
      );
      labels(i.number, [LABELS.maintainer], [LABELS.info]);
      return;
    }
    git("add", "-A", "content");
    const message = `${o.title}\n\n${o.summary.join("\n")}\n\n${TRAILER}: #${i.number}\n${coAuthor(i)}`;
    git("commit", "--quiet", "-m", message);
    git("push", "--quiet", "--force", "origin", branch);
  } finally {
    git("checkout", "--quiet", "-f", base);
    git("clean", "-fdq", "--", "content");
  }

  const body = [
    "## What this changes",
    "",
    ...o.summary.map((s) => `- ${say(s)}`),
    "",
    "## Before merging",
    "",
    ...o.review.map((r) => `- [ ] ${say(r)}`),
    "- [ ] CI passed (the importer also ran the site build before opening this).",
    "",
    `Submitted by @${i.author.login} in #${i.number}, imported automatically. Edit this branch freely: the importer won't overwrite a branch a person has changed.`,
    "",
    o.closes ? `Closes #${i.number}` : `Refs #${i.number}`,
  ].join("\n");
  const title = say(o.title).slice(0, 240);
  let pr: { number: number; url: string };
  if (existing[0]) {
    gh(["pr", "edit", String(existing[0].number), "--repo", repo, "--title", title, "--body-file", "-"], body);
    pr = existing[0];
  } else {
    const url = gh(["pr", "create", "--repo", repo, "--base", base, "--head", branch, "--title", title, "--body-file", "-", "--label", LABELS.pr], body).trim();
    pr = { number: Number(url.split("/").pop()), url };
  }
  // Pull requests opened with the workflow's token don't trigger other workflows; start CI by hand.
  try {
    gh(["workflow", "run", "ci.yml", "--repo", repo, "--ref", branch]);
  } catch (e) {
    console.error(`  couldn't start CI on ${branch}: ${(e as Error).message.split("\n")[0]}`);
  }
  comment(
    i.number,
    `Thanks @${i.author.login}! This is now pull request #${pr.number}. A maintainer will check it and merge it, which closes this issue. To change something, edit the issue: the pull request is updated within the hour.\n\n${marker}`,
  );
  labels(i.number, [LABELS.pr], [LABELS.info, LABELS.maintainer]);
}

async function act(i: Issue, o: Outcome, changes: Changes, fp: string) {
  const marker = `<!-- cardata-import fp=${fp} -->`;
  if (o.kind === "needs-info") {
    comment(
      i.number,
      say(
        `Thanks for this! Before it can be added, please fix:\n\n${o.problems.map((p) => `- ${p}`).join("\n")}\n\nEdit the issue (the **···** menu → **Edit**) and the importer will check it again within the hour.\n\n${marker}`,
      ),
    );
    labels(i.number, [LABELS.info], [LABELS.maintainer]);
  } else if (o.kind === "maintainer") {
    comment(i.number, say(`Thanks! ${o.reason} It's labelled **${LABELS.maintainer}** so it doesn't get lost.\n\n${marker}`));
    labels(i.number, [LABELS.maintainer], [LABELS.info]);
  } else if (o.kind === "close") {
    comment(i.number, say(`${o.reason}\n\n${marker}`));
    gh(["issue", "close", String(i.number), "--repo", repo, "--reason", "completed"]);
  } else {
    await openPullRequest(i, o, changes, marker);
  }
}

// ---------------------------------------------------------------- main
if (opts.apply && git("status", "--porcelain")) {
  console.error("The working tree has changes; --apply needs a clean checkout of the base branch.");
  process.exit(1);
}
const content = new Content(root);
const max = Math.max(1, Number(opts.max) || 10);
let handled = 0;
let failures = 0;

for (const issue of listIssues()) {
  const template = templateFor(issue.labels, templates);
  if (!template || !handles(template.id) || issue.labels.includes(LABELS.skip)) continue;
  const fp = fingerprint(issue);
  if (!opts.force && (opts.apply || !opts.issue) && lastFingerprint(issue.number) === fp) continue;
  if (handled++ >= max) {
    console.log(`\nStopping after ${max} issues; the rest wait for the next run.`);
    break;
  }

  const changes = new Changes(root);
  let outcome: Outcome;
  try {
    outcome = await convert({ issue, template, form: parseBody(issue.body, template), content, changes, net, today });
  } catch (e) {
    console.error(e);
    failures++;
    outcome = { kind: "maintainer", reason: `The importer hit an error it didn't expect (${(e as Error).message}), so a maintainer will handle this one.` };
  }
  report(issue, template.id, outcome, changes);
  if (opts.write && outcome.kind === "change") writeToDisk(changes);
  if (opts.apply) {
    try {
      await act(issue, outcome, changes, fp);
    } catch (e) {
      failures++;
      console.error(`  #${issue.number}: ${(e as Error).message}`);
    }
  }
}
if (!handled) console.log("No issues to import.");
else if (!opts.apply) console.log(`\n${opts.write ? "Wrote the changes to the working tree." : "Dry run: nothing changed."} Use --apply to open pull requests and comment.`);
process.exit(failures ? 1 : 0);
