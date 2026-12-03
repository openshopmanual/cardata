/**
 * Link checker for cited sources and references: outside links rot, and a manual full of dead
 * links loses trust. Checks every https URL in content/ (sources, references, image_source…).
 *
 *   npm run check-links            # all links
 *   npm run check-links -- --only youtube.com --verbose
 *
 * YouTube links are checked through oEmbed, which also returns the real title and channel.
 * 401/403/429 answers mean "the site blocks scripts", not "broken"; they are listed separately.
 * Exits 1 if any link is definitely broken (404/410, unknown video, DNS failure).
 */
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";

const { values: opts } = parseArgs({ options: { only: { type: "string" }, verbose: { type: "boolean", default: false } } });
const root = fileURLToPath(new URL("..", import.meta.url));
const UA = `cardata-link-check/0.1 (${process.env.CARDATA_CONTACT ?? "open community repair manual"})`;

function* files(dir: string): Generator<string> {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) yield* files(p);
    else if (/\.(ya?ml|md)$/.test(name)) yield p;
  }
}

const found = new Map<string, Set<string>>();
for (const f of files(join(root, "content"))) {
  for (const m of readFileSync(f, "utf8").matchAll(/https:\/\/[^\s"'<>\]]+/g)) {
    // Keep balanced parentheses (Commons file names have them); drop a closing one from Markdown links.
    let url = m[0].replace(/[.,;]+$/, "");
    while (url.endsWith(")") && url.split("(").length < url.split(")").length) url = url.slice(0, -1).replace(/[.,;]+$/, "");
    if (opts.only && !url.includes(opts.only)) continue;
    if (!found.has(url)) found.set(url, new Set());
    found.get(url)!.add(relative(root, f));
  }
}

type Result = { url: string; state: "ok" | "blocked" | "broken" | "error"; detail: string };

async function check(url: string): Promise<Result> {
  try {
    if (/^https:\/\/(www\.)?youtube\.com\/watch|^https:\/\/youtu\.be\//.test(url)) {
      const res = await fetch(`https://www.youtube.com/oembed?format=json&url=${encodeURIComponent(url)}`, { signal: AbortSignal.timeout(20_000) });
      if (res.ok) {
        const j = (await res.json()) as { title: string; author_name: string };
        return { url, state: "ok", detail: `"${j.title}" — ${j.author_name}` };
      }
      return { url, state: "broken", detail: `video unavailable or private (oEmbed ${res.status})` };
    }
    let res = await fetch(url, { method: "HEAD", redirect: "follow", headers: { "User-Agent": UA }, signal: AbortSignal.timeout(20_000) });
    if (res.status === 405 || res.status === 501 || res.status === 400) {
      res = await fetch(url, { method: "GET", redirect: "follow", headers: { "User-Agent": UA }, signal: AbortSignal.timeout(20_000) });
    }
    if (res.ok) return { url, state: "ok", detail: String(res.status) };
    if ([401, 403, 429, 999].includes(res.status)) return { url, state: "blocked", detail: `${res.status} (site refuses scripts; check in a browser)` };
    if (res.status === 404 || res.status === 410) return { url, state: "broken", detail: String(res.status) };
    return { url, state: "error", detail: String(res.status) };
  } catch (e) {
    const msg = (e as Error & { cause?: { code?: string } }).cause?.code ?? (e as Error).message;
    return { url, state: msg === "ENOTFOUND" ? "broken" : "error", detail: msg };
  }
}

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
process.exit(by("broken").length ? 1 : 0);
