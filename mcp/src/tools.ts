import type { McpServer } from "@modelcontextprotocol/server";
import * as z from "zod/v4";
import { appliesTo, findInCatalog, findVehicles, getManual, keyApplies, specsFor, yearsLabel, type DocType, type Manual, type Vehicle } from "./data.js";
import {
  describeCodeStructure,
  fitToLimit,
  renderCode,
  renderDiagram,
  renderProcedure,
  renderVehicle,
  specLine,
  vehicleSummary,
} from "./format.js";
import { decodeVin, getComplaints, getRecalls } from "./nhtsa.js";

const responseFormat = z
  .enum(["markdown", "json"])
  .default("markdown")
  .describe("'markdown' for readable text (default), 'json' for structured data");

const READ_ONLY = { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false } as const;
const READ_ONLY_REMOTE = { ...READ_ONLY, openWorldHint: true } as const;

type Result = { content: { type: "text"; text: string }[]; structuredContent?: Record<string, unknown> };

function reply(format: "markdown" | "json", markdown: string, data: Record<string, unknown>): Result {
  if (format === "json") return { content: [{ type: "text", text: JSON.stringify(data, null, 2) }], structuredContent: data };
  return { content: [{ type: "text", text: markdown }] };
}

function requireVehicle(m: Manual, id: string): Vehicle {
  const v = m.vehicle.get(id);
  if (v) return v;
  const guess = findVehicles(m, id.replace(/[/_-]+/g, " "));
  throw new Error(
    `Unknown vehicle_id "${id}". ${guess.length ? `Did you mean: ${guess.map((g) => g.id).join(", ")}? ` : ""}` +
      `Use cardata_find_vehicle to look up ids (known: ${m.vehicles.map((x) => x.id).join(", ")}).`,
  );
}

function checkEngine(v: Vehicle, engine?: string) {
  if (engine && !v.engines.some((e) => e.id === engine)) {
    throw new Error(`Vehicle ${v.id} has no engine "${engine}". Engines: ${v.engines.map((e) => `${e.id} (${e.name})`).join(", ")}.`);
  }
}

const vehicleId = z.string().min(3).describe("Vehicle id from cardata_find_vehicle, e.g. 'honda/civic/10th-gen'");

export function registerTools(server: McpServer) {
  // ---------------------------------------------------------------- search
  server.registerTool(
    "cardata_search",
    {
      title: "Search the repair manual",
      description: `Full-text search across the CarData repair manual: step-by-step procedures, OBD-II trouble codes, vehicles (with their specs and known issues) and diagrams.

Use this first for open questions ("how do I replace brake pads", "squealing when braking", "oil capacity", "check engine light P0171"). Returns ranked hits with ids; then call cardata_get_procedure, cardata_lookup_code, cardata_get_vehicle or cardata_get_diagram for the full entry.
Pass vehicle_id to keep only results that apply to that vehicle (general procedures always apply).`,
      inputSchema: z.strictObject({
        query: z.string().min(2).max(200).describe("Search words, e.g. 'brake pads', 'P0420', 'oil drain plug torque'"),
        type: z.enum(["any", "procedure", "code", "vehicle", "diagram"]).default("any").describe("Restrict to one kind of entry"),
        vehicle_id: vehicleId.optional(),
        system: z.string().optional().describe("Chapter id, e.g. 'brakes', 'maintenance', 'engine-management'"),
        limit: z.number().int().min(1).max(50).default(10).describe("Maximum results"),
        offset: z.number().int().min(0).default(0).describe("Results to skip, for pagination"),
        response_format: responseFormat,
      }),
      annotations: READ_ONLY,
    },
    async ({ query, type, vehicle_id, system, limit, offset, response_format }, ctx) => {
      const m = await getManual(ctx.mcpReq.signal);
      const v = vehicle_id ? requireVehicle(m, vehicle_id) : undefined;
      if (system && !m.system.has(system)) {
        throw new Error(`Unknown system "${system}". Chapters: ${m.systems.map((s) => s.id).join(", ")}.`);
      }
      // Prefer entries matching every word; fall back to any word.
      const strict = m.index.search(query, { combineWith: "AND" });
      const hits = (strict.length ? strict : m.index.search(query))
        .filter((h) => type === "any" || h.type === type)
        .filter((h) => !system || h.system === system)
        .filter((h) => {
          if (!v) return true;
          const t = h.type as DocType;
          if (t === "procedure") return appliesTo(m.procedure.get(h.ref)!.applies_to, v);
          if (t === "diagram") return appliesTo(m.diagram.get(h.ref)!.applies_to, v);
          if (t === "vehicle") return h.ref === v.id;
          return true;
        });
      const summarize = (t: DocType, ref: string) =>
        t === "procedure"
          ? { summary: m.procedure.get(ref)!.summary, url: m.procedure.get(ref)!.url }
          : t === "code"
            ? { summary: m.code.get(ref)!.summary, url: m.code.get(ref)!.url }
            : t === "vehicle"
              ? { summary: `${m.vehicle.get(ref)!.specs.length} specs, ${m.vehicle.get(ref)!.procedures.length} procedures`, url: m.vehicle.get(ref)!.url }
              : { summary: m.diagram.get(ref)!.description, url: m.diagram.get(ref)!.url };
      const all = hits.map((h) => ({ type: h.type as DocType, id: h.ref as string, title: h.title as string, score: Math.round(h.score * 10) / 10, ...summarize(h.type, h.ref) }));
      const page = all.slice(offset, offset + limit);
      const render = (items: typeof page) => {
        const next = offset + items.length;
        const data = { total: all.length, count: items.length, offset, results: items, has_more: all.length > next, ...(all.length > next ? { next_offset: next } : {}) };
        if (response_format === "json") return { data, text: JSON.stringify(data, null, 2) };
        if (!items.length) {
          return {
            data,
            text: `No results for "${query}"${v ? ` that apply to ${v.label}` : ""}. Try fewer or different words, or browse with cardata_list_procedures.`,
          };
        }
        const lines = [`# Results for "${query}"${v ? ` (${v.label})` : ""}`, `Showing ${offset + 1}–${next} of ${all.length}.`, ""];
        items.forEach((r, i) => lines.push(`${offset + i + 1}. [${r.type}] **${r.title}** — id \`${r.id}\`\n   ${r.summary.slice(0, 220)}`));
        if (all.length > next) lines.push("", `More results: call again with offset=${next}.`);
        return { data, text: lines.join("\n") };
      };
      let items = page;
      let out = render(items);
      while (items.length > 1 && out.text.length > 25_000) {
        items = items.slice(0, Math.ceil(items.length / 2));
        out = render(items);
      }
      return response_format === "json"
        ? { content: [{ type: "text", text: out.text }], structuredContent: out.data }
        : { content: [{ type: "text", text: out.text }] };
    },
  );

  // ---------------------------------------------------------------- vehicles
  server.registerTool(
    "cardata_find_vehicle",
    {
      title: "Find a vehicle",
      description: `Find vehicles in the manual by year, make and model, and get their vehicle_id for the other tools.

Examples: query="2018 civic", query="f150 ecoboost", or year=2019 make="Toyota" model="Camry". Call with no arguments to list every vehicle.
If the user has a VIN, use cardata_decode_vin instead, which also matches the manual.`,
      inputSchema: z.strictObject({
        query: z.string().max(100).optional().describe("Free text: year, make, model, generation or engine, e.g. '2018 honda civic 1.5'"),
        year: z.number().int().min(1950).max(2100).optional().describe("Model year"),
        make: z.string().max(50).optional(),
        model: z.string().max(50).optional(),
        response_format: responseFormat,
      }),
      annotations: READ_ONLY,
    },
    async ({ query, year, make, model, response_format }, ctx) => {
      const m = await getManual(ctx.mcpReq.signal);
      const text = [query, make, model].filter(Boolean).join(" ");
      const found = findVehicles(m, text, year);
      const data = {
        count: found.length,
        vehicles: found.map((v) => ({
          id: v.id,
          label: v.label,
          years: v.years,
          engines: v.engines.map((e) => ({ id: e.id, name: e.name, code: e.code })),
          procedures: v.procedures.length,
          specs: v.specs.length,
          url: v.url,
        })),
      };
      if (!found.length) {
        const makes = [...new Set(m.vehicles.map((v) => v.make))].join(", ");
        // Not written yet, but known: say which generation it is and how NHTSA spells it.
        const known = text ? findInCatalog(m, text, year).slice(0, 10) : [];
        const catalogLines = known.map(
          (g) =>
            `- ${g.make} ${g.model} ${yearsLabel(g.years)}, ${g.name}: no manual yet. ` +
            `${g.nhtsa ? `For recalls/complaints use make="${g.nhtsa.make}" model="${g.nhtsa.model}". ` : ""}Page: ${g.url}`,
        );
        return reply(
          response_format,
          `No vehicle in the manual matches "${[year, text].filter(Boolean).join(" ")}". The manual currently covers: ${m.vehicles.map((v) => v.label).join("; ")} (makes: ${makes}).\n` +
            (catalogLines.length ? `\nKnown vehicles without a manual yet:\n${catalogLines.join("\n")}\n\n` : "") +
            `General procedures and trouble codes still apply to any vehicle — use cardata_search without vehicle_id. For recalls and complaints on any vehicle use cardata_get_recalls / cardata_get_complaints with make, model and year.`,
          { ...data, without_manual: known },
        );
      }
      return reply(response_format, [`# ${found.length} vehicle(s)`, "", ...found.map((v) => `- ${vehicleSummary(v)}`)].join("\n"), data);
    },
  );

  server.registerTool(
    "cardata_get_vehicle",
    {
      title: "Get a vehicle's manual",
      description: `Everything the manual has for one vehicle: engines, transmissions, specifications (fluids, capacities, torque values, wheel and tire data), procedures by chapter, known issues, diagrams, and references (owner-forum write-ups and videos with photos, linked).
Each spec carries a trust status: unverified values should be double-checked against the owner's manual. Specs that are not documented are listed as gaps.
For just a few spec values, cardata_get_specs is more focused.`,
      inputSchema: z.strictObject({
        vehicle_id: vehicleId,
        sections: z
          .array(z.enum(["specs", "procedures", "known_issues", "diagrams", "references"]))
          .default(["specs", "procedures", "known_issues", "diagrams", "references"])
          .describe("Which sections to include"),
        response_format: responseFormat,
      }),
      annotations: READ_ONLY,
    },
    async ({ vehicle_id, sections, response_format }, ctx) => {
      const m = await getManual(ctx.mcpReq.signal);
      const v = requireVehicle(m, vehicle_id);
      return reply(response_format, renderVehicle(m, v, new Set(sections)), { vehicle: v });
    },
  );

  server.registerTool(
    "cardata_get_specs",
    {
      title: "Get specifications",
      description: `Look up specification values for a vehicle: oil grade and capacity, coolant, transmission and brake fluid, fuel, torque values (lug nuts, drain plug, caliper bolts…), bolt pattern and more.

keys accepts exact spec keys (e.g. 'oil.capacity', 'torque.lug-nut') or prefixes ('oil', 'torque'). Omit keys for all specs. Pass engine (an engine id from cardata_find_vehicle) to drop values for other engines.
Each value has a status; report unverified values with a reminder to confirm them in the owner's manual.`,
      inputSchema: z.strictObject({
        vehicle_id: vehicleId,
        keys: z.array(z.string().min(2)).max(30).optional().describe("Spec keys or prefixes, e.g. ['oil', 'torque.lug-nut']"),
        engine: z.string().optional().describe("Engine id, e.g. '1.5l-turbo'"),
        response_format: responseFormat,
      }),
      annotations: READ_ONLY,
    },
    async ({ vehicle_id, keys, engine, response_format }, ctx) => {
      const m = await getManual(ctx.mcpReq.signal);
      const v = requireVehicle(m, vehicle_id);
      checkEngine(v, engine);
      const wanted = keys ? m.specKeys.filter((k) => keys.some((q) => k.id === q || k.id.startsWith(`${q}.`) || k.id.startsWith(q))) : m.specKeys;
      if (keys && !wanted.length) {
        throw new Error(`No spec keys match ${JSON.stringify(keys)}. Available keys: ${m.specKeys.map((k) => k.id).join(", ")}.`);
      }
      const ids = wanted.map((k) => k.id);
      const specs = specsFor(v, { keys: ids, engine });
      const missing = ids.filter((id) => {
        const k = m.specKey.get(id)!;
        return !specs.some((s) => s.key === id) && keyApplies(k, v) && (keys || k.core);
      });
      const lines = [`# Specifications — ${v.label}${engine ? ` (${v.engines.find((e) => e.id === engine)!.name})` : ""}`, "", ...specs.map((s) => specLine(v, s))];
      if (missing.length) lines.push("", `Not documented: ${missing.map((k) => m.specKey.get(k)!.label).join(", ")}. Recommend the owner's manual or service information.`);
      if (specs.some((s) => s.status === "unverified")) lines.push("", "_Values marked [unverified] have no cited source yet; confirm before relying on them._");
      return reply(response_format, lines.join("\n"), { vehicle_id: v.id, engine, specs, missing });
    },
  );

  // ---------------------------------------------------------------- procedures
  server.registerTool(
    "cardata_list_procedures",
    {
      title: "List procedures",
      description: `Browse procedures by chapter (system), optionally only those that apply to one vehicle. Chapters follow a shop manual: maintenance, engine, cooling-hvac, fuel-exhaust, engine-electrical, engine-management, transmission, driveline, brakes, suspension-steering, body, chassis-electrical.
Use cardata_search instead when you have keywords.`,
      inputSchema: z.strictObject({
        vehicle_id: vehicleId.optional(),
        system: z.string().optional().describe("Chapter id, e.g. 'brakes'"),
        response_format: responseFormat,
      }),
      annotations: READ_ONLY,
    },
    async ({ vehicle_id, system, response_format }, ctx) => {
      const m = await getManual(ctx.mcpReq.signal);
      const v = vehicle_id ? requireVehicle(m, vehicle_id) : undefined;
      if (system && !m.system.has(system)) throw new Error(`Unknown system "${system}". Chapters: ${m.systems.map((s) => s.id).join(", ")}.`);
      const list = m.procedures.filter((p) => (!system || p.system === system) && (!v || appliesTo(p.applies_to, v)));
      const lines = [`# Procedures${v ? ` for ${v.label}` : ""}${system ? ` — ${m.system.get(system)!.title}` : ""}`, ""];
      for (const s of m.systems) {
        const inSys = list.filter((p) => p.system === s.id);
        if (system && s.id !== system) continue;
        lines.push(`## ${s.number}. ${s.title}`);
        lines.push(...(inSys.length ? inSys.map((p) => `- ${p.title} (\`${p.id}\`) — difficulty ${p.difficulty}/5${p.time_minutes ? `, ~${p.time_minutes} min` : ""}${p.applies_to.generic ? ", general" : ""}`) : ["- (none yet)"]));
      }
      const data = {
        count: list.length,
        procedures: list.map((p) => ({ id: p.id, title: p.title, system: p.system, difficulty: p.difficulty, time_minutes: p.time_minutes, generic: p.applies_to.generic, url: p.url })),
      };
      return reply(response_format, lines.join("\n"), data);
    },
  );

  server.registerTool(
    "cardata_get_procedure",
    {
      title: "Get a procedure",
      description: `Full step-by-step procedure: safety warnings, tools, parts, every step with cautions and photo URLs, the specification values the job needs, and cited sources plus vehicle-specific write-ups/videos elsewhere (share those links when the manual has no photo for a step).
Pass vehicle_id (and optionally engine) to fill in the torque values and capacities for that vehicle; without it the specs are listed as keys only.`,
      inputSchema: z.strictObject({
        procedure_id: z.string().min(2).describe("Procedure id from cardata_search or cardata_list_procedures, e.g. 'front-brake-pad-replacement'"),
        vehicle_id: vehicleId.optional(),
        engine: z.string().optional().describe("Engine id for engine-specific values, e.g. '5.0l-v8'"),
        response_format: responseFormat,
      }),
      annotations: READ_ONLY,
    },
    async ({ procedure_id, vehicle_id, engine, response_format }, ctx) => {
      const m = await getManual(ctx.mcpReq.signal);
      const p = m.procedure.get(procedure_id);
      if (!p) {
        const hits = m.index.search(procedure_id.replace(/-/g, " ")).filter((h) => h.type === "procedure").slice(0, 3);
        throw new Error(`Unknown procedure_id "${procedure_id}". ${hits.length ? `Closest: ${hits.map((h) => h.ref).join(", ")}. ` : ""}Use cardata_search to find ids.`);
      }
      const v = vehicle_id ? requireVehicle(m, vehicle_id) : undefined;
      if (v) checkEngine(v, engine);
      const note = v && !appliesTo(p.applies_to, v) ? `\n\n> Note: this procedure is not listed for ${v.label}; steps may differ.` : "";
      const keys = [...new Set([...p.specs, ...p.steps.flatMap((s) => (s.torque ? [s.torque] : []))])];
      return reply(response_format, renderProcedure(m, p, v, engine) + note, {
        procedure: p,
        ...(v ? { vehicle_id: v.id, resolved_specs: specsFor(v, { keys, engine }) } : {}),
      });
    },
  );

  // ---------------------------------------------------------------- codes & diagrams
  server.registerTool(
    "cardata_lookup_code",
    {
      title: "Look up a trouble code",
      description: `Explain an OBD-II diagnostic trouble code (e.g. P0420, P0171, U0100): meaning, severity, symptoms, common causes in order of likelihood, diagnostic steps, related codes and procedures.
Pass vehicle_id to include notes and known issues specific to that vehicle. Codes the manual has no entry for still get a structural decode (system, generic vs manufacturer-specific, subsystem).`,
      inputSchema: z.strictObject({
        code: z.string().min(5).max(5).describe("Five-character code, e.g. 'P0420'"),
        vehicle_id: vehicleId.optional(),
        response_format: responseFormat,
      }),
      annotations: READ_ONLY,
    },
    async ({ code, vehicle_id, response_format }, ctx) => {
      const m = await getManual(ctx.mcpReq.signal);
      const id = code.trim().toUpperCase();
      if (!/^[PBCU][0-3][0-9A-F]{3}$/.test(id)) {
        throw new Error(`"${code}" is not a valid OBD-II code. Codes are a letter (P, B, C or U), a digit 0–3, then three hex digits, e.g. P0420.`);
      }
      const v = vehicle_id ? requireVehicle(m, vehicle_id) : undefined;
      const c = m.code.get(id);
      if (!c) {
        const text = `${describeCodeStructure(id)}\n\nThe manual has no entry for ${id} yet. Suggest the user search the code for their exact make, and consider contributing it.`;
        return reply(response_format, text, { code: id, documented: false, structure: describeCodeStructure(id) });
      }
      return reply(response_format, renderCode(m, c, v), { code: c, documented: true });
    },
  );

  server.registerTool(
    "cardata_get_diagram",
    {
      title: "Get a diagram",
      description: "Get a diagram (connector pinout, cutaway, torque sequence, wiring…): its image URL (SVG), description and the key to its numbered callouts. Find ids with cardata_search type='diagram'.",
      inputSchema: z.strictObject({
        diagram_id: z.string().min(2).describe("Diagram id, e.g. 'obd2-connector-pinout'"),
        response_format: responseFormat,
      }),
      annotations: READ_ONLY,
    },
    async ({ diagram_id, response_format }, ctx) => {
      const m = await getManual(ctx.mcpReq.signal);
      const g = m.diagram.get(diagram_id);
      if (!g) throw new Error(`Unknown diagram_id "${diagram_id}". Diagrams: ${m.diagrams.map((d) => d.id).join(", ")}.`);
      return reply(response_format, renderDiagram(g), { diagram: g });
    },
  );

  // ---------------------------------------------------------------- NHTSA (live)
  server.registerTool(
    "cardata_decode_vin",
    {
      title: "Decode a VIN",
      description: `Decode a 17-character VIN with NHTSA's vPIC service (year, make, model, trim, engine, transmission, drive, plant) and match it to a vehicle in the manual, including the likely engine.
Works for any vehicle sold in the US; if the manual has no entry, general procedures, trouble codes, recalls and complaints still apply.`,
      inputSchema: z.strictObject({
        vin: z.string().min(17).max(17).describe("17-character VIN, e.g. '1HGCM82633A004352'"),
        response_format: responseFormat,
      }),
      annotations: READ_ONLY_REMOTE,
    },
    async ({ vin, response_format }, ctx) => {
      const [m, d] = await Promise.all([getManual(ctx.mcpReq.signal), decodeVin(vin, ctx.mcpReq.signal)]);
      const match = d.year ? findVehicles(m, `${d.make ?? ""} ${d.model ?? ""}`, d.year)[0] : undefined;
      const engine =
        match && d.engine?.displacement_l
          ? match.engines.find((e) => e.displacement_l === d.engine!.displacement_l && (!d.engine!.model || !e.code || d.engine!.model.includes(e.code))) ??
            match.engines.find((e) => e.displacement_l === d.engine!.displacement_l)
          : undefined;
      const eng = d.engine ?? {};
      const lines = [
        `# VIN ${d.vin}`,
        `${[d.year, d.make, d.model, d.trim].filter(Boolean).join(" ")}`,
        `- Body: ${d.body ?? "—"}`,
        `- Engine: ${[eng.displacement_l && `${eng.displacement_l}L`, eng.cylinders && `${eng.cylinders}-cyl`, eng.model, eng.fuel, eng.turbo ? "turbo" : undefined].filter(Boolean).join(" ") || "—"}`,
        `- Transmission: ${d.transmission ?? "—"} · Drive: ${d.drive ?? "—"}`,
        `- Built: ${d.plant ?? "—"}`,
      ];
      if (d.decoder_note) lines.push(`- Decoder note: ${d.decoder_note}`);
      lines.push("");
      lines.push(
        match
          ? `In the manual: **${match.label}** (vehicle_id \`${match.id}\`)${engine ? `, engine \`${engine.id}\` (${engine.name})` : ""}.`
          : "Not in the manual yet. General procedures and trouble codes still apply; recalls and complaints are available via cardata_get_recalls / cardata_get_complaints.",
      );
      return reply(response_format, lines.join("\n"), { decoded: d, vehicle_id: match?.id ?? null, engine_id: engine?.id ?? null });
    },
  );

  const nhtsaInput = {
    vehicle_id: vehicleId.optional().describe("Vehicle id from the manual. Alternatively give make and model."),
    make: z.string().max(50).optional().describe("Make, e.g. 'Toyota' (when the vehicle is not in the manual)"),
    model: z.string().max(50).optional().describe("Model, e.g. 'Camry'"),
    year: z.number().int().min(1950).max(2100).describe("Model year"),
  };
  const nhtsaTarget = (m: Manual, a: { vehicle_id?: string; make?: string; model?: string; year: number }) => {
    if (a.vehicle_id) {
      const v = requireVehicle(m, a.vehicle_id);
      const warn = a.year < v.years.from || a.year > (v.years.to ?? 9999) ? ` (note: ${a.year} is outside ${v.label}, ${yearsLabel(v.years)})` : "";
      return { make: v.nhtsa?.make ?? v.make, model: v.nhtsa?.model ?? v.model, year: a.year, warn };
    }
    if (!a.make || !a.model) throw new Error("Give either vehicle_id, or both make and model (plus year).");
    return { make: a.make, model: a.model, year: a.year, warn: "" };
  };

  server.registerTool(
    "cardata_get_recalls",
    {
      title: "Get safety recalls",
      description: `Live NHTSA safety recalls for a model year: campaign number, component, summary, consequence and remedy. Works for any US vehicle — pass vehicle_id from the manual, or make + model.
Recalls are repaired free by dealers; remind the user to confirm their exact VIN at nhtsa.gov/recalls.`,
      inputSchema: z.strictObject({ ...nhtsaInput, response_format: responseFormat }),
      annotations: READ_ONLY_REMOTE,
    },
    async (args, ctx) => {
      const m = await getManual(ctx.mcpReq.signal);
      const t = nhtsaTarget(m, args);
      const recalls = await getRecalls(t.make, t.model, t.year, ctx.mcpReq.signal);
      const { items, text } = fitToLimit(recalls, (list) =>
        [
          `# ${list.length === recalls.length ? recalls.length : `${list.length} of ${recalls.length}`} recall(s) — ${t.year} ${t.make} ${t.model}${t.warn}`,
          ...(recalls.length ? [] : ["", "No recalls on file. Confirm with the VIN at https://www.nhtsa.gov/recalls"]),
          ...list.flatMap((r) => [
            "",
            `## ${r.component ?? "Recall"} — ${r.campaign} (${r.date ?? "?"})${r.park_it ? " ⚠ DO NOT DRIVE" : ""}${r.park_outside ? " ⚠ PARK OUTSIDE" : ""}`,
            r.summary ?? "",
            `Consequence: ${r.consequence ?? "—"}`,
            `Remedy: ${r.remedy ?? "—"}`,
          ]),
        ].join("\n"),
      );
      return reply(args.response_format, text, { make: t.make, model: t.model, year: t.year, total: recalls.length, recalls: items });
    },
  );

  server.registerTool(
    "cardata_get_complaints",
    {
      title: "Get owner complaints",
      description: `Live NHTSA owner complaints for a model year, counted by component (a good signal of common problems), plus the most recent complaint summaries. Optionally filter the summaries by component text, e.g. 'engine', 'power train', 'electrical'.
Complaints are unverified owner reports, not confirmed defects.`,
      inputSchema: z.strictObject({
        ...nhtsaInput,
        component: z.string().max(60).optional().describe("Only show recent complaints whose component contains this text"),
        recent: z.number().int().min(0).max(20).default(5).describe("How many recent complaint summaries to include"),
        response_format: responseFormat,
      }),
      annotations: READ_ONLY_REMOTE,
    },
    async (args, ctx) => {
      const m = await getManual(ctx.mcpReq.signal);
      const t = nhtsaTarget(m, args);
      const s = await getComplaints(t.make, t.model, t.year, { component: args.component, recent: args.recent }, ctx.mcpReq.signal);
      const lines = [`# Owner complaints — ${t.year} ${t.make} ${t.model}${t.warn}`, `${s.total} complaints on file with NHTSA.`, "", "## By component"];
      lines.push(...s.by_component.slice(0, 15).map((c) => `- ${c.component.toLowerCase()}: ${c.count}`));
      if (s.recent.length) {
        lines.push("", `## Most recent${args.component ? ` (component contains "${args.component}")` : ""}`);
        for (const c of s.recent) lines.push(`- ${c.date ?? "?"} [${(c.components ?? "").toLowerCase()}]${c.crash ? " CRASH" : ""}${c.fire ? " FIRE" : ""}: ${(c.summary ?? "").slice(0, 600)}`);
      }
      const { text } = fitToLimit([lines.join("\n")], (x) => x[0]);
      return reply(args.response_format, text, { make: t.make, model: t.model, year: t.year, ...s });
    },
  );
}
