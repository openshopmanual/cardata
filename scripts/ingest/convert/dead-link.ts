/**
 * "Report a dead link or image" → fix every place the link is cited.
 *
 * - A working replacement was given: swap it in.
 * - The link is really gone (404/410, domain gone): use the Internet Archive's copy if there is
 *   one; otherwise drop the link from citations (keeping the citation) and remove "further
 *   reading" entries.
 * - A photo whose source page is gone, or that is reported as wrong or unsuitable: take it off
 *   the step. Commons deletes files over license problems, so a dead source is a red flag.
 * - Sites that block scripts, links inside text and diagrams: left to a maintainer.
 */
import { readdirSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import { deleteIn, getIn, joinFrontMatter, setIn, splitFrontMatter, type Path } from "../../lib/yaml-edit.ts";
import { urlsIn } from "../../lib/links.ts";
import type { Ctx, Converter, Outcome } from "../types.ts";
import { removeStepPhoto, stepsOf } from "./step-photos.ts";

/** The form's "What's wrong?" options, by their first words. */
export const PROBLEM = {
  dead: /^The link is dead/i,
  wrongPage: /^The link goes to the wrong page/i,
  imageBroken: /^The image doesn't load/i,
  imageWrong: /^The image is wrong/i,
};

type Kind = "source" | "reference" | "photo-source" | "diagram-source" | "text";
type Place = { file: string; path: Path; kind: Kind };

function* contentFiles(root: string, dir = join(root, "content")): Generator<string> {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) yield* contentFiles(root, p);
    else if (/\.(ya?ml|md)$/.test(name)) yield relative(root, p).split("\\").join("/");
  }
}

/** The spellings a link can have in the files: as typed, decoded and re-encoded. */
function variants(url: string): string[] {
  const out = new Set([url, url.replace(/\/$/, "")]);
  try {
    out.add(decodeURI(url));
    out.add(encodeURI(decodeURI(url)));
  } catch {
    /* malformed escapes: use as typed */
  }
  return [...out].filter(Boolean);
}

/** Every field in content/ that holds this link. */
export function findLink(ctx: Ctx, url: string): Place[] {
  const want = new Set(variants(url));
  const places: Place[] = [];
  for (const file of contentFiles(ctx.content.root)) {
    const text = ctx.changes.read(file);
    if (![...want].some((u) => text.includes(u))) continue;
    const isMd = file.endsWith(".md");
    const yaml = isMd ? splitFrontMatter(text).yaml : text;
    if (isMd && urlsIn(splitFrontMatter(text).body).some((u) => want.has(u))) places.push({ file, path: [], kind: "text" });
    const walk = (v: unknown, path: Path) => {
      if (typeof v === "string") {
        const last = path[path.length - 1];
        if (want.has(v)) {
          const kind: Kind =
            last === "image_source" ? "photo-source" : last === "source_url" ? "diagram-source" : path[0] === "references" && last === "url" ? "reference" : last === "url" ? "source" : "text";
          places.push({ file, path, kind });
        } else if (urlsIn(v).some((u) => want.has(u))) {
          places.push({ file, path, kind: "text" });
        }
      } else if (Array.isArray(v)) v.forEach((x, i) => walk(x, [...path, i]));
      else if (v && typeof v === "object") for (const [k, x] of Object.entries(v)) walk(x, [...path, k]);
    };
    walk(getIn(yaml), []);
  }
  return places;
}

/** Edit a YAML file or a Markdown file's front matter. */
function editYaml(ctx: Ctx, file: string, fn: (yaml: string) => string) {
  const src = ctx.changes.read(file);
  if (!file.endsWith(".md")) return ctx.changes.write(file, fn(src));
  const { yaml, body } = splitFrontMatter(src);
  ctx.changes.write(file, joinFrontMatter(fn(yaml), body));
}

const parent = (p: Path) => p.slice(0, -1);
const noteOn = (ctx: Ctx, file: string, path: Path, note: string) =>
  editYaml(ctx, file, (y) => {
    const cur = getIn(y, [...path, "notes"]) as string | undefined;
    return setIn(y, [...path, "notes"], cur ? `${cur} ${note}` : note);
  });

/** Where the photo on a procedure step lives, from the reference the site puts in the form. */
function stepRef(text: string): { procedure: string; step: number } | undefined {
  const m = /procedures\/([a-z0-9-]+)\/?#step-(\d{1,2})/.exec(text);
  return m ? { procedure: m[1], step: Number(m[2]) } : undefined;
}

async function imageReport(ctx: Ctx, problem: string, ref: { procedure: string; step: number }): Promise<Outcome> {
  const p = ctx.content.procedures.get(ref.procedure);
  if (!p) return { kind: "close", reason: `There is no procedure \`${ref.procedure}\` any more, so there's nothing to fix.` };
  const step = stepsOf(ctx.changes, p.file)[ref.step - 1];
  if (!step?.image) return { kind: "close", reason: `Step ${ref.step} of ${p.title} has no photo now, so it has already been dealt with. Thanks!` };
  const file = join(p.file, "..", step.image).split("\\").join("/");
  if (PROBLEM.imageBroken.test(problem) && ctx.changes.exists(file.replace(/^\.\//, ""))) {
    return { kind: "maintainer", reason: `The photo file for step ${ref.step} of ${p.title} is in place, so the problem is probably the site or the connection. A maintainer will take a look.` };
  }
  const removed = removeStepPhoto(ctx.changes, p.file, ref.step - 1);
  return {
    kind: "change",
    title: `Remove the photo from ${p.title}, step ${ref.step}`,
    summary: [`Removes the photo from step ${ref.step}${step.title ? ` (${step.title})` : ""}${removed ? ` and deletes ${removed}` : ""}, as reported: “${problem}”. The step shows as "photo wanted" again.`],
    review: [
      "Look at the photo (the deleted file in the diff) before merging. If it is fine, close this pull request and say why on the issue.",
      "Faces, licence plates or a photo copied from elsewhere: merge quickly.",
    ],
    closes: true,
  };
}

export const deadLink: Converter = async (ctx) => {
  const f = ctx.form.values;
  const problem = f.problem;
  const url = urlsIn(f.url)[0] ?? f.url.trim();
  const ref = stepRef(`${f.reference} ${f.url}`);

  if (PROBLEM.imageBroken.test(problem) || PROBLEM.imageWrong.test(problem)) {
    if (ref) return imageReport(ctx, problem, ref);
  }
  if (!/^https?:\/\//.test(url)) return { kind: "needs-info", problems: ["**Link or image** should be the full address, starting with https://."] };

  const places = findLink(ctx, url);
  if (!places.length) {
    return ref
      ? imageReport(ctx, problem, ref)
      : { kind: "maintainer", reason: `${url} isn't cited anywhere in content/, so it may come from the site itself. A maintainer will look.` };
  }
  const manual = places.filter((p) => p.kind === "text" || p.kind === "diagram-source");
  if (manual.length) {
    return { kind: "maintainer", reason: `The link appears inside text or a diagram's credits (${[...new Set(manual.map((p) => p.file))].join(", ")}), which needs a person to rewrite.` };
  }

  const replacement = urlsIn(f.replacement)[0];
  const review: string[] = [];
  const files = [...new Set(places.map((p) => p.file))];
  const at = files.map((x) => `\`${x}\``).join(", ");

  if (replacement) {
    const check = await ctx.net.checkLink(replacement);
    if (check.state === "broken") return { kind: "needs-info", problems: [`The new link (${replacement}) doesn't work for us either (${check.detail}). Please check it.`] };
    if (check.state !== "ok") review.push(`We couldn't open the new link ourselves (${check.detail}). Open it in a browser before merging.`);
    review.push("Check the new page says the same thing the old one was cited for.");
    for (const p of places) {
      if (p.kind === "photo-source") {
        review.push(`The photo on ${p.file} step ${Number(p.path[1]) + 1} now points at the new file page: check it shows the same photo with the same license.`);
      }
      editYaml(ctx, p.file, (y) => {
        let out = setIn(y, p.path, replacement);
        if (p.kind === "source" || p.kind === "reference") out = setIn(out, [...parent(p.path), "accessed"], ctx.today, { after: "url" });
        return out;
      });
    }
    return { kind: "change", title: `Update a dead link: ${hostOf(url)}`, summary: [`Replaces ${url} with ${replacement} in ${at}.`], review, closes: true };
  }

  if (PROBLEM.wrongPage.test(problem)) {
    return { kind: "maintainer", reason: "The link opens a page, but it's the wrong one. A maintainer will find the right page; if you know it, edit the issue and add it under **Working link**." };
  }

  const check = await ctx.net.checkLink(url);
  if (check.state === "ok") {
    return { kind: "needs-info", problems: [`${url} opens for us (${check.detail}). If it shows the wrong page or an error message, edit the issue: choose “The link goes to the wrong page” and add the right link if you know it.`] };
  }
  if (check.state !== "broken") {
    return { kind: "maintainer", reason: `We couldn't tell whether ${url} is dead: ${check.detail}. A maintainer will check it in a browser.` };
  }

  const archived = await ctx.net.wayback(url);
  const summary: string[] = [];
  // Work from the end so removing an item doesn't shift the ones still to do.
  for (const p of [...places].sort((a, b) => (a.file === b.file ? String(b.path).localeCompare(String(a.path), undefined, { numeric: true }) : 0))) {
    const at = `${p.file} (${p.path.join(".")})`;
    if (p.kind === "photo-source") {
      const step = Number(p.path[1]);
      const removed = removeStepPhoto(ctx.changes, p.file, step);
      summary.push(`Removes the photo from step ${step + 1} of ${p.file}${removed ? ` (${removed})` : ""}: its source page is gone (${check.detail}).`);
      review.push(`Commons deletes files with license problems, which is why the photo on step ${step + 1} is removed. If it was only renamed, find the new file page and put the photo back with \`npm run import-photo\`.`);
    } else if (archived) {
      editYaml(ctx, p.file, (y) => setIn(y, p.path, archived));
      noteOn(ctx, p.file, parent(p.path), `Archived copy: the original page (${url}) is gone.`);
      summary.push(`Points ${at} at the Internet Archive's copy.`);
    } else if (p.kind === "reference") {
      editYaml(ctx, p.file, (y) => deleteIn(y, parent(p.path)));
      summary.push(`Removes a further-reading link from ${p.file}; the page is gone and the Internet Archive has no copy.`);
    } else {
      editYaml(ctx, p.file, (y) => deleteIn(deleteIn(y, [...parent(p.path), "accessed"]), p.path));
      noteOn(ctx, p.file, parent(p.path), `The original link (${url}) is dead and no archived copy was found.`);
      summary.push(`Keeps the citation in ${at} without its link; the page is gone and the Internet Archive has no copy.`);
      review.push(`A value in ${p.file} has lost a linked source. If it was the only source, look for another one.`);
    }
  }
  if (archived) review.push(`Open the archived copy (${archived}) and check it still shows what was cited.`);
  return { kind: "change", title: `Fix a dead link: ${hostOf(url)}`, summary: [`${url} is gone (${check.detail}).`, ...summary], review, closes: true };
};

const hostOf = (u: string) => {
  try {
    return new URL(u).hostname.replace(/^www\./, "");
  } catch {
    return u;
  }
};
