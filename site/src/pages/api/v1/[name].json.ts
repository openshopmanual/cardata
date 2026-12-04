/**
 * Static JSON API, generated at build time and served next to the site, e.g.
 *   https://openshopmanual.github.io/cardata/api/v1/procedures.json
 * The MCP server reads these files, and anyone else can too. Bump the version path
 * (v1 -> v2) for breaking changes to the shapes below.
 */
import type { APIRoute, GetStaticPaths } from "astro";
import { getImage } from "astro:assets";
import { CONTENT_LICENSE, SITE_NAME } from "../../../lib/config";
import { isLinkedPhoto } from "../../../lib/photos";
import {
  diagramsForVehicle,
  generationPages,
  getData,
  links,
  missingCoreSpecs,
  proceduresForVehicle,
  repoPath,
  url,
  vehicleLabel,
} from "../../../lib/data";

const NAMES = ["manifest", "systems", "spec-keys", "vehicles", "catalog", "procedures", "codes", "diagrams"] as const;
type Name = (typeof NAMES)[number];

export const getStaticPaths = (() => NAMES.map((name) => ({ params: { name } }))) satisfies GetStaticPaths;

export const GET: APIRoute = async ({ params, site }) => {
  const d = await getData();
  const abs = (path: string) => new URL(path, site).href;
  const name = params.name as Name;

  const build: Record<Name, () => Promise<unknown>> = {
    manifest: async () => ({
      name: SITE_NAME,
      api_version: 1,
      generated_at: new Date().toISOString(),
      site: abs(url()),
      license: CONTENT_LICENSE,
      counts: {
        vehicles: d.vehicles.length,
        generations: generationPages(d).length,
        procedures: d.procedures.length,
        codes: d.codes.length,
        diagrams: d.diagrams.length,
        systems: d.systems.length,
      },
      endpoints: Object.fromEntries(NAMES.filter((n) => n !== "manifest").map((n) => [n, abs(url(`api/v1/${n}.json`))])),
    }),

    systems: async () =>
      d.systems.map((s) => ({ id: s.id, number: s.data.number, title: s.data.title, summary: s.data.summary, url: abs(links.system(s)) })),

    "spec-keys": async () => d.specKeys.map((k) => k.data),

    vehicles: async () =>
      d.vehicles.map((v) => ({
        id: v.id,
        label: vehicleLabel(v),
        ...v.data,
        specs: v.data.specs.map((s) => {
          const key = d.specKey.get(s.key)!;
          return { ...s, label: key.data.label, group: key.data.group };
        }),
        missing_core_specs: missingCoreSpecs(d, v).map((k) => k.id),
        procedures: proceduresForVehicle(d, v.id).map((p) => p.id),
        diagrams: diagramsForVehicle(d, v.id).map((g) => g.id),
        source_file: repoPath(v.filePath),
        url: abs(links.vehicle(v)),
      })),

    /** Every generation sold in the US since 1996, with or without a manual (content/catalog/). */
    catalog: async () =>
      d.generations.map((g) => ({
        id: g.id,
        make: g.make,
        model: g.model,
        generation: g.generation,
        name: g.name,
        years: g.years,
        nhtsa: g.nhtsa,
        see: g.see,
        has_manual: !!d.generation.get(g.see ?? g.id)?.vehicle,
        url: abs(links.generation(g)),
      })),

    procedures: async () =>
      Promise.all(
        d.procedures.map(async (p) => ({
          id: p.id,
          ...p.data,
          system_title: d.system.get(p.data.system)!.data.title,
          last_reviewed: p.data.last_reviewed?.toISOString().slice(0, 10),
          steps: await Promise.all(
            p.data.steps.map(async (s, i) => ({
              n: i + 1,
              title: s.title,
              text: s.text,
              callout: s.callout,
              torque: s.torque,
              image_url: !s.image ? undefined : isLinkedPhoto(s.image) ? s.image : abs((await getImage({ src: s.image, width: 1024, format: "webp" })).src),
              image_alt: s.image_alt,
              image_credit: s.image_credit,
              image_license: s.image ? (s.image_license ?? "CC-BY-SA-4.0") : undefined,
              image_source: s.image_source,
              photo_query: s.photo_query,
            })),
          ),
          notes_markdown: p.body?.trim() || undefined,
          source_file: repoPath(p.filePath),
          url: abs(links.procedure(p)),
        })),
      ),

    codes: async () =>
      d.codes.map((c) => ({ id: c.id, ...c.data, source_file: repoPath(c.filePath), url: abs(links.code(c)) })),

    diagrams: async () =>
      d.diagrams.map((g) => ({
        id: g.id,
        ...g.data,
        image: undefined,
        image_url: abs(g.data.image.src),
        source_file: repoPath(g.filePath),
        url: abs(links.diagram(g)),
      })),
  };

  return new Response(JSON.stringify(await build[name](), null, 0), {
    headers: { "Content-Type": "application/json; charset=utf-8" },
  });
};
