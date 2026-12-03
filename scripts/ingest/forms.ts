/**
 * GitHub issue forms: read the templates in .github/ISSUE_TEMPLATE and parse the issues
 * they produce. A submitted form becomes Markdown with one "### <label>" section per field,
 * so the template is the schema: labels map sections back to field ids.
 */
import { readdirSync, readFileSync } from "node:fs";
import { basename, join } from "node:path";
import { parse } from "yaml";

export type Field = {
  id: string;
  label: string;
  type: "input" | "textarea" | "dropdown" | "checkboxes";
  required: boolean;
  options: string[];
  /** For checkboxes: which boxes must be ticked. */
  requiredBoxes: boolean[];
};
export type Template = { id: string; name: string; title: string; labels: string[]; fields: Field[] };

type RawTemplate = {
  name: string;
  title?: string;
  labels?: string[];
  body: { type: string; id?: string; attributes?: { label?: string; options?: (string | { label: string; required?: boolean })[] }; validations?: { required?: boolean } }[];
};

export function loadTemplates(dir: string): Map<string, Template> {
  const out = new Map<string, Template>();
  for (const f of readdirSync(dir)) {
    if (!/\.ya?ml$/.test(f) || f.startsWith("config.")) continue;
    const raw = parse(readFileSync(join(dir, f), "utf8")) as RawTemplate;
    const id = basename(f).replace(/\.ya?ml$/, "");
    const fields: Field[] = [];
    for (const el of raw.body ?? []) {
      if (el.type === "markdown" || !el.id || !el.attributes?.label) continue;
      const opts = el.attributes.options ?? [];
      fields.push({
        id: el.id,
        label: el.attributes.label,
        type: el.type as Field["type"],
        required: !!el.validations?.required,
        options: opts.map((o) => (typeof o === "string" ? o : o.label)),
        requiredBoxes: opts.map((o) => typeof o !== "string" && !!o.required),
      });
    }
    out.set(id, { id, name: raw.name, title: raw.title ?? "", labels: raw.labels ?? [], fields });
  }
  return out;
}

/** The form an issue came from, by its labels (forms apply their labels automatically). */
export function templateFor(labels: string[], templates: Map<string, Template>): Template | undefined {
  const have = new Set(labels);
  const matches = [...templates.values()].filter((t) => t.labels.length && t.labels.every((l) => have.has(l)));
  // [content, spec] also matches a form labelled just [content]; prefer the most specific.
  matches.sort((a, b) => b.labels.length - a.labels.length);
  if (matches.length > 1 && matches[0].labels.length === matches[1].labels.length) return undefined;
  return matches[0];
}

export type Submission = {
  /** Field id → trimmed text ("" when left empty). */
  values: Record<string, string>;
  /** Checkbox field id → ticked state of each box, in template order. */
  boxes: Record<string, boolean[]>;
  /** Fields whose section is missing from the body (the issue was not made with this form). */
  absent: string[];
};

const NO_RESPONSE = /^_No response_$/i;

export function parseBody(body: string, t: Template): Submission {
  const text = (body ?? "").replace(/\r\n/g, "\n").replace(/<!--[\s\S]*?-->/g, "");
  const sections = new Map<string, string>();
  const parts = text.split(/^###[ \t]+(.+?)[ \t]*$/m);
  for (let i = 1; i < parts.length; i += 2) sections.set(parts[i].trim(), (parts[i + 1] ?? "").trim());

  const values: Record<string, string> = {};
  const boxes: Record<string, boolean[]> = {};
  const absent: string[] = [];
  for (const f of t.fields) {
    const raw = sections.get(f.label.trim());
    if (raw === undefined) {
      absent.push(f.id);
      values[f.id] = "";
      continue;
    }
    const v = NO_RESPONSE.test(raw) ? "" : raw;
    values[f.id] = v;
    if (f.type === "checkboxes") {
      boxes[f.id] = f.options.map((o) => {
        const line = v.split("\n").find((l) => l.replace(/^\s*-\s*\[[ xX]\]\s*/, "").trim() === o.trim());
        return !!line && /^\s*-\s*\[[xX]\]/.test(line);
      });
    }
  }
  return { values, boxes, absent };
}

/** Problems a contributor must fix before anything else is checked. */
export function checkRequired(t: Template, s: Submission): string[] {
  const problems: string[] = [];
  if (s.absent.length === t.fields.length) {
    return [`This issue doesn't follow the **${t.name}** form. Please open a new issue with the form, or edit this one so each section starts with its "### heading".`];
  }
  for (const f of t.fields) {
    if (f.type === "checkboxes") {
      const ticked = s.boxes[f.id] ?? [];
      f.requiredBoxes.forEach((req, i) => {
        if (req && !ticked[i]) problems.push(`Tick the box under **${f.label}**: "${f.options[i]}"`);
      });
    } else if (f.required && !s.values[f.id]) {
      problems.push(`**${f.label}** is empty.`);
    } else if (f.type === "dropdown" && s.values[f.id] && !f.options.includes(s.values[f.id])) {
      problems.push(`**${f.label}** must be one of: ${f.options.map((o) => `"${o}"`).join(", ")}.`);
    }
  }
  return problems;
}

/** Write an issue body the way GitHub does for a submitted form (for issues opened by scripts). */
export function renderBody(t: Template, values: Record<string, string>): string {
  return t.fields
    .map((f) => {
      if (f.type === "checkboxes") return `### ${f.label}\n\n${f.options.map((o) => `- [${values[f.id] ? "X" : " "}] ${o}`).join("\n")}`;
      return `### ${f.label}\n\n${values[f.id]?.trim() || "_No response_"}`;
    })
    .join("\n\n");
}
