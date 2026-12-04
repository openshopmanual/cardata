/** Markdown renderers for tool results. Kept terse: the model reads these, not a browser. */
import { specsFor, yearsLabel, type Code, type Diagram, type Manual, type Procedure, type Source, type SpecItem, type Status, type Vehicle } from "./data.js";

export const CHARACTER_LIMIT = 25_000;

const STATUS_NOTE: Record<Status, string> = {
  draft: "draft — not yet reviewed",
  unverified: "unverified — not yet confirmed against the owner's manual or service information",
  reviewed: "community reviewed",
  verified: "verified against the owner's manual or factory service information (see sources)",
};
export const statusNote = (s: Status) => STATUS_NOTE[s];

/** Manufacturer documents are cited by title (which manual matters); other sources by publisher. */
const PRIMARY = new Set<Source["type"]>(["owners-manual", "service-manual", "tsb"]);

const DIFFICULTY = ["", "beginner", "easy", "intermediate", "advanced", "expert"];

function engineName(v: Vehicle, id?: string) {
  return id ? (v.engines.find((e) => e.id === id)?.name ?? id) : undefined;
}

/** One citation as a markdown list item: linked title, publisher, kind, locator. */
export function sourceLine(x: Source): string {
  const meta = [x.publisher, x.type !== "other" ? x.type.replace(/-/g, " ") : undefined, x.locator].filter(Boolean).join(", ");
  return `- ${x.url ? `[${x.title}](${x.url})` : x.title}${meta ? ` — ${meta}` : ""}${x.notes ? `. ${x.notes}` : ""}`;
}

export function specLine(v: Vehicle, s: SpecItem): string {
  const q = [engineName(v, s.engine), s.transmission && (v.transmissions.find((t) => t.id === s.transmission)?.name ?? s.transmission), s.years && yearsLabel(s.years)]
    .filter(Boolean)
    .join(", ");
  const src = s.sources.length
    ? ` Source: ${s.sources.map((x) => `${PRIMARY.has(x.type) ? x.title : (x.publisher ?? x.title)}${x.locator ? `, ${x.locator}` : ""}${x.url ? ` <${x.url}>` : ""}`).join("; ")}.`
    : "";
  return `- **${s.label}**: ${s.value}${q ? ` (${q})` : ""} [${s.status}]${s.notes ? ` — ${s.notes}` : ""}${src}`;
}

export function vehicleSummary(v: Vehicle): string {
  return `**${v.label}** (id: \`${v.id}\`) — engines: ${v.engines.map((e) => `${e.name}${e.code ? ` ${e.code}` : ""} [\`${e.id}\`]`).join(", ")}`;
}

export function renderVehicle(m: Manual, v: Vehicle, sections: Set<string>): string {
  const out = [`# ${v.label}`, `id: \`${v.id}\` · ${v.url}`, ""];
  out.push(`Body styles: ${v.body_styles.join(", ") || "—"}`);
  out.push(`Engines: ${v.engines.map((e) => `${e.name}${e.code ? ` (${e.code})` : ""} [\`${e.id}\`]${e.years ? ` ${yearsLabel(e.years)}` : ""}`).join("; ")}`);
  if (v.transmissions.length) out.push(`Transmissions: ${v.transmissions.map((t) => `${t.name} [\`${t.id}\`]`).join("; ")}`);
  if (sections.has("specs")) {
    out.push("", "## Specifications");
    const groups = new Map<string, SpecItem[]>();
    for (const s of v.specs) groups.set(s.group, [...(groups.get(s.group) ?? []), s]);
    for (const [g, items] of groups) out.push(`### ${g}`, ...items.map((s) => specLine(v, s)));
    if (v.missing_core_specs.length) {
      out.push("", `Not documented yet: ${v.missing_core_specs.map((k) => m.specKey.get(k)?.label ?? k).join(", ")}. Tell the user to check the owner's manual for these.`);
    }
  }
  if (sections.has("procedures")) {
    out.push("", "## Procedures (by chapter)");
    for (const sys of m.systems) {
      const list = v.procedures.map((id) => m.procedure.get(id)!).filter((p) => p && p.system === sys.id);
      if (list.length) out.push(`- ${sys.number}. ${sys.title}: ${list.map((p) => `${p.title} (\`${p.id}\`${p.applies_to.generic ? ", general" : ""})`).join("; ")}`);
    }
  }
  if (sections.has("known_issues") && v.known_issues.length) {
    out.push("", "## Known issues");
    for (const k of v.known_issues) {
      const scope = [k.years && yearsLabel(k.years), k.engines?.map((e) => engineName(v, e)).join(", ")].filter(Boolean).join(", ");
      out.push(`- **${k.title}**${scope ? ` (${scope})` : ""} [${k.status}]: ${k.summary}`);
    }
  }
  if (sections.has("references") && v.references.length) {
    out.push("", "## References & further reading (outside sites, linked not copied)");
    for (const r of v.references) out.push(sourceLine({ ...r, notes: [r.procedure && `for ${m.procedure.get(r.procedure)?.title ?? r.procedure}`, r.notes].filter(Boolean).join(". ") || undefined }));
  }
  if (sections.has("diagrams") && v.diagrams.length) {
    out.push("", "## Diagrams", ...v.diagrams.map((id) => `- ${m.diagram.get(id)?.title} (\`${id}\`)`));
  }
  return out.join("\n");
}

export function renderProcedure(m: Manual, p: Procedure, vehicle?: Vehicle, engine?: string): string {
  const out = [
    `# ${p.title}`,
    `id: \`${p.id}\` · Chapter: ${p.system_title} · Difficulty ${p.difficulty}/5 (${DIFFICULTY[p.difficulty]})${p.time_minutes ? ` · ~${p.time_minutes} min` : ""} · Status: ${statusNote(p.status)}`,
    `Online with photos: ${p.url}${vehicle ? `?vehicle=${encodeURIComponent(vehicle.id)}` : ""}`,
    "",
    p.summary,
  ];
  if (p.warnings.length) out.push("", "## Safety", ...p.warnings.map((w) => `- ⚠ ${w}`));

  const keys = [...new Set([...p.specs, ...p.steps.flatMap((s) => (s.torque ? [s.torque] : []))])];
  if (keys.length) {
    out.push("", "## Specifications for this job");
    if (vehicle) {
      out.push(`For ${vehicle.label}${engine ? ` with ${engineName(vehicle, engine)}` : ""}:`);
      for (const k of keys) {
        const vals = specsFor(vehicle, { keys: [k], engine });
        const label = m.specKey.get(k)?.label ?? k;
        if (vals.length) out.push(...vals.map((s) => specLine(vehicle, s)));
        else out.push(`- **${label}**: not documented for this vehicle — check the owner's manual or service information.`);
      }
    } else {
      out.push(
        `Values differ by vehicle. Call again with vehicle_id for vehicle-specific numbers. Keys used: ${keys.map((k) => m.specKey.get(k)?.label ?? k).join(", ")}.`,
      );
    }
  }
  if (p.tools.length) out.push("", "## Tools", ...p.tools.map((t) => `- ${t}`));
  if (p.parts.length) {
    out.push("", "## Parts & supplies");
    for (const x of p.parts) {
      const nums = x.part_numbers.map((n) => `${n.brand} ${n.number}${n.fits ? ` (${n.fits})` : ""}`).join(", ");
      out.push(`- ${x.name}${x.notes ? ` — ${x.notes}` : ""}${nums ? ` [${nums}]` : ""}`);
    }
  }
  out.push("", "## Steps");
  for (const s of p.steps) {
    out.push(`${s.n}. **${s.title ?? `Step ${s.n}`}** — ${s.text}`);
    if (s.torque) {
      const label = m.specKey.get(s.torque)?.label ?? s.torque;
      const vals = vehicle ? specsFor(vehicle, { keys: [s.torque], engine }) : [];
      out.push(`   - Torque (${label}): ${vals.length ? vals.map((v) => v.value).join("; ") : vehicle ? "not documented for this vehicle" : "see specifications"}`);
    }
    if (s.callout) out.push(`   - ${s.callout.type.toUpperCase()}: ${s.callout.text}`);
    if (s.image_url) {
      const credit = [s.image_credit, s.image_license].filter(Boolean).join(", ");
      out.push(`   - Photo: ${s.image_url}${s.image_alt ? ` (${s.image_alt})` : ""}${credit ? ` — ${credit}` : ""}`);
    }
  }
  const tips = p.tips ?? [];
  if (tips.length) {
    out.push("", "## Pro tips (from the trade; the vehicle's service information wins where it differs)");
    for (const t of tips) {
      out.push(
        t.avoid
          ? `- DON'T: **${t.title}** — Why: ${t.why ?? ""} Instead: ${t.text}${t.caution ? ` Careful: ${t.caution}` : ""}`
          : `- **${t.title}** — ${t.text}${t.why ? ` How it works: ${t.why}` : ""}${t.caution ? ` Careful: ${t.caution}` : ""}`,
      );
    }
  }
  if (p.diagrams.length) {
    out.push("", "## Diagrams", ...p.diagrams.map((id) => {
      const g = m.diagram.get(id);
      return g ? `- ${g.title}: ${g.image_url} (details: cardata_get_diagram \`${id}\`)` : `- \`${id}\``;
    }));
  }
  if (p.notes_markdown) out.push("", "## Notes", p.notes_markdown);
  const elsewhere = (vehicle ? [vehicle] : m.vehicles)
    .flatMap((v) => v.references.filter((r) => r.procedure === p.id).map((r) => ({ ...r, notes: vehicle ? r.notes : [v.label, r.notes].filter(Boolean).join(". ") })));
  if (elsewhere.length) {
    out.push("", "## Photos & video elsewhere (vehicle-specific, linked not copied)", ...elsewhere.map(sourceLine));
  }
  if (p.sources.length) out.push("", "## Sources", ...p.sources.map(sourceLine));
  const photos = p.steps.filter((s) => s.image_url).length;
  if (photos < p.steps.length) out.push("", `_${p.steps.length - photos} of ${p.steps.length} steps have no photo yet._`);
  return out.join("\n");
}

export function renderCode(m: Manual, c: Code, vehicle?: Vehicle): string {
  const out = [
    `# ${c.id} — ${c.title}`,
    `${c.generic ? "Generic (same meaning on all makes)" : "Manufacturer-specific"} ${c.system} code · Category: ${c.category} · Severity: ${c.severity} · Status: ${statusNote(c.status)}`,
    c.url,
    "",
    c.summary,
  ];
  if (c.symptoms.length) out.push("", "## Symptoms", ...c.symptoms.map((s) => `- ${s}`));
  if (c.common_causes.length) out.push("", "## Common causes (most likely first)", ...c.common_causes.map((s, i) => `${i + 1}. ${s}`));
  if (c.diagnosis.length) out.push("", "## How to diagnose", ...c.diagnosis.map((s, i) => `${i + 1}. ${s}`));
  const notes = vehicle ? c.vehicle_notes.filter((n) => n.vehicle === vehicle.id) : c.vehicle_notes;
  if (notes.length) {
    out.push("", "## Vehicle-specific notes", ...notes.map((n) => `- ${m.vehicle.get(n.vehicle)?.label ?? n.vehicle}: ${n.note}`));
  }
  if (vehicle) {
    const issues = vehicle.known_issues.filter((k) => k.related_codes.includes(c.id));
    if (issues.length) out.push("", `## Related known issues on ${vehicle.label}`, ...issues.map((k) => `- ${k.title}: ${k.summary}`));
  }
  if (c.related_codes.length) {
    out.push("", `Related codes: ${c.related_codes.map((r) => (m.code.has(r) ? r : `${r} (not documented)`)).join(", ")}`);
  }
  if (c.related_procedures.length) {
    out.push(`Related procedures: ${c.related_procedures.map((id) => `${m.procedure.get(id)?.title ?? id} (\`${id}\`)`).join(", ")}`);
  }
  if (c.sources.length) out.push("", "## Sources", ...c.sources.map(sourceLine));
  return out.join("\n");
}

export function renderDiagram(g: Diagram): string {
  return [
    `# ${g.title}`,
    `id: \`${g.id}\` · Type: ${g.type} · Status: ${statusNote(g.status)} · ${g.license}, ${g.credit}`,
    `Image (SVG): ${g.image_url}`,
    `Page: ${g.url}`,
    "",
    g.description,
    ...(g.legend.length ? ["", "## Key", ...g.legend.map((l) => `- **${l.label}**: ${l.description}`)] : []),
    ...(g.sources.length ? ["", "## Sources", ...g.sources.map(sourceLine)] : []),
  ].join("\n");
}

/** SAE J2012 structure of any code, for codes the manual has no entry for. */
export function describeCodeStructure(code: string): string {
  const systems: Record<string, string> = { P: "powertrain", B: "body", C: "chassis", U: "network/communication" };
  const generic =
    code[0] === "P"
      ? code[1] === "0" || code[1] === "2" || (code[1] === "3" && parseInt(code[2], 16) >= 4)
      : code[1] === "0" || code[1] === "3";
  const pSub: Record<string, string> = {
    "0": "fuel & air metering and auxiliary emission controls",
    "1": "fuel & air metering",
    "2": "fuel & air metering (injector circuit)",
    "3": "ignition system or misfire",
    "4": "auxiliary emission controls",
    "5": "vehicle speed, idle control and auxiliary inputs",
    "6": "computer and output circuits",
    "7": "transmission",
    "8": "transmission",
    "9": "transmission",
    A: "hybrid propulsion",
    B: "hybrid propulsion",
    C: "hybrid propulsion",
  };
  const parts = [
    `${code} is a ${systems[code[0]]} code`,
    generic ? "with a generic (SAE-defined) meaning shared by all makes" : "with a manufacturer-specific meaning (look it up for the exact make)",
  ];
  if (code[0] === "P" && pSub[code[2]]) parts.push(`in the ${pSub[code[2]]} group`);
  return parts.join(" ") + ".";
}

/** Halve the item count until the rendered text fits CHARACTER_LIMIT. */
export function fitToLimit<T>(items: T[], render: (items: T[]) => string): { items: T[]; text: string } {
  let list = items;
  let text = render(list);
  while (list.length > 1 && text.length > CHARACTER_LIMIT) {
    list = list.slice(0, Math.ceil(list.length / 2));
    text = render(list);
  }
  return { items: list, text };
}
