/** Which converter handles which issue form, and the checks every form gets first. */
import { checkRequired } from "./forms.ts";
import type { Converter, Ctx, Outcome } from "./types.ts";
import { deadLink } from "./convert/dead-link.ts";
import { photo } from "./convert/photo.ts";
import { procedure } from "./convert/procedure.ts";
import { spec } from "./convert/spec.ts";
import { troubleCode } from "./convert/trouble-code.ts";

/** Forms the importer turns into pull requests, by template file name. */
export const CONVERTERS: Record<string, Converter> = {
  spec,
  photo,
  "trouble-code": troubleCode,
  procedure,
  "dead-link": deadLink,
};

/** Forms that are checked for completeness but need a person to act on. */
const BY_HAND: Record<string, string> = {
  correction: "Corrections need a person to read and rewrite the text.",
  "new-vehicle": "A maintainer starts new vehicles from EPA and NHTSA data (`npm run scaffold-vehicle`).",
  diagram: "Diagrams need a person to check the drawing and convert it to SVG.",
};

/** Forms the importer looks at; issues from any other form (bug reports…) are left alone. */
export const handles = (templateId: string) => templateId in CONVERTERS || templateId in BY_HAND;

/** Bump when the importer would now handle old issues differently, so they get another look. */
export const IMPORTER_VERSION = 1;

export async function convert(ctx: Ctx): Promise<Outcome> {
  const problems = checkRequired(ctx.template, ctx.form);
  if (problems.length) return { kind: "needs-info", problems };
  const c = CONVERTERS[ctx.template.id];
  if (c) return c(ctx);
  return { kind: "maintainer", reason: BY_HAND[ctx.template.id] ?? "This kind of issue isn't imported automatically." };
}
