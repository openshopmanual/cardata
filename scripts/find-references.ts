/**
 * Gap finder: lists what the manual is missing and turns each gap into research leads.
 *
 *   npm run build:site && npm run find-references
 *   npm run find-references -- --procedure front-brake-pad-replacement --per-step 4
 *   npm run find-references -- --vehicle honda/civic/10th-gen --no-photos
 *
 * - Steps without a photo: openly licensed candidates from Wikimedia Commons and Openverse,
 *   each with its verified license, ready to bring in with `npm run import-photo`.
 * - Missing core specs and vehicles without references: search links for forums, owner's
 *   manuals and videos. Those pages are cited and linked, never copied (CONTRIBUTING.md).
 *
 * Reads the JSON API from the last site build. Writes reports/references.md (git-ignored).
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";
import { creditLine, searchCommons, searchOpenverse, type Candidate } from "./lib/open-media.ts";

const { values: opts } = parseArgs({
  options: {
    procedure: { type: "string" },
    vehicle: { type: "string" },
    "per-step": { type: "string", default: "3" },
    "no-photos": { type: "boolean", default: false },
    out: { type: "string", default: "reports/references.md" },
    json: { type: "boolean", default: false },
  },
});

const root = fileURLToPath(new URL("..", import.meta.url));
const api = join(root, "site/dist/api/v1");
if (!existsSync(join(api, "manifest.json"))) {
  console.error("No site build found. Run `npm run build:site` first.");
  process.exit(1);
}
const load = <T>(name: string): T => JSON.parse(readFileSync(join(api, `${name}.json`), "utf8")) as T;

type Step = { n: number; title?: string; image_url?: string; photo_query?: string };
type Procedure = { id: string; title: string; tags: string[]; steps: Step[]; applies_to: { generic: boolean; vehicles: { vehicle: string }[] } };
type Vehicle = {
  id: string;
  label: string;
  make: string;
  model: string;
  generation: string;
  generation_name?: string;
  years: { from: number; to?: number };
  missing_core_specs: string[];
  references: { procedure?: string }[];
};
type SpecKey = { id: string; label: string };

const procedures = load<Procedure[]>("procedures").filter((p) => !opts.procedure || p.id === opts.procedure);
const vehicles = load<Vehicle[]>("vehicles").filter((v) => !opts.vehicle || v.id === opts.vehicle);
const specKeys = new Map(load<SpecKey[]>("spec-keys").map((k) => [k.id, k]));
if (opts.procedure && !procedures.length) throw new Error(`Unknown procedure "${opts.procedure}".`);
if (opts.vehicle && !vehicles.length) throw new Error(`Unknown vehicle "${opts.vehicle}".`);
const perStep = Math.max(1, Math.min(10, Number(opts["per-step"]) || 3));

// ---------------------------------------------------------------- photo queries
const STOP = new Set(
  "a an and the of to for with on in at by from or your it its is be into out off up down new old if any all each other "
    .concat("remove install refit fit check clean find locate open close read record decode measure test inspect replace replacement change ")
    .concat("reset recheck repeat lower raise start break mount pump bed push service secure warm recycle reading slightly before moving optional came refill")
    .split(" "),
);
const words = (s: string) => s.toLowerCase().replace(/\(s\)/g, "s").replace(/[^a-z0-9- ]/g, " ").split(/\s+/).filter((w) => w.length > 1 && !STOP.has(w));
/** Subject of the job, e.g. "brake pad" from "Front brake pad replacement". */
const subject = (p: Procedure) => words(p.title.replace(/\b(front|rear|engine)\b/gi, "")).slice(0, 2).join(" ");

function queriesFor(p: Procedure, s: Step): string[] {
  const subj = subject(p);
  const step = words(s.title ?? "").filter((w) => !subj.includes(w)).slice(0, 2).join(" ");
  return [...new Set([s.photo_query, step && `${subj} ${step}`, step, subj].filter((q): q is string => !!q))];
}

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
// Run the two providers one after the other with a pause: Commons and Openverse both throttle bursts.
async function candidatesFor(p: Procedure, s: Step): Promise<{ query: string; found: Candidate[] }> {
  for (const q of queriesFor(p, s)) {
    const commons = await searchCommons(q, perStep).catch((e) => (console.error(`  commons: ${e.message}`), [] as Candidate[]));
    await sleep(1000);
    const openverse = await searchOpenverse(q, perStep).catch((e) => (console.error(`  openverse: ${e.message}`), [] as Candidate[]));
    await sleep(1000);
    const seen = new Set<string>();
    const found = [...commons, ...openverse].filter((c) => !seen.has(c.page) && seen.add(c.page)).slice(0, perStep * 2);
    if (found.length) return { query: q, found };
  }
  return { query: queriesFor(p, s)[0] ?? p.title, found: [] };
}

// ---------------------------------------------------------------- research links
const search = (q: string) => `https://duckduckgo.com/?q=${encodeURIComponent(q)}`;
const yt = (q: string) => `https://www.youtube.com/results?search_query=${encodeURIComponent(q)}`;
const yearsOf = (v: Vehicle) => `${v.years.from}-${v.years.to ?? ""}`.replace(/-$/, "");

// ---------------------------------------------------------------- report
const out: string[] = [];
const data: Record<string, unknown> = { generated: new Date().toISOString(), photos: [] as unknown[], specs: [] as unknown[], references: [] as unknown[] };
out.push(`# Research worksheet — ${new Date().toISOString().slice(0, 10)}`, "");
out.push(
  "Gaps in the manual and leads for filling them.",
  "",
  "- **Photos** listed here are openly licensed (verified through the provider's API). Import one with the command under it; the license and credit are recorded for you.",
  "- **Forums, videos and manuals** are for citing, not copying. Record the fact (a torque value, a capacity) with the page as its source, and leave the status `unverified` until someone checks it against the owner's manual or service information. Add good DIY threads to the vehicle's `references` so readers can see the photos where they were posted.",
  "",
);

if (!opts["no-photos"]) {
  out.push("## Steps without a photo", "");
  for (const p of procedures) {
    const missing = p.steps.filter((s) => !s.image_url);
    if (!missing.length) continue;
    console.error(`${p.id}: ${missing.length} step(s) without a photo`);
    out.push(`### ${p.title} (\`${p.id}\`)`, "");
    for (const s of missing) {
      const { query, found } = await candidatesFor(p, s);
      (data.photos as unknown[]).push({ procedure: p.id, step: s.n, title: s.title, query, candidates: found });
      out.push(`**Step ${s.n}: ${s.title ?? ""}** — searched "${query}"`, "");
      if (!found.length) {
        out.push(`- No openly licensed photo found: one to take next time someone does the job.`, "");
        continue;
      }
      for (const c of found) {
        out.push(
          `- [![](${c.thumb})](${c.page}) [${c.title}](${c.page}) — ${creditLine(c)} · **${c.license}**${c.width ? ` · ${c.width}×${c.height}` : ""}`,
          `  \`npm run import-photo -- --procedure ${p.id} --step ${s.n} --from "${c.ref}"\``,
        );
      }
      out.push("", "Check the photo shows the step clearly, and has no faces or licence plates.", "");
    }
  }
}

out.push("## Missing core specifications", "");
for (const v of vehicles) {
  if (!v.missing_core_specs.length) continue;
  out.push(`### ${v.label} (\`${v.id}\`)`, "");
  for (const k of v.missing_core_specs) {
    const label = specKeys.get(k)?.label ?? k;
    const q = `${yearsOf(v)} ${v.make} ${v.model} ${label}`;
    (data.specs as unknown[]).push({ vehicle: v.id, key: k, label, query: q });
    out.push(
      `- **${label}** (\`${k}\`): [web](${search(q)}) · [forums](${search(`${q} forum`)}) · [owner's manual](${search(`${v.years.from} ${v.make} ${v.model} owner's manual pdf`)}) · [video](${yt(q)})`,
    );
  }
  out.push("");
}

out.push("## Vehicle-specific write-ups and videos", "");
for (const v of vehicles) {
  const covered = new Set(v.references.map((r) => r.procedure).filter(Boolean));
  const todo = procedures.filter((p) => (p.applies_to.generic || p.applies_to.vehicles.some((a) => a.vehicle === v.id)) && !covered.has(p.id));
  if (!todo.length) continue;
  out.push(`### ${v.label}`, "");
  for (const p of todo) {
    const q = `${v.make} ${v.model} ${v.generation_name ?? v.generation} ${p.title} DIY`;
    (data.references as unknown[]).push({ vehicle: v.id, procedure: p.id, query: q });
    out.push(`- ${p.title}: [forums](${search(`${q} forum`)}) · [video](${yt(`${v.years.from} ${v.make} ${v.model} ${p.title}`)})`);
  }
  out.push("");
}
if (!(data.references as unknown[]).length) {
  out.push("None missing: every vehicle has at least one linked write-up or video for each procedure that applies to it.", "");
}

const file = join(root, opts.out);
mkdirSync(dirname(file), { recursive: true });
writeFileSync(file, opts.json ? JSON.stringify(data, null, 2) : out.join("\n"));
console.error(`Wrote ${opts.out}`);
