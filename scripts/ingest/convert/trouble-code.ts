/** "Add a trouble code" → a new code page, or new symptoms, causes and checks on an existing one. */
import { appendIn, getIn, renderFile } from "../../lib/yaml-edit.ts";
import { squash } from "../content.ts";
import { parseSource, sameSource, type Source } from "../sources.ts";
import type { Converter } from "../types.ts";
import { listItems, paragraph } from "./text.ts";

const CODE = /^[PBCU][0-3][0-9A-F]{3}$/;
const LISTS = [
  ["symptoms", "symptoms"],
  ["causes", "common_causes"],
  ["diagnosis", "diagnosis"],
] as const;

export const codeSystem = (c: string) => ({ P: "powertrain", B: "body", C: "chassis", U: "network" })[c[0] as "P"]!;
/** SAE J2012: x0xxx, P2xxx and P34xx–P39xx are generic; the rest are manufacturer codes. */
export const isGeneric = (c: string) => c[1] === "0" || (c[0] === "P" && c[1] === "2") || (c[0] === "P" && c[1] === "3" && /[4-9]/.test(c[2]));
export function codeCategory(c: string): string {
  if (c[0] !== "P") return { B: "Body", C: "Chassis", U: "Network" }[c[0] as "B"]!;
  const g = c[2];
  if ("012".includes(g)) return "Fuel & air metering";
  if (g === "3") return "Ignition & misfire";
  if (g === "4") return "Emissions";
  if (g === "5") return "Speed, idle & inputs";
  if (g === "6") return "Computer & outputs";
  if ("789".includes(g)) return "Transmission & speed";
  if (g === "A") return "Hybrid";
  return "Other";
}

type Code = { title: string; symptoms?: string[]; common_causes?: string[]; diagnosis?: string[]; vehicle_notes?: { vehicle: string; note: string }[]; sources?: Source[] };

export const troubleCode: Converter = async (ctx) => {
  const f = ctx.form.values;
  const code = f.code.toUpperCase().replace(/\s+/g, "");
  if (!CODE.test(code)) return { kind: "needs-info", problems: [`**Code** “${f.code.trim()}” isn't an OBD-II code: a letter (P, B, C or U) and four characters, e.g. P0420.`] };

  const lists = Object.fromEntries(LISTS.map(([field, key]) => [key, listItems(f[field])])) as Record<(typeof LISTS)[number][1], string[]>;
  const notes: { vehicle: string; note: string }[] = [];
  const unplaced: string[] = [];
  for (const item of listItems(f.vehicle_notes)) {
    const m = /^(.{3,80}?)\s*(?::|—|–| - )\s*(.+)$/.exec(item);
    const v = m ? ctx.content.vehicle(m[1]) : undefined;
    if (m && v?.ok) notes.push({ vehicle: v.value.id, note: m[2].trim() });
    else unplaced.push(item);
  }
  const source = f.source ? parseSource(f.source, ctx.today) : undefined;
  const file = `content/dtc/${code}.yaml`;
  const review: string[] = [];
  if (unplaced.length) review.push(`These vehicle notes don't start with a vehicle in the manual, so they were left out: ${unplaced.map((u) => `“${u}”`).join("; ")}.`);

  if (ctx.changes.exists(file)) {
    let src = ctx.changes.read(file);
    const cur = getIn(src) as Code;
    const added: string[] = [];
    for (const [, key] of LISTS) {
      const have = new Set((cur[key] ?? []).map(squash));
      for (const item of lists[key]) {
        if (have.has(squash(item))) continue;
        src = appendIn(src, [key], item);
        have.add(squash(item));
        added.push(`${key.replace("_", " ")}: “${item}”`);
      }
    }
    for (const n of notes) {
      if ((cur.vehicle_notes ?? []).some((x) => x.vehicle === n.vehicle && squash(x.note) === squash(n.note))) continue;
      src = appendIn(src, ["vehicle_notes"], n);
      added.push(`note for ${n.vehicle}`);
    }
    if (source && !(cur.sources ?? []).some((s) => sameSource(s, source))) {
      src = appendIn(src, ["sources"], source);
      added.push(`source: ${source.title}`);
    }
    if (!added.length) return { kind: "close", reason: `The ${code} page already has everything in this issue. Thanks!` };
    if (f.meaning && squash(f.meaning) !== squash(cur.title)) review.push(`The issue gives the meaning as “${f.meaning.trim()}”; the page says “${cur.title}”. Keep the more accurate one.`);
    review.push("New items are added at the end of each list. Reorder them so the most likely cause and the cheapest check come first.");
    ctx.changes.write(file, src);
    return { kind: "change", title: `Update ${code}: ${cur.title}`, summary: [`Adds to ${code}: ${added.join("; ")}.`], review, closes: true };
  }

  const problems: string[] = [];
  if (!f.meaning) problems.push(`**Meaning** is needed for a new code: the standard description of ${code}.`);
  if (!lists.symptoms.length && !lists.common_causes.length && !lists.diagnosis.length) problems.push("Add at least one symptom, cause or diagnostic step, so the page helps someone with the code.");
  if (problems.length) return { kind: "needs-info", problems };

  const title = paragraph(f.meaning).replace(/\.$/, "");
  const entry = {
    code,
    title,
    system: codeSystem(code),
    category: codeCategory(code),
    generic: isGeneric(code),
    severity: "moderate",
    summary: `${title}.`,
    symptoms: lists.symptoms,
    common_causes: lists.common_causes,
    diagnosis: lists.diagnosis,
    related_codes: [],
    related_procedures: [],
    vehicle_notes: notes,
    status: "draft",
    sources: source ? [source] : [],
  };
  ctx.changes.write(file, renderFile(entry));
  review.push(
    `Write a one- or two-sentence **summary** (it repeats the title for now), and check **severity** (set to moderate), **category** (“${entry.category}”) and **generic** (${entry.generic}).`,
    "Add **related_codes** and **related_procedures** where they help.",
  );
  return { kind: "change", title: `Add ${code}: ${title}`, summary: [`Adds a draft page for ${code} (${title}).`], review, closes: true };
};
