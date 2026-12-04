/**
 * Loads every collection once, checks the references between them, and exposes the joins
 * the pages need (procedures for a vehicle, spec values for a procedure, and so on).
 * A broken reference throws, which fails `astro build` with a message naming the file.
 */
import { getCollection, type CollectionEntry } from "astro:content";
import { GITHUB_BRANCH, GITHUB_REPO } from "./config";
import { isLinkedPhoto, LINKABLE_PHOTO } from "./photos";

export type Vehicle = CollectionEntry<"vehicles">;
export type Procedure = CollectionEntry<"procedures">;
export type Code = CollectionEntry<"codes">;
export type Diagram = CollectionEntry<"diagrams">;
/** A Learn article: a "how it works" explainer, a tutorial or an in-depth chapter on one system. */
export type Article = CollectionEntry<"learn">;
export type System = CollectionEntry<"systems">;
export type SpecKey = CollectionEntry<"specKeys">;
export type SpecItem = Vehicle["data"]["specs"][number];
export type Status = SpecItem["status"];
export type Source = SpecItem["sources"][number];
export type Reference = Vehicle["data"]["references"][number];
export type CatalogMake = CollectionEntry<"catalog">;

/**
 * One generation of a model: from content/catalog/, or from a manual the catalog doesn't list.
 * Every generation has a page; one with a manual opens the manual.
 */
export interface Generation {
  /** <make>/<model>/<generation>: the id its manual has, or would have, in content/vehicles/. */
  id: string;
  make: string;
  model: string;
  /** Generation slug, e.g. 10th-gen or xv70. */
  generation: string;
  /** e.g. "8th generation (XV70)" */
  name: string;
  years: { from: number; to?: number };
  /** Make and model as NHTSA's recall database files them, for live recalls and complaints. */
  nhtsa?: { make: string; model: string };
  /** The manual, once someone has started it. */
  vehicle?: Vehicle;
  /** Id of the generation this one is: the same vehicle sold under another make or model name. */
  see?: string;
  wikipedia?: string;
  notes?: string;
  filePath?: string;
}

export interface Data {
  systems: System[];
  specKeys: SpecKey[];
  vehicles: Vehicle[];
  procedures: Procedure[];
  codes: Code[];
  diagrams: Diagram[];
  articles: Article[];
  /** Every generation in the catalog, plus manuals it doesn't list; by make, model and year. */
  generations: Generation[];
  system: Map<string, System>;
  specKey: Map<string, SpecKey>;
  vehicle: Map<string, Vehicle>;
  procedure: Map<string, Procedure>;
  code: Map<string, Code>;
  diagram: Map<string, Diagram>;
  article: Map<string, Article>;
  generation: Map<string, Generation>;
}

let cached: Promise<Data> | undefined;

export function getData(): Promise<Data> {
  cached ??= load();
  return cached;
}

async function load(): Promise<Data> {
  const [systems, specKeys, vehicles, procedures, codes, diagrams, articles, catalog] = await Promise.all([
    getCollection("systems"),
    getCollection("specKeys"),
    getCollection("vehicles"),
    getCollection("procedures"),
    getCollection("codes"),
    getCollection("diagrams"),
    getCollection("learn"),
    getCollection("catalog"),
  ]);
  systems.sort((a, b) => a.data.number - b.data.number);
  vehicles.sort((a, b) => vehicleLabel(a).localeCompare(vehicleLabel(b)));
  procedures.sort((a, b) => a.data.title.localeCompare(b.data.title));
  codes.sort((a, b) => a.id.localeCompare(b.id));
  diagrams.sort((a, b) => a.data.title.localeCompare(b.data.title));
  articles.sort((a, b) => a.data.title.localeCompare(b.data.title));

  const byId = <T extends { id: string }>(list: T[]) => new Map(list.map((e) => [e.id, e]));
  const { generations, errors: catalogErrors } = buildGenerations(catalog, vehicles);
  const data: Data = {
    systems,
    specKeys,
    vehicles,
    procedures,
    codes,
    diagrams,
    articles,
    generations,
    system: byId(systems),
    specKey: byId(specKeys),
    vehicle: byId(vehicles),
    procedure: byId(procedures),
    code: byId(codes),
    diagram: byId(diagrams),
    article: byId(articles),
    generation: byId(generations),
  };
  validate(data, catalogErrors);
  return data;
}

/** "Silverado 1500" -> "silverado-1500", "Mercedes-Benz" -> "mercedes-benz". */
export const slugify = (s: string) =>
  s.toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");

type NhtsaName = string | { make: string; model: string } | false | undefined;
type Years = { from: number; to?: number };

/** The years two ranges cover between them; open-ended if either is. */
const spanOf = (a: Years, b: Years): Years => ({
  from: Math.min(a.from, b.from),
  to: a.to === undefined || b.to === undefined ? undefined : Math.max(a.to, b.to),
});

/**
 * Joins the catalog with the manuals. A manual's own make, model, generation name and NHTSA
 * spelling win over its catalog entry, since they were checked against the owner's manuals; its
 * years are widened to the whole generation's, so every year of it finds the manual.
 */
function buildGenerations(catalog: CatalogMake[], vehicles: Vehicle[]): { generations: Generation[]; errors: string[] } {
  const errors: string[] = [];
  const byId = new Map<string, Generation>();
  for (const c of catalog) {
    const file = c.filePath ?? c.id;
    if (slugify(c.data.make) !== c.id) errors.push(`${file}: name the file ${slugify(c.data.make)}.yaml after its make, ${c.data.make}`);
    const nhtsaMake = c.data.nhtsa_make ?? c.data.make.toUpperCase();
    const nhtsa = (n: NhtsaName, model: string) =>
      n === false ? undefined : typeof n === "object" ? n : { make: nhtsaMake, model: n ?? model };
    const models = new Set<string>();
    for (const m of c.data.models) {
      const modelSlug = m.slug ?? slugify(m.name);
      if (models.has(modelSlug)) errors.push(`${file}: model "${m.name}" is listed twice (slug ${modelSlug})`);
      models.add(modelSlug);
      for (const g of m.generations) {
        const id = `${c.id}/${modelSlug}/${g.slug}`;
        if (byId.has(id)) errors.push(`${file}: ${id} is listed twice`);
        if (g.years.to !== undefined && g.years.to < g.years.from) errors.push(`${file}: ${id} ends (${g.years.to}) before it starts (${g.years.from})`);
        byId.set(id, {
          id,
          make: c.data.make,
          model: m.name,
          generation: g.slug,
          name: g.name,
          years: g.years,
          nhtsa: nhtsa(g.nhtsa !== undefined ? g.nhtsa : m.nhtsa, m.name),
          see: g.see,
          wikipedia: m.wikipedia,
          notes: g.notes,
          filePath: c.filePath,
        });
      }
    }
  }
  for (const v of vehicles) {
    const g = byId.get(v.id);
    if (g?.see) errors.push(`${g.filePath}: ${v.id} has a manual (${v.filePath}), so it can't point to ${g.see} with \`see\``);
    byId.set(v.id, {
      ...g,
      id: v.id,
      make: v.data.make,
      model: v.data.model,
      generation: v.id.split("/").at(-1)!,
      name: v.data.generation_name ?? v.data.generation,
      // The whole generation, so the picker finds it for every year: a manual may cover fewer
      // years than the generation ran (it shows its own on its page).
      years: g ? spanOf(g.years, v.data.years) : v.data.years,
      nhtsa: v.data.nhtsa ?? g?.nhtsa,
      vehicle: v,
      see: undefined,
    });
  }
  for (const g of byId.values()) {
    if (!g.see) continue;
    const target = byId.get(g.see);
    if (!target) errors.push(`${g.filePath}: ${g.id} has see: ${g.see}, which isn't in the catalog or content/vehicles/`);
    else if (target.see) errors.push(`${g.filePath}: ${g.id} has see: ${g.see}, which itself points to ${target.see}: point to that`);
  }
  const generations = [...byId.values()].sort(
    (a, b) => a.make.localeCompare(b.make) || a.model.localeCompare(b.model) || a.years.from - b.years.from,
  );
  return { generations, errors };
}

/** Sources that can back a "verified" value: the manufacturer's own documentation. */
const PRIMARY_SOURCE = new Set<Source["type"]>(["owners-manual", "service-manual", "tsb"]);

/** Short name for an inline citation: which manual or TSB matters more than who published it. */
export const citeName = (s: Source) => (PRIMARY_SOURCE.has(s.type) ? s.title : (s.publisher ?? s.title));

function validate(d: Data, catalogErrors: string[]) {
  const errors: string[] = [...catalogErrors];
  const where = (e: { filePath?: string; id: string }) => e.filePath ?? e.id;

  const checkApplies = (
    e: Procedure | Diagram,
    applies: Procedure["data"]["applies_to"],
  ) => {
    for (const a of applies.vehicles) {
      const v = d.vehicle.get(a.vehicle);
      if (!v) {
        errors.push(`${where(e)}: unknown vehicle "${a.vehicle}" (known: ${[...d.vehicle.keys()].join(", ")})`);
        continue;
      }
      for (const eng of a.engines ?? []) {
        if (!v.data.engines.some((x) => x.id === eng)) errors.push(`${where(e)}: vehicle ${a.vehicle} has no engine "${eng}"`);
      }
    }
  };

  for (const v of d.vehicles) {
    const engines = new Set(v.data.engines.map((e) => e.id));
    const trans = new Set(v.data.transmissions.map((t) => t.id));
    for (const s of v.data.specs) {
      if (!d.specKey.has(s.key)) errors.push(`${where(v)}: unknown spec key "${s.key}" (add it to content/spec-keys.yaml)`);
      if (s.engine && !engines.has(s.engine)) errors.push(`${where(v)}: spec ${s.key} names unknown engine "${s.engine}"`);
      if (s.transmission && !trans.has(s.transmission))
        errors.push(`${where(v)}: spec ${s.key} names unknown transmission "${s.transmission}"`);
      if (s.status === "verified" && !s.sources.some((x) => PRIMARY_SOURCE.has(x.type) && x.locator))
        errors.push(
          `${where(v)}: spec ${s.key} is marked verified: cite an owner's manual, service manual or TSB with a locator (page or section), or mark it unverified`,
        );
    }
    for (const k of v.data.known_issues) {
      for (const eng of k.engines ?? []) {
        if (!engines.has(eng)) errors.push(`${where(v)}: known issue "${k.title}" names unknown engine "${eng}"`);
      }
      // A recall is the maker's own defect report, so it's a primary source for the issue itself.
      if (k.status === "verified" && !k.sources.some((x) => PRIMARY_SOURCE.has(x.type) || x.type === "recall"))
        errors.push(`${where(v)}: known issue "${k.title}" is marked verified: cite a TSB, recall, owner's manual or service manual, or mark it unverified`);
    }
    for (const r of v.data.references) {
      if (r.procedure && !d.procedure.has(r.procedure)) errors.push(`${where(v)}: reference "${r.title}" names unknown procedure "${r.procedure}"`);
      if (!r.url) errors.push(`${where(v)}: reference "${r.title}" needs a url`);
      // Linked, not copied: the reader sees whose work it is (the site, forum member or channel).
      if (!r.publisher) errors.push(`${where(v)}: reference "${r.title}" needs a publisher: the site, author or YouTube channel`);
    }
  }
  for (const p of d.procedures) {
    if (!d.system.has(p.data.system)) errors.push(`${where(p)}: unknown system "${p.data.system}"`);
    for (const k of p.data.specs) if (!d.specKey.has(k)) errors.push(`${where(p)}: unknown spec key "${k}"`);
    p.data.steps.forEach((s, i) => {
      const step = `${where(p)}: step ${i + 1}`;
      if (s.torque && !d.specKey.has(s.torque)) errors.push(`${step} torque names unknown spec key "${s.torque}"`);
      if ((s.image_source || s.image_license || s.image_credit) && !s.image) errors.push(`${step} has image credit/license/source but no image`);
      // Every photo says what it shows, for screen readers and when it doesn't load.
      if (s.image && !s.image_alt?.trim()) errors.push(`${step} has a photo without image_alt: say what it shows, e.g. "Socket on the caliper's lower guide pin bolt"`);
      // ...and who took it. A contributor's own photo is credited to them (the issue importer does this).
      if (s.image && !isLinkedPhoto(s.image) && !s.image_credit) errors.push(`${step} has a photo without image_credit: who took it`);
      // Imported photos must carry their license and attribution (CC BY requires credit).
      if (s.image_source && (!s.image_license || !s.image_credit)) errors.push(`${step} imports a photo from ${s.image_source}: set image_license and image_credit`);
      if (isLinkedPhoto(s.image)) {
        if (!LINKABLE_PHOTO.test(s.image))
          errors.push(`${step} links its photo from ${new URL(s.image).host}, which isn't a host that allows it (Wikimedia Commons' Special:FilePath or Flickr): copy the photo with npm run import-photo -- --download, or link the page as a reference`);
        if (!s.image_source || !s.image_license || !s.image_credit) errors.push(`${step} links a photo: set image_source, image_license and image_credit`);
      }
    });
    for (const t of p.data.tips) {
      if (t.avoid && !t.why) errors.push(`${where(p)}: tip "${t.title}" is an old trick to avoid: say why in \`why\` (why it seems to work, and what it does)`);
    }
    if (p.data.tips.length && !p.data.sources.length) errors.push(`${where(p)}: pro tips need sources`);
    for (const g of p.data.diagrams) if (!d.diagram.has(g)) errors.push(`${where(p)}: unknown diagram "${g}"`);
    checkApplies(p, p.data.applies_to);
  }
  for (const g of d.diagrams) {
    if (!d.system.has(g.data.system)) errors.push(`${where(g)}: unknown system "${g.data.system}"`);
    checkApplies(g, g.data.applies_to);
  }
  for (const c of d.codes) {
    if (c.id !== c.data.code) errors.push(`${where(c)}: file name must match code ${c.data.code}`);
    for (const p of c.data.related_procedures) if (!d.procedure.has(p)) errors.push(`${where(c)}: unknown procedure "${p}"`);
    for (const n of c.data.vehicle_notes) if (!d.vehicle.has(n.vehicle)) errors.push(`${where(c)}: unknown vehicle "${n.vehicle}"`);
  }
  for (const a of d.articles) {
    if (!d.system.has(a.data.system)) errors.push(`${where(a)}: unknown system "${a.data.system}"`);
    for (const p of a.data.related_procedures) if (!d.procedure.has(p)) errors.push(`${where(a)}: unknown procedure "${p}"`);
    for (const c of a.data.related_codes) if (!d.code.has(c.toUpperCase()) && !d.code.has(c)) errors.push(`${where(a)}: unknown trouble code "${c}"`);
    for (const r of a.data.related_articles) if (!d.article.has(r)) errors.push(`${where(a)}: unknown article "${r}"`);
    if (a.data.status === "verified" && !a.data.sources.length) errors.push(`${where(a)}: a verified article needs sources`);
    if (a.data.kind === "tutorial" && !a.data.topic) errors.push(`${where(a)}: a tutorial needs a topic (roadside, maintenance or checks)`);
    if (a.data.kind !== "tutorial" && a.data.topic) errors.push(`${where(a)}: only tutorials have a topic`);
  }

  if (errors.length) {
    throw new Error(`Content validation failed:\n  - ${errors.join("\n  - ")}`);
  }
}

// ---------- Labels ----------

export function yearsLabel(y: { from: number; to?: number }): string {
  if (y.to === undefined) return `${y.from}–present`;
  return y.from === y.to ? String(y.from) : `${y.from}–${y.to}`;
}

export function vehicleName(v: Vehicle): string {
  return `${v.data.make} ${v.data.model}`;
}

export function vehicleLabel(v: Vehicle): string {
  const gen = v.data.generation_name ?? v.data.generation;
  return `${v.data.make} ${v.data.model} ${yearsLabel(v.data.years)} · ${gen}`;
}

export function generationLabel(g: Generation): string {
  return `${g.make} ${g.model} ${yearsLabel(g.years)} · ${g.name}`;
}

/** The other names a generation was sold under: catalog entries that point to it with `see`. */
export const alsoSoldAs = (d: Data, id: string) => d.generations.filter((x) => x.see === id);

/** Generations that have their own page: everything but the ones that are another under a new name. */
export const generationPages = (d: Data) => d.generations.filter((g) => !g.see);

/**
 * One row per catalog entry for the Year/Make/Model picker (lib/vehicle-picker.ts):
 * [make, model, generation name, first year, last year, page id, has a manual (1/0)].
 * A renamed vehicle keeps its own make and model but opens the page it points to.
 */
export function pickerRows(d: Data): [string, string, string, number, number, string, 0 | 1][] {
  const nextYear = new Date().getFullYear() + 1;
  return d.generations.map((g) => {
    const page = g.see ?? g.id;
    return [g.make, g.model, g.name, g.years.from, g.years.to ?? nextYear, page, d.generation.get(page)?.vehicle ? 1 : 0];
  });
}

export function vehicleCoversYear(v: Vehicle, year: number): boolean {
  return year >= v.data.years.from && year <= (v.data.years.to ?? new Date().getFullYear() + 1);
}

// ---------- Joins ----------

const AUTOMATIC = new Set(["automatic", "cvt", "ecvt", "dct"]);
const NOT_CONVENTIONAL = new Set(["electric", "hybrid", "plug-in-hybrid"]);

/** The in-depth chapters in the manual's chapter order (content/systems.yaml), then by title. */
export function inDepth(d: Data): Article[] {
  const n = (a: Article) => d.system.get(a.data.system)?.data.number ?? 99;
  return d.articles.filter((a) => a.data.kind === "in-depth").sort((a, b) => n(a) - n(b) || a.data.title.localeCompare(b.data.title));
}

/**
 * Whether a vehicle has what a spec key or a generic procedure needs (see `requires` in
 * content.config.ts). A vehicle whose engines or transmissions aren't listed yet counts.
 */
export function vehicleHas(v: Vehicle, requires: "combustion" | "conventional" | "automatic" | "manual" | undefined): boolean {
  const { engines, transmissions } = v.data;
  switch (requires) {
    case "combustion":
      return !engines.length || engines.some((e) => e.fuel !== "electric");
    case "conventional":
      return !engines.length || engines.some((e) => !NOT_CONVENTIONAL.has(e.fuel ?? ""));
    case "automatic":
      return !transmissions.length || transmissions.some((t) => AUTOMATIC.has(t.type));
    case "manual":
      return !transmissions.length || transmissions.some((t) => t.type === "manual");
    default:
      return true;
  }
}

/** "Applies to" for a generic procedure or diagram. */
export function genericLabel(applies: Procedure["data"]["applies_to"]): string {
  switch (applies.requires) {
    case "combustion":
      return "Vehicles with a fuel-burning engine, hybrids included (general)";
    case "conventional":
      return "Vehicles with a 12 V starter and alternator: not hybrids or electric (general)";
    case "automatic":
      return "Vehicles with an automatic, CVT or dual-clutch transmission (general)";
    case "manual":
      return "Vehicles with a manual transmission (general)";
    default:
      return "Most vehicles (general)";
  }
}

export function appliesToVehicle(applies: Procedure["data"]["applies_to"], vehicleId: string, v?: Vehicle): boolean {
  if (applies.vehicles.some((a) => a.vehicle === vehicleId)) return true;
  return applies.generic && (!v || vehicleHas(v, applies.requires));
}

/** Vehicles a procedure lists explicitly, or every vehicle that has what a generic one needs. */
export function vehiclesFor(d: Data, applies: Procedure["data"]["applies_to"]): Vehicle[] {
  if (applies.generic) return d.vehicles.filter((v) => vehicleHas(v, applies.requires));
  return applies.vehicles.map((a) => d.vehicle.get(a.vehicle)!).filter(Boolean);
}

export interface SpecValue {
  value: string;
  qualifier?: string;
  item: SpecItem;
}

/** Every value a vehicle has recorded for one spec key, labelled with its engine/transmission. */
export function specValues(v: Vehicle, key: string): SpecValue[] {
  return v.data.specs
    .filter((s) => s.key === key)
    .map((item) => {
      const q: string[] = [];
      if (item.engine) q.push(v.data.engines.find((e) => e.id === item.engine)?.name ?? item.engine);
      if (item.transmission) q.push(v.data.transmissions.find((t) => t.id === item.transmission)?.name ?? item.transmission);
      if (item.years) q.push(yearsLabel(item.years));
      return { value: item.value, qualifier: q.join(", ") || undefined, item };
    });
}

/** Whether a vehicle can have a value for a key: no oil on an electric car. */
export function keyApplies(k: SpecKey, v: Vehicle): boolean {
  return vehicleHas(v, k.data.requires);
}

/** Core spec keys a vehicle has no value for — the "wanted" list. */
export function missingCoreSpecs(d: Data, v: Vehicle): SpecKey[] {
  const have = new Set(v.data.specs.map((s) => s.key));
  return d.specKeys.filter((k) => k.data.core && !have.has(k.id) && keyApplies(k, v));
}

export function proceduresForVehicle(d: Data, vehicleId: string): Procedure[] {
  const v = d.vehicle.get(vehicleId);
  return d.procedures.filter((p) => appliesToVehicle(p.data.applies_to, vehicleId, v));
}

export function diagramsForVehicle(d: Data, vehicleId: string): Diagram[] {
  const v = d.vehicle.get(vehicleId);
  return d.diagrams.filter((g) => appliesToVehicle(g.data.applies_to, vehicleId, v));
}

export function codesForProcedure(d: Data, procedureId: string): Code[] {
  return d.codes.filter((c) => c.data.related_procedures.includes(procedureId));
}

// ---------- URLs ----------

const BASE = import.meta.env.BASE_URL.replace(/\/?$/, "/");

/** Base-aware internal link: url("vehicles/") -> "/cardata/vehicles/" on GitHub Pages. */
export function url(path = ""): string {
  return BASE + path.replace(/^\//, "");
}

export const links = {
  vehicle: (v: Vehicle | string) => url(`vehicles/${typeof v === "string" ? v : v.id}/`),
  /** A generation's page: its manual, or the page of the generation it's another name for. */
  generation: (g: Generation) => url(`vehicles/${g.see ?? g.id}/`),
  procedure: (p: Procedure | string) => url(`procedures/${typeof p === "string" ? p : p.id}/`),
  code: (c: Code | string) => url(`codes/${(typeof c === "string" ? c : c.id).toUpperCase()}/`),
  diagram: (g: Diagram | string) => url(`diagrams/${typeof g === "string" ? g : g.id}/`),
  article: (a: Article | string) => url(`learn/${typeof a === "string" ? a : a.id}/`),
  system: (s: System | string) => url(`systems/${typeof s === "string" ? s : s.id}/`),
};

/** Path of an entry's source file relative to the repository root. */
export function repoPath(filePath: string | undefined): string | undefined {
  return filePath?.replace(/^(\.\.\/)+/, "").replace(/^\.\//, "");
}

export function editUrl(filePath: string | undefined): string | undefined {
  const p = repoPath(filePath);
  return p ? `https://github.com/${GITHUB_REPO}/edit/${GITHUB_BRANCH}/${p}` : undefined;
}

export function historyUrl(filePath: string | undefined): string | undefined {
  const p = repoPath(filePath);
  return p ? `https://github.com/${GITHUB_REPO}/commits/${GITHUB_BRANCH}/${p}` : undefined;
}

/** Link to a GitHub issue form with fields pre-filled (field ids match .github/ISSUE_TEMPLATE). */
export function issueUrl(template: string, fields: Record<string, string> = {}): string {
  const q = new URLSearchParams({ template: `${template}.yml`, ...fields });
  return `https://github.com/${GITHUB_REPO}/issues/new?${q}`;
}

const shortUrl = (u: string) => (u.length > 70 ? `${u.replace(/^https?:\/\/(www\.)?/, "").slice(0, 67)}…` : u.replace(/^https?:\/\/(www\.)?/, ""));

/**
 * "Report a dead link" for an outside link cited on `page`. The issue importer finds the link in
 * content/ by its address, checks it, and swaps in a working or archived link or removes it.
 */
export const deadLinkUrl = (link: string, page: string) => issueUrl("dead-link", { title: `[Dead link] ${shortUrl(link)}`, url: link, page });

/**
 * "Report this photo" for a procedure step. `reference` tells the importer which step's photo
 * it is, since the address of the built image changes with every build.
 */
export const reportPhotoUrl = (procedureId: string, procedureTitle: string, step: number, page: string) =>
  issueUrl("dead-link", {
    title: `[Photo] ${procedureTitle} — step ${step}`,
    url: `${page}#step-${step}`,
    page: `${page}#step-${step}`,
    reference: `procedures/${procedureId}#step-${step}`,
  });

export const STATUS_LABEL: Record<Status, { label: string; hint: string }> = {
  draft: { label: "Draft", hint: "Written but not yet reviewed by a second contributor." },
  unverified: { label: "Unverified", hint: "Not yet confirmed against a primary source (owner's manual or service information). It may cite a forum or video. Double-check before relying on it." },
  reviewed: { label: "Community reviewed", hint: "Checked by at least one other contributor." },
  verified: { label: "Verified", hint: "Backed by a cited source such as the owner's manual or factory service information." },
};

export const SOURCE_TYPE_LABEL: Record<Source["type"], string> = {
  "owners-manual": "owner's manual",
  "service-manual": "service manual",
  tsb: "service bulletin",
  recall: "recall",
  "oem-website": "manufacturer",
  "parts-catalog": "parts catalog",
  "parts-maker": "parts maker",
  forum: "forum",
  video: "video",
  article: "article",
  wiki: "wiki",
  "personal-experience": "hands-on",
  other: "",
};

/** Human name and link for a license id used in content (see REUSABLE_LICENSE). */
export function licenseInfo(id = "CC-BY-SA-4.0"): { name: string; url?: string } {
  const cc = /^CC-(BY(?:-SA)?)-(\d\.\d)$/.exec(id);
  if (cc) return { name: `CC ${cc[1]} ${cc[2]}`, url: `https://creativecommons.org/licenses/${cc[1].toLowerCase()}/${cc[2]}/` };
  if (id === "CC0-1.0") return { name: "CC0", url: "https://creativecommons.org/publicdomain/zero/1.0/" };
  if (id === "PD-US-GOV") return { name: "Public domain (US government work)" };
  return { name: id === "PD" ? "Public domain" : id };
}

export const DIFFICULTY_LABEL = ["", "Beginner", "Easy", "Intermediate", "Advanced", "Expert"];
