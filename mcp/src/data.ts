/**
 * Loads the CarData static JSON API (the files the site build writes to api/v1/) from a
 * local directory or a deployed site, caches it, and builds a full-text index over it.
 */
import { existsSync } from "node:fs";
import { readFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import MiniSearch from "minisearch";

// ---------- Shapes of the api/v1 files (see site/src/pages/api/v1/[name].json.ts) ----------

export type Status = "draft" | "unverified" | "reviewed" | "verified";
export interface Source {
  title: string;
  url?: string;
  type: string;
  publisher?: string;
  locator?: string;
  accessed?: string;
  notes?: string;
}
export interface YearRange { from: number; to?: number }
export interface AppliesTo {
  generic: boolean;
  /** Narrows a generic procedure; see vehicleHas. */
  requires?: Requires;
  vehicles: { vehicle: string; engines?: string[]; years?: YearRange; notes?: string }[];
}
export interface SpecItem {
  key: string;
  label: string;
  group: string;
  value: string;
  engine?: string;
  transmission?: string;
  years?: YearRange;
  notes?: string;
  status: Status;
  sources: Source[];
}
export interface Engine {
  id: string;
  name: string;
  code?: string;
  displacement_l?: number;
  cylinders?: number;
  aspiration?: string;
  fuel?: string;
  years?: YearRange;
}
export interface KnownIssue {
  title: string;
  summary: string;
  engines?: string[];
  years?: YearRange;
  related_codes: string[];
  status: Status;
  sources: Source[];
}
export interface Vehicle {
  id: string;
  label: string;
  make: string;
  model: string;
  generation: string;
  generation_name?: string;
  years: YearRange;
  body_styles: string[];
  nhtsa?: { make: string; model: string };
  /** Outside write-ups, threads and videos; `procedure` ties one to a procedure. Linked, not copied. */
  references: (Source & { procedure?: string })[];
  engines: Engine[];
  transmissions: { id: string; name: string; type: string }[];
  specs: SpecItem[];
  known_issues: KnownIssue[];
  missing_core_specs: string[];
  procedures: string[];
  diagrams: string[];
  url: string;
}
export interface Step {
  n: number;
  title?: string;
  text: string;
  callout?: { type: "warning" | "caution" | "note" | "tip"; text: string };
  torque?: string;
  image_url?: string;
  image_alt?: string;
  image_credit?: string;
  image_license?: string;
  image_source?: string;
}
export interface Procedure {
  id: string;
  title: string;
  system: string;
  system_title: string;
  summary: string;
  applies_to: AppliesTo;
  difficulty: number;
  time_minutes?: number;
  specs: string[];
  diagrams: string[];
  tools: string[];
  parts: { name: string; notes?: string; part_numbers: { brand: string; number: string; fits?: string }[] }[];
  warnings: string[];
  steps: Step[];
  /** Pro tips; `avoid` marks an old trick not to use. */
  tips?: { title: string; text: string; why?: string; caution?: string; avoid: boolean }[];
  status: Status;
  sources: Source[];
  contributors: string[];
  last_reviewed?: string;
  tags: string[];
  notes_markdown?: string;
  url: string;
}
export interface Code {
  id: string;
  code: string;
  title: string;
  system: string;
  category: string;
  generic: boolean;
  severity: "low" | "moderate" | "high";
  summary: string;
  symptoms: string[];
  common_causes: string[];
  diagnosis: string[];
  related_codes: string[];
  related_procedures: string[];
  vehicle_notes: { vehicle: string; engines?: string[]; note: string }[];
  status: Status;
  sources: Source[];
  url: string;
}
export interface Diagram {
  id: string;
  title: string;
  type: string;
  system: string;
  applies_to: AppliesTo;
  image_url: string;
  description: string;
  legend: { label: string; description: string }[];
  status: Status;
  credit: string;
  license: string;
  source_url?: string;
  sources: Source[];
  tags: string[];
  url: string;
}
export interface SystemChapter { id: string; number: number; title: string; summary: string; url: string }
export interface SpecKey {
  id: string;
  group: string;
  label: string;
  core: boolean;
  /** Only vehicles that have this can have the key; see vehicleHas. */
  requires?: Requires;
  description?: string;
}
export interface Manifest {
  name: string;
  api_version: number;
  generated_at: string;
  site: string;
  counts: Record<string, number>;
}

/** One generation from catalog.json: every model sold in the US since 1996, manual or not. */
export interface CatalogGeneration {
  id: string;
  make: string;
  model: string;
  generation: string;
  name: string;
  years: YearRange;
  nhtsa?: { make: string; model: string };
  /** Id of the generation this one is, sold under another make or model name. */
  see?: string;
  has_manual: boolean;
  url: string;
}

export type DocType = "procedure" | "code" | "vehicle" | "diagram";
export interface SearchDoc {
  id: string;
  type: DocType;
  ref: string;
  title: string;
  text: string;
  tags: string;
  system?: string;
}

export interface Manual {
  source: string;
  manifest: Manifest;
  systems: SystemChapter[];
  specKeys: SpecKey[];
  vehicles: Vehicle[];
  procedures: Procedure[];
  codes: Code[];
  diagrams: Diagram[];
  /** Empty when the API predates catalog.json. */
  catalog: CatalogGeneration[];
  vehicle: Map<string, Vehicle>;
  procedure: Map<string, Procedure>;
  code: Map<string, Code>;
  diagram: Map<string, Diagram>;
  system: Map<string, SystemChapter>;
  specKey: Map<string, SpecKey>;
  index: MiniSearch<SearchDoc>;
}

// ---------- Source resolution ----------

type DataSource = { kind: "dir"; location: string } | { kind: "url"; location: string };

const HERE = dirname(fileURLToPath(import.meta.url));
/** mcp/dist or mcp/src -> repo/site/dist/api/v1, for running from a checkout after `npm run build:site`. */
const LOCAL_BUILD = resolve(HERE, "../../site/dist/api/v1");

export function resolveSource(): DataSource {
  const dir = process.env.CARDATA_DATA_DIR?.trim();
  if (dir) return { kind: "dir", location: resolve(dir) };
  const url = process.env.CARDATA_API_URL?.trim();
  if (url) return { kind: "url", location: url.replace(/\/+$/, "") };
  if (existsSync(resolve(LOCAL_BUILD, "manifest.json"))) return { kind: "dir", location: LOCAL_BUILD };
  throw new Error(
    "No CarData data source found. Either set CARDATA_API_URL to a deployed site's API " +
      "(for example https://openshopmanual.github.io/cardata/api/v1), set CARDATA_DATA_DIR to a folder " +
      "containing the api/v1 JSON files, or run `npm run build:site` in the repository first.",
  );
}

/** Thrown when a JSON file isn't there at all, as opposed to a timeout or a server error. */
class MissingFile extends Error {}

async function readJson<T>(src: DataSource, name: string, signal?: AbortSignal): Promise<T> {
  if (src.kind === "dir") {
    const file = resolve(src.location, `${name}.json`);
    const text = await readFile(file, "utf8").catch((e: NodeJS.ErrnoException) => {
      throw e.code === "ENOENT" ? new MissingFile(`${file} doesn't exist`) : e;
    });
    return JSON.parse(text) as T;
  }
  const res = await fetch(`${src.location}/${name}.json`, {
    headers: { Accept: "application/json", "User-Agent": "cardata-mcp-server" },
    signal: signal ? AbortSignal.any([signal, AbortSignal.timeout(30_000)]) : AbortSignal.timeout(30_000),
  });
  if (res.status === 404) throw new MissingFile(`${src.location}/${name}.json doesn't exist (HTTP 404)`);
  if (!res.ok) {
    throw new Error(
      `Could not load ${name}.json from ${src.location} (HTTP ${res.status}). Check that CARDATA_API_URL points at the site's api/v1 folder.`,
    );
  }
  return (await res.json()) as T;
}

// ---------- Cache ----------

const TTL_MS = Number(process.env.CARDATA_CACHE_TTL_SECONDS ?? 600) * 1000;
let cached: { at: number; manual: Manual } | undefined;
let loading: Promise<Manual> | undefined;

/** The manual, loaded once and refreshed after CARDATA_CACHE_TTL_SECONDS (default 10 minutes). */
export async function getManual(signal?: AbortSignal): Promise<Manual> {
  if (cached && Date.now() - cached.at < TTL_MS) return cached.manual;
  loading ??= load(signal)
    .then((manual) => {
      cached = { at: Date.now(), manual };
      return manual;
    })
    .finally(() => {
      loading = undefined;
    });
  return loading;
}

async function load(signal?: AbortSignal): Promise<Manual> {
  const src = resolveSource();
  const [manifest, systems, specKeys, vehicles, procedures, codes, diagrams, catalog] = await Promise.all([
    readJson<Manifest>(src, "manifest", signal),
    readJson<SystemChapter[]>(src, "systems", signal),
    readJson<SpecKey[]>(src, "spec-keys", signal),
    readJson<Vehicle[]>(src, "vehicles", signal),
    readJson<Procedure[]>(src, "procedures", signal),
    readJson<Code[]>(src, "codes", signal),
    readJson<Diagram[]>(src, "diagrams", signal),
    // Sites built before the catalog have no catalog.json. Any other failure fails the load, so an
    // empty catalog isn't cached in its place.
    readJson<CatalogGeneration[]>(src, "catalog", signal).catch((e: unknown) => {
      if (e instanceof MissingFile) return [];
      throw e;
    }),
  ]);
  const byId = <T extends { id: string }>(list: T[]) => new Map(list.map((x) => [x.id, x]));
  return {
    source: src.location,
    manifest,
    systems,
    specKeys,
    vehicles,
    procedures,
    codes,
    diagrams,
    catalog,
    vehicle: byId(vehicles),
    procedure: byId(procedures),
    code: byId(codes),
    diagram: byId(diagrams),
    system: byId(systems),
    specKey: byId(specKeys),
    index: buildIndex(vehicles, procedures, codes, diagrams),
  };
}

function buildIndex(vehicles: Vehicle[], procedures: Procedure[], codes: Code[], diagrams: Diagram[]) {
  const docs: SearchDoc[] = [
    ...procedures.map((p) => ({
      id: `procedure:${p.id}`,
      type: "procedure" as const,
      ref: p.id,
      title: p.title,
      tags: [...p.tags, p.system_title].join(" "),
      system: p.system,
      text: [p.summary, ...p.steps.map((s) => `${s.title ?? ""} ${s.text} ${s.callout?.text ?? ""}`), ...p.tools, ...p.parts.map((x) => x.name), p.notes_markdown ?? ""].join(" "),
    })),
    ...codes.map((c) => ({
      id: `code:${c.id}`,
      type: "code" as const,
      ref: c.id,
      title: `${c.id} ${c.title}`,
      tags: `${c.category} ${c.code} check engine light MIL CEL`,
      text: [c.summary, ...c.symptoms, ...c.common_causes, ...c.diagnosis, ...c.vehicle_notes.map((n) => n.note)].join(" "),
    })),
    ...vehicles.map((v) => ({
      id: `vehicle:${v.id}`,
      type: "vehicle" as const,
      ref: v.id,
      title: v.label,
      tags: [v.make, v.model, v.model.replace(/[^a-z0-9]/gi, ""), v.generation, ...v.engines.map((e) => `${e.name} ${e.code ?? ""}`)].join(" "),
      text: [...v.specs.map((s) => `${s.label} ${s.value}`), ...v.known_issues.map((k) => `${k.title} ${k.summary}`)].join(" "),
    })),
    ...diagrams.map((g) => ({
      id: `diagram:${g.id}`,
      type: "diagram" as const,
      ref: g.id,
      title: g.title,
      tags: [...g.tags, g.type].join(" "),
      system: g.system,
      text: [g.description, ...g.legend.map((l) => `${l.label} ${l.description}`)].join(" "),
    })),
  ];
  const index = new MiniSearch<SearchDoc>({
    fields: ["title", "tags", "text"],
    storeFields: ["type", "ref", "title", "system"],
    searchOptions: { boost: { title: 4, tags: 2 }, prefix: true, fuzzy: (term) => (term.length > 5 ? 0.2 : false) },
  });
  index.addAll(docs);
  return index;
}

// ---------- Joins shared by the tools ----------

export function appliesTo(applies: AppliesTo, v: Vehicle): boolean {
  return applies.vehicles.some((a) => a.vehicle === v.id) || (applies.generic && vehicleHas(v, applies.requires));
}

export type Requires = "combustion" | "conventional" | "automatic" | "manual";
const AUTOMATIC = new Set(["automatic", "cvt", "ecvt", "dct"]);
const NOT_CONVENTIONAL = new Set(["electric", "hybrid", "plug-in-hybrid"]);

/**
 * Whether a vehicle has what a spec key or a generic procedure needs: `combustion` (an engine that
 * burns fuel), `conventional` (one without a hybrid system), `automatic` or `manual`. Same rule as the site.
 */
export function vehicleHas(v: Vehicle, requires: Requires | undefined): boolean {
  switch (requires) {
    case "combustion":
      return !v.engines.length || v.engines.some((e) => e.fuel !== "electric");
    case "conventional":
      return !v.engines.length || v.engines.some((e) => !NOT_CONVENTIONAL.has(e.fuel ?? ""));
    case "automatic":
      return !v.transmissions.length || v.transmissions.some((t) => AUTOMATIC.has(t.type));
    case "manual":
      return !v.transmissions.length || v.transmissions.some((t) => t.type === "manual");
    default:
      return true;
  }
}

/** Whether a vehicle can have a value for a key: no oil on an electric car. */
export function keyApplies(k: SpecKey, v: Vehicle): boolean {
  return vehicleHas(v, k.requires);
}

export function yearsLabel(y: YearRange): string {
  if (y.to === undefined) return `${y.from}–present`;
  return y.from === y.to ? String(y.from) : `${y.from}–${y.to}`;
}

export function coversYear(v: Vehicle, year: number): boolean {
  return year >= v.years.from && year <= (v.years.to ?? new Date().getFullYear() + 1);
}

const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, "");

/** A free-text query split into a model year (a 4-digit word, or the one given) and the other words. */
function parseQuery(query: string, year?: number): { year?: number; terms: string[] } {
  let y = year;
  const terms: string[] = [];
  for (const w of query.toLowerCase().split(/\s+/).filter(Boolean)) {
    if (/^(19|20)\d{2}$/.test(w) && y === undefined) y = Number(w);
    else terms.push(norm(w));
  }
  return { year: y, terms };
}

/**
 * Whether every query term starts at a word of `text`, so "ram" finds "Ram 1500" but not "Duramax",
 * and "ion" finds the Saturn Ion but not "generation". A term may run on across words:
 * "grandcherokee", or "silverado1500".
 */
function matchesTerms(text: string, terms: string[]): boolean {
  const words = text.split(/[\s/·,()]+/).map(norm).filter(Boolean);
  const from = words.map((_, i) => words.slice(i).join(""));
  return terms.every((t) => t === "" || from.some((w) => w.startsWith(t)));
}

/** Catalog generations, manual or not, that match a parsed query. */
function catalogMatches(m: Manual, q: { year?: number; terms: string[] }): CatalogGeneration[] {
  return m.catalog.filter((g) => {
    if (q.year !== undefined && (q.year < g.years.from || q.year > (g.years.to ?? new Date().getFullYear() + 1))) return false;
    return matchesTerms([g.make, g.model, g.generation, g.name, g.nhtsa?.model ?? ""].join(" "), q.terms);
  });
}

/**
 * Match vehicles from free text such as "2018 honda civic 1.5" or "f150". A 4-digit year
 * filters by production years; every other word must start a word of the make, model,
 * generation or engine names (see matchesTerms). The catalog adds two ways in: another name the vehicle was sold
 * under ("2010 dodge ram 1500" is the Ram 1500's manual), and years of its generation that the
 * manual doesn't cover yet, as the site's vehicle picker does.
 */
export function findVehicles(m: Manual, query: string, year?: number): Vehicle[] {
  const q = parseQuery(query, year);
  const found = m.vehicles.filter((v) => {
    if (q.year !== undefined && !coversYear(v, q.year)) return false;
    const text = [v.make, v.model, v.generation, v.generation_name ?? "", ...v.engines.map((e) => `${e.name} ${e.code ?? ""}`)].join(" ");
    return matchesTerms(text, q.terms);
  });
  for (const g of catalogMatches(m, q)) {
    const v = g.has_manual ? m.vehicle.get(g.see ?? g.id) : undefined;
    if (v && !found.includes(v)) found.push(v);
  }
  return found;
}

/**
 * Generations without a manual that match the same free text and year as findVehicles, from the
 * catalog of everything sold in the US since 1996.
 */
export function findInCatalog(m: Manual, query: string, year?: number): CatalogGeneration[] {
  return catalogMatches(m, parseQuery(query, year)).filter((g) => !g.has_manual);
}

/** Spec values for one vehicle, optionally narrowed to an engine (values without an engine always apply). */
export function specsFor(v: Vehicle, opts: { keys?: string[]; engine?: string } = {}): SpecItem[] {
  return v.specs.filter(
    (s) => (!opts.keys || opts.keys.includes(s.key)) && (!opts.engine || !s.engine || s.engine === opts.engine),
  );
}
