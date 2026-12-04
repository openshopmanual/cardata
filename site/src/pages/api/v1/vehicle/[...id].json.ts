/**
 * One file per generation page, e.g. /api/v1/vehicle/honda/civic/10th-gen.json: what a procedure
 * page needs to add "your vehicle" to its general steps (ForMyVehicle.astro). That covers its spec
 * values, the vehicle notes procedures give for it, and links to write-ups of jobs on it.
 * A generation without a manual has no specs yet.
 */
import type { APIRoute, GetStaticPaths } from "astro";
import { generationLabel, generationPages, getData, links, specValues, vehicleHas, vehicleLabel, type Generation } from "../../../../lib/data";

export const getStaticPaths = (async () => {
  const d = await getData();
  return generationPages(d).map((g) => ({ params: { id: g.id }, props: { g } }));
}) satisfies GetStaticPaths;

export const GET: APIRoute = async ({ props, site }) => {
  const d = await getData();
  const g = (props as { g: Generation }).g;
  const v = g.vehicle;
  const specs: Record<string, { value: string; qualifier?: string; status: string }[]> = {};
  if (v) {
    for (const key of new Set(v.data.specs.map((s) => s.key))) {
      specs[key] = specValues(v, key).map((x) => ({ value: x.value, qualifier: x.qualifier, status: x.item.status }));
    }
  }
  const notes: Record<string, string> = {};
  for (const p of d.procedures) {
    const a = p.data.applies_to.vehicles.find((x) => x.vehicle === g.id);
    if (a?.notes) notes[p.id] = a.notes;
  }
  const body = {
    id: g.id,
    label: v ? vehicleLabel(v) : generationLabel(g),
    make: g.make,
    model: g.model,
    generation: g.name,
    years: g.years,
    url: new URL(links.generation(g), site).href,
    manual: !!v,
    // What generic procedures need (see `requires`). Unknown without a manual, so everything applies.
    has: v
      ? { combustion: vehicleHas(v, "combustion"), conventional: vehicleHas(v, "conventional"), automatic: vehicleHas(v, "automatic"), manual: vehicleHas(v, "manual") }
      : null,
    specs,
    notes,
    references: (v?.data.references ?? [])
      .filter((r) => r.procedure && r.url)
      .map((r) => ({ procedure: r.procedure, title: r.title, url: r.url, publisher: r.publisher, type: r.type, notes: r.notes })),
  };
  return new Response(JSON.stringify(body), { headers: { "Content-Type": "application/json" } });
};
