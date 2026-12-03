/**
 * What the importer needs to know about content/: vehicles with their engines, transmissions
 * and years, spec keys, chapters, procedures and codes. Also resolves what contributors type
 * ("2019 Honda Civic", "oil capacity") to ids, with suggestions when it can't.
 */
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import { parse } from "yaml";
import { splitFrontMatter } from "../lib/yaml-edit.ts";

export type Years = { from: number; to?: number };
export type Engine = { id: string; name: string; code?: string; displacement_l?: number; aspiration?: string; fuel?: string; years?: Years };
export type Transmission = { id: string; name: string; type: string };
export type Vehicle = { id: string; file: string; make: string; model: string; generation: string; generation_name?: string; years: Years; engines: Engine[]; transmissions: Transmission[] };
export type SpecKey = { id: string; label: string; group: string };
export type Chapter = { id: string; title: string };
export type ProcedureStep = { title?: string; text: string; image?: string; photo_query?: string };
export type Procedure = { id: string; file: string; title: string; system: string; steps: ProcedureStep[] };

export type Resolved<T> = { ok: true; value: T } | { ok: false; problem: string };

/** Lowercase, letters and digits only: "F-150" and "f150" compare equal. */
export const squash = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, "");
export const vehicleLabel = (v: Vehicle) => `${v.years.from}–${v.years.to ?? "present"} ${v.make} ${v.model}${v.generation_name ? ` (${v.generation_name})` : ""}`;

function* walk(dir: string): Generator<string> {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) yield* walk(p);
    else yield p;
  }
}

export class Content {
  readonly vehicles = new Map<string, Vehicle>();
  readonly specKeys = new Map<string, SpecKey>();
  readonly chapters = new Map<string, Chapter>();
  readonly procedures = new Map<string, Procedure>();
  readonly codes = new Set<string>();

  /** `root` is the repository root (the folder that holds content/). */
  constructor(readonly root: string) {
    const c = join(root, "content");
    for (const k of parse(readFileSync(join(c, "spec-keys.yaml"), "utf8")) as SpecKey[]) this.specKeys.set(k.id, k);
    for (const s of parse(readFileSync(join(c, "systems.yaml"), "utf8")) as Chapter[]) this.chapters.set(s.id, s);
    for (const f of walk(join(c, "vehicles"))) {
      if (!f.endsWith(".yaml")) continue;
      const id = relative(join(c, "vehicles"), f).replace(/\.yaml$/, "").split("\\").join("/");
      const d = parse(readFileSync(f, "utf8")) as Omit<Vehicle, "id" | "file">;
      this.vehicles.set(id, { ...d, id, file: relative(root, f), engines: d.engines ?? [], transmissions: d.transmissions ?? [] });
    }
    for (const id of readdirSync(join(c, "procedures"))) {
      const f = join(c, "procedures", id, "index.md");
      if (!existsSync(f)) continue;
      const d = parse(splitFrontMatter(readFileSync(f, "utf8")).yaml) as Omit<Procedure, "id" | "file">;
      this.procedures.set(id, { ...d, id, file: relative(root, f) });
    }
    for (const f of readdirSync(join(c, "dtc"))) if (f.endsWith(".yaml")) this.codes.add(f.replace(/\.yaml$/, "").toUpperCase());
  }

  /** "honda/civic/10th-gen", a link to its page, or "2019 Honda Civic". */
  vehicle(text: string): Resolved<Vehicle> {
    const t = text.trim();
    const fromUrl = /\/vehicles\/([a-z0-9-]+\/[a-z0-9-]+\/[a-z0-9-]+)/i.exec(t)?.[1];
    const id = (fromUrl ?? t).toLowerCase().replace(/^\/+|\/+$/g, "");
    if (this.vehicles.has(id)) return { ok: true, value: this.vehicles.get(id)! };

    const year = Number(/\b(19[5-9]\d|20[0-4]\d)\b/.exec(t)?.[1]) || undefined;
    const s = squash(t);
    let hits = [...this.vehicles.values()].filter((v) => s.includes(squash(v.make)) && s.includes(squash(v.model)));
    if (year) hits = hits.filter((v) => year >= v.years.from && year <= (v.years.to ?? 9999));
    if (hits.length === 1) return { ok: true, value: hits[0] };
    const known = [...this.vehicles.values()].map((v) => `\`${v.id}\` (${vehicleLabel(v)})`).join(", ");
    if (hits.length > 1) return { ok: false, problem: `**Vehicle** "${t}" matches more than one generation: ${hits.map((v) => `\`${v.id}\``).join(", ")}. Add the year, or use the vehicle id.` };
    return {
      ok: false,
      problem: `**Vehicle** "${t}" isn't in the manual yet. Use one of ${known}, or [request the vehicle]({repo}/issues/new?template=new-vehicle.yml) first.`,
    };
  }

  /** "oil.capacity" or "Engine oil capacity". */
  specKey(text: string): Resolved<SpecKey> {
    const t = text.trim();
    const k = this.specKeys.get(t.toLowerCase()) ?? [...this.specKeys.values()].find((x) => squash(x.label) === squash(t) || squash(x.id) === squash(t));
    if (k) return { ok: true, value: k };
    const words = t.toLowerCase().split(/[^a-z0-9]+/).filter((w) => w.length > 2);
    const near = [...this.specKeys.values()].filter((x) => words.some((w) => `${x.id} ${x.label}`.toLowerCase().includes(w)));
    const list = (near.length ? near : [...this.specKeys.values()]).map((x) => `\`${x.id}\` (${x.label})`).join(", ");
    return { ok: false, problem: `**Spec** "${t}" isn't a spec the manual tracks. Use one of: ${list}. To track a new kind of spec, say so in a [new issue]({repo}/issues/new).` };
  }

  chapter(text: string): Resolved<Chapter> {
    const t = squash(text);
    const c = [...this.chapters.values()].find((x) => squash(x.id) === t || squash(x.title) === t);
    if (c) return { ok: true, value: c };
    return { ok: false, problem: `**Chapter** "${text.trim()}" isn't one of: ${[...this.chapters.keys()].map((k) => `\`${k}\``).join(", ")}.` };
  }

  /** "front-brake-pad-replacement", a link to its page, or its title. */
  procedure(text: string): Resolved<Procedure> {
    const t = text.trim();
    const id = (/\/procedures\/([a-z0-9-]+)/i.exec(t)?.[1] ?? t).toLowerCase().replace(/^\/+|\/+$/g, "");
    const p = this.procedures.get(id) ?? [...this.procedures.values()].find((x) => squash(x.title) === squash(t));
    if (p) return { ok: true, value: p };
    return { ok: false, problem: `**Procedure** "${t}" isn't in the manual. Use the id from the page address: ${[...this.procedures.keys()].map((k) => `\`${k}\``).join(", ")}.` };
  }
}

/**
 * Pending file changes over the repository: reads see earlier writes, nothing touches the
 * disk until the importer applies them. `null` deletes a file.
 */
export class Changes {
  private readonly pending = new Map<string, string | Buffer | null>();
  constructor(readonly root: string) {}

  exists(rel: string): boolean {
    if (this.pending.has(rel)) return this.pending.get(rel) !== null;
    return existsSync(join(this.root, rel));
  }
  read(rel: string): string {
    if (this.pending.has(rel)) {
      const v = this.pending.get(rel);
      if (v === null || v === undefined) throw new Error(`${rel} was deleted.`);
      return typeof v === "string" ? v : v.toString("utf8");
    }
    return readFileSync(join(this.root, rel), "utf8");
  }
  write(rel: string, data: string | Buffer) {
    this.pending.set(rel, data);
  }
  remove(rel: string) {
    this.pending.set(rel, null);
  }
  /** Apply a text edit to a file. */
  edit(rel: string, fn: (src: string) => string) {
    this.write(rel, fn(this.read(rel)));
  }
  get files(): [string, string | Buffer | null][] {
    return [...this.pending.entries()].sort(([a], [b]) => a.localeCompare(b));
  }
  get size() {
    return this.pending.size;
  }
}
