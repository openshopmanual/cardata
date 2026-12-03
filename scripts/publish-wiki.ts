/**
 * The repository's technical docs (docs/*.md) as GitHub wiki pages. docs/ stays the source:
 * it's reviewed like code, and the wiki is overwritten from it on every change.
 *
 *   tsx scripts/publish-wiki.ts --out <wiki checkout> [--repo owner/name] [--branch main]
 *
 * Writes one page per doc (ARCHITECTURE.md → Architecture.md), plus Home.md and _Sidebar.md,
 * and deletes pages it didn't write. Links between docs become wiki links; links to other
 * files in the repository point at them on GitHub.
 */
import { readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join, posix } from "node:path";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";

export type Doc = { file: string; page: string; title: string; text: string };

/** ARCHITECTURE.md → Architecture, DATA-SOURCES.md → Data-sources. */
export const pageName = (file: string) => {
  const base = file.replace(/\.md$/i, "").toLowerCase();
  return base.charAt(0).toUpperCase() + base.slice(1);
};

/** Rewrites a doc's Markdown links for the wiki. */
export function toWiki(doc: Doc, docs: Doc[], repo: string, branch: string): string {
  const pages = new Map(docs.map((d) => [d.file, d.page]));
  const body = doc.text.replace(/\]\(([^)\s]+)\)/g, (whole, target: string) => {
    if (/^([a-z][a-z0-9+.-]*:|#)/i.test(target)) return whole; // absolute, or an anchor on this page
    const [path, hash = ""] = target.split("#");
    const resolved = posix.normalize(posix.join("docs", path));
    const page = resolved.startsWith("docs/") && !resolved.slice(5).includes("/") ? pages.get(resolved.slice(5)) : undefined;
    const anchor = hash ? `#${hash}` : "";
    if (page) return `](${page}${anchor})`;
    if (resolved.startsWith("../")) return whole; // outside the repository: leave it alone
    return `](https://github.com/${repo}/blob/${branch}/${resolved}${anchor})`;
  });
  const source = `https://github.com/${repo}/blob/${branch}/docs/${doc.file}`;
  return `> Generated from [docs/${doc.file}](${source}). Edit it there: changes made here are overwritten.\n\n${body}`;
}

export function loadDocs(dir: string): Doc[] {
  return readdirSync(dir)
    .filter((f) => f.endsWith(".md"))
    .sort()
    .map((file) => {
      const text = readFileSync(join(dir, file), "utf8");
      return { file, page: pageName(file), title: /^#\s+(.+)$/m.exec(text)?.[1].trim() ?? pageName(file), text };
    });
}

export function wikiPages(docs: Doc[], repo: string, branch: string): Map<string, string> {
  const out = new Map<string, string>();
  for (const d of docs) out.set(`${d.page}.md`, toWiki(d, docs, repo, branch));
  const list = docs.map((d) => `- [${d.title}](${d.page})`).join("\n");
  out.set(
    "Home.md",
    `# CarData technical docs\n\nHow the site, the data and the tooling work. For using the manual, see https://openshopmanual.github.io/cardata/; to contribute content, see [CONTRIBUTING.md](https://github.com/${repo}/blob/${branch}/CONTRIBUTING.md).\n\n${list}\n\nThese pages are generated from the repository's [docs/](https://github.com/${repo}/tree/${branch}/docs) folder, where changes are reviewed like code. Edit them there.\n`,
  );
  out.set("_Sidebar.md", `**[Home](Home)**\n\n${list}\n`);
  return out;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const { values } = parseArgs({ options: { out: { type: "string" }, repo: { type: "string", default: process.env.GITHUB_REPOSITORY ?? "openshopmanual/cardata" }, branch: { type: "string", default: "main" } } });
  if (!values.out) throw new Error("--out <wiki checkout> is required");
  const root = fileURLToPath(new URL("..", import.meta.url));
  const pages = wikiPages(loadDocs(join(root, "docs")), values.repo!, values.branch!);
  for (const f of readdirSync(values.out)) if (f.endsWith(".md") && !pages.has(f)) rmSync(join(values.out, f));
  for (const [f, text] of pages) writeFileSync(join(values.out, f), text);
  console.log(`Wrote ${[...pages.keys()].join(", ")}`);
}
