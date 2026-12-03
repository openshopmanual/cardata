/** "Add or confirm a spec" → a spec entry in the vehicle's file. */
import { appendIn, getIn, insertIn, setIn } from "../../lib/yaml-edit.ts";
import { squash, vehicleLabel, type Engine, type Transmission, type Vehicle, type Years } from "../content.ts";
import { parseSource, PRIMARY, sameSource, type Source } from "../sources.ts";
import { contributorOf, type Converter } from "../types.ts";

type SpecEntry = { key: string; value: string; engine?: string; transmission?: string; years?: Years; notes?: string; status?: string; sources?: Source[] };

export type Scope = { engine?: Engine; transmission?: Transmission; years?: Years; leftover: boolean; problems: string[] };

const Y = "(19[5-9]\\d|20[0-4]\\d)";
const FILLER = /\b(only|engines?|motors?|models?|with|w\/|and|or|the|all|trims?|years?|model|transmissions?|trans|gearbox|cars?|vehicles?|versions?|equipped|for|on|in|of|my|a|an|my)\b/g;

const engineWords = (e: Engine) =>
  [...`${e.name} ${e.code ?? ""}`.toLowerCase().split(/[\s/(),]+/)].filter((w) => w && !/^\d+(\.\d+)?l?$/.test(w));

/** Read "Applies to" text like "1.5L turbo, CVT, 2019+" against one vehicle. */
export function parseScope(text: string, v: Vehicle): Scope {
  const out: Scope = { leftover: false, problems: [] };
  let rest = ` ${text.toLowerCase().replace(/[–—]/g, "-")} `;
  if (!text.trim() || /^\s*(all|any|every|n\/?a|none|-)\b/.test(rest)) return out;

  // Years
  const last = v.years.to;
  const rules: [RegExp, (m: RegExpExecArray) => Years][] = [
    [new RegExp(`${Y}\\s*(?:-|to|through|thru)\\s*${Y}`), (m) => ({ from: +m[1], to: +m[2] })],
    [new RegExp(`${Y}\\s*(?:\\+|and (?:up|later|newer|on|after)|or (?:later|newer)|onwards?)`), (m) => ({ from: +m[1], to: last })],
    [new RegExp(`(?:from|since|starting(?: in)?)\\s+${Y}`), (m) => ({ from: +m[1], to: last })],
    [new RegExp(`(?:after)\\s+${Y}`), (m) => ({ from: +m[1] + 1, to: last })],
    [new RegExp(`(?:before|prior to|pre-?)\\s*${Y}`), (m) => ({ from: v.years.from, to: +m[1] - 1 })],
    [new RegExp(`(?:up to|through|thru|until)\\s+${Y}`), (m) => ({ from: v.years.from, to: +m[1] })],
    [new RegExp(`${Y}\\s*(?:and|or) (?:earlier|older|before)`), (m) => ({ from: v.years.from, to: +m[1] })],
    [new RegExp(`\\b${Y}\\b`), (m) => ({ from: +m[1], to: +m[1] })],
  ];
  for (const [re, f] of rules) {
    const m = re.exec(rest);
    if (!m) continue;
    const y = f(m);
    rest = rest.replace(m[0], " ");
    const max = v.years.to ?? 9999;
    if (y.from < v.years.from || (y.to ?? max) > max || (y.to !== undefined && y.from > y.to)) {
      out.problems.push(`**Applies to**: years ${y.from}–${y.to ?? ""} fall outside this vehicle's ${v.years.from}–${v.years.to ?? "present"}.`);
    } else if (!(y.from === v.years.from && y.to === v.years.to)) {
      out.years = y.to === undefined ? { from: y.from } : y;
    }
    break;
  }

  // Engine: its id, code or displacement; name words ("turbo", "hybrid") break ties, so "2.5L"
  // alone is the I4 rather than the I4 Hybrid. Name words on their own must point at one engine:
  // "V6" on a truck with four V6 engines is ambiguous.
  const scored = v.engines.map((e) => {
    let strong = 0;
    if (rest.includes(e.id)) strong += 10;
    if (e.code && new RegExp(`\\b${e.code.toLowerCase()}\\b`).test(rest)) strong += 8;
    if (e.displacement_l && new RegExp(`\\b${e.displacement_l.toFixed(1).replace(".", "\\.")}\\s*-?\\s*(l|liter|litre)?\\b`).test(rest)) strong += 5;
    const words = engineWords(e);
    const hit = words.filter((w) => new RegExp(`(^|[^a-z0-9])${w.replace(/[.*+?^${}()|[\]\\-]/g, "\\$&")}([^a-z0-9]|$)`).test(rest));
    return { e, strong, hit, score: strong + hit.length - (words.length - hit.length) * 0.5 };
  });
  const candidates = scored.some((x) => x.strong) ? scored.filter((x) => x.strong) : scored.filter((x) => x.hit.length);
  if (candidates.length) {
    const best = Math.max(...candidates.map((x) => (x.strong ? x.score : 0)));
    const top = candidates.filter((x) => (x.strong ? x.score : 0) === best);
    if (top.length > 1) {
      out.problems.push(`**Applies to** "${text.trim()}" could mean more than one engine: ${top.map((x) => `\`${x.e.id}\` (${x.e.name})`).join(", ")}. Name one engine (an engine id is safest), or open one issue per engine.`);
    } else {
      out.engine = top[0].e;
      rest = rest.replace(out.engine.id, " ");
      if (out.engine.displacement_l) rest = rest.replace(new RegExp(`\\b${out.engine.displacement_l.toFixed(1).replace(".", "\\.")}\\s*-?\\s*(l|liter|litre)?\\b`), " ");
      for (const w of top[0].hit) rest = rest.replace(w, " ");
      rest = rest.replace(/\b(turbo|turbocharged|naturally aspirated|na|i4|v6|v8|hybrid|gas|gasoline)\b/g, " ");
    }
  }

  // Transmission
  const byType: [RegExp, string][] = [
    [/\be-?cvt\b/, "ecvt"],
    [/\bcvt\b/, "cvt"],
    [/\b(manual|stick|mt|\d-?speed manual|\dmt)\b/, "manual"],
    [/\b(dct|dual[- ]clutch)\b/, "dct"],
    [/\b(automatic|auto|at|\d+-?speed auto(matic)?)\b/, "automatic"],
  ];
  const direct = v.transmissions.find((t) => rest.includes(t.id.toLowerCase()) || squash(rest).includes(squash(t.name)));
  if (direct) {
    out.transmission = direct;
    rest = rest.replace(direct.id.toLowerCase(), " ").replace(direct.name.toLowerCase(), " ");
  } else {
    for (const [re, type] of byType) {
      const m = re.exec(rest);
      if (!m) continue;
      rest = rest.replace(m[0], " ");
      const c = v.transmissions.filter((t) => t.type === type);
      if (c.length === 1) out.transmission = c[0];
      else if (c.length > 1 && c.length < v.transmissions.length)
        out.problems.push(`**Applies to**: "${m[0].trim()}" matches ${c.map((t) => `\`${t.id}\``).join(" and ")}. Name one transmission.`);
      else if (!c.length) out.problems.push(`**Applies to**: this vehicle has no ${type} transmission in the manual (${v.transmissions.map((t) => `\`${t.id}\``).join(", ")}).`);
      break;
    }
  }

  out.leftover = /[a-z0-9]/.test(rest.replace(FILLER, " ").replace(/[^a-z0-9]+/g, " "));
  return out;
}

const sameYears = (a?: Years, b?: Years) => (a?.from ?? 0) === (b?.from ?? 0) && (a?.to ?? 0) === (b?.to ?? 0);
const normValue = (s: string) => s.toLowerCase().replace(/[\s·.,]+/g, "").replace(/ft-?lbs?|lbf-?ft|lb-?ft/g, "ftlb");
const describe = (s: SpecEntry) =>
  `“${s.value}”${s.engine ? ` (${s.engine})` : ""}${s.transmission ? ` (${s.transmission})` : ""}${s.years ? ` (${s.years.from}–${s.years.to ?? ""})` : ""}`;
const cite = (s: Source) => `${s.title}${s.locator ? `, ${s.locator}` : ""}`;

export const spec: Converter = async (ctx) => {
  const f = ctx.form.values;
  const problems: string[] = [];
  const vr = ctx.content.vehicle(f.vehicle);
  if (!vr.ok) problems.push(vr.problem);
  const kr = ctx.content.specKey(f.spec_key);
  if (!kr.ok) problems.push(kr.problem);
  const value = f.value.replace(/\s+/g, " ").trim();
  if (value.length > 160) problems.push("**Value** is long. Keep it to the value and its units, and put explanations under **Source**.");
  if (!vr.ok || !kr.ok) return { kind: "needs-info", problems };

  const v = vr.value;
  const key = kr.value;
  const scope = parseScope(f.applies_to, v);
  problems.push(...scope.problems);
  if (problems.length) return { kind: "needs-info", problems };

  const source = parseSource(f.source, ctx.today);
  const entry: SpecEntry = { key: key.id, value };
  if (scope.engine) entry.engine = scope.engine.id;
  if (scope.transmission) entry.transmission = scope.transmission.id;
  if (scope.years) entry.years = scope.years;
  if (scope.leftover) entry.notes = `Applies to: ${f.applies_to.trim()}`;
  entry.status = "unverified";
  entry.sources = [source];

  let src = ctx.changes.read(v.file);
  const doc = getIn(src) as { specs?: SpecEntry[]; contributors?: string[] };
  const specs = doc.specs ?? [];
  const where = [scope.engine?.name, scope.transmission?.name, scope.years && `${scope.years.from}–${scope.years.to ?? ""}`].filter(Boolean).join(", ");
  const what = `${key.label}${where ? ` (${where})` : ""}`;
  const summary: string[] = [];
  const review: string[] = [];
  let title: string;

  const i = specs.findIndex((s) => s.key === key.id && (s.engine ?? "") === (entry.engine ?? "") && (s.transmission ?? "") === (entry.transmission ?? "") && sameYears(s.years, entry.years));
  if (i >= 0 && normValue(specs[i].value) === normValue(value)) {
    const cur = specs[i];
    if ((cur.sources ?? []).some((s) => sameSource(s, source))) {
      return { kind: "close", reason: `The manual already lists ${what} for the ${vehicleLabel(v)} as “${cur.value}”, citing the same source. Thanks for confirming it!` };
    }
    src = appendIn(src, ["specs", i, "sources"], source);
    title = `Add a source for ${what}: ${v.make} ${v.model} ${v.generation}`;
    summary.push(`Adds a source to ${what} (“${cur.value}”), which is currently **${cur.status ?? "unverified"}**: ${cite(source)}.`);
  } else if (i >= 0) {
    const cur = specs[i];
    src = setIn(src, ["specs", i], entry);
    title = `Change ${what}: ${v.make} ${v.model} ${v.generation}`;
    summary.push(`Changes ${what} from “${cur.value}” to “${value}”.`);
    if (cur.status === "verified" || cur.status === "reviewed") {
      review.push(`⚠️ The current value is **${cur.status}** (${(cur.sources ?? []).map(cite).join("; ") || "no sources"}). Merge only if the new source is at least as good, and check it yourself.`);
    }
    if (cur.sources?.length) review.push("The old value's sources are removed (see the diff). Keep any that still apply.");
  } else {
    const lastSame = specs.map((s) => s.key).lastIndexOf(key.id);
    src = lastSame >= 0 ? insertIn(src, ["specs"], lastSame + 1, entry) : appendIn(src, ["specs"], entry);
    title = `Add ${what}: ${v.make} ${v.model} ${v.generation}`;
    summary.push(`Adds ${what} = “${value}”, citing ${cite(source)}.`);
    const others = specs.filter((s) => s.key === key.id);
    if (others.length) review.push(`The vehicle already has ${key.label} ${others.map(describe).join(", ")}. Check the new entry's engine, transmission and years don't overlap them.`);
  }

  if (scope.leftover) review.push(`"Applies to" said “${f.applies_to.trim()}”, which was only partly understood, so it is kept as a note. Check the engine, transmission and years.`);
  if (PRIMARY.has(source.type) && source.locator) review.push(`If you can open ${cite(source)}, check the value there and set \`status: verified\`.`);
  else if (source.type === "personal-experience") review.push("The source is the contributor's own vehicle: leave the value unverified until someone finds it in a manual.");
  else review.push(`Check the source type (\`${source.type}\`), title and page the importer guessed.`);

  if (!(doc.contributors ?? []).includes(contributorOf(ctx))) src = appendIn(src, ["contributors"], contributorOf(ctx));
  ctx.changes.write(v.file, src);
  return { kind: "change", title, summary, review, closes: true };
};
