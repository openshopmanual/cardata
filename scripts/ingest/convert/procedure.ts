/** "Write a procedure" → a draft procedure page for maintainers and other contributors to shape. */
import { joinFrontMatter, renderFile } from "../../lib/yaml-edit.ts";
import { extractImages, isGithubAttachment, stepIn, type Attachment } from "../photos.ts";
import { parseSource } from "../sources.ts";
import { contributorOf, type Converter } from "../types.ts";
import { attachPhotos } from "./photo.ts";
import { listItems, paragraph, slugify } from "./text.ts";

const IMAGE_MD = /!\[[^\]]*\]\([^)]*\)|<img\b[^>]*>/gi;

export const procedure: Converter = async (ctx) => {
  const f = ctx.form.values;
  const problems: string[] = [];
  const title = ctx.issue.title.replace(/^\s*\[procedure\]\s*/i, "").trim();
  if (title.length < 5) problems.push("Give the issue a title that names the job, e.g. “[Procedure] Rear brake pad replacement”.");
  const chapter = ctx.content.chapter(f.system);
  if (!chapter.ok) problems.push(chapter.problem);
  const vehicle = f.vehicle ? ctx.content.vehicle(f.vehicle) : undefined;
  if (vehicle && !vehicle.ok) problems.push(vehicle.problem);

  // Photos dropped into a step stay with that step; others need "Step N" in their caption.
  const inline: { att: Attachment; step: number }[] = [];
  const stepTexts = listItems(f.steps).map((t, i) => {
    for (const att of extractImages(t)) inline.push({ att, step: i + 1 });
    return t.replace(IMAGE_MD, " ").replace(/\s+/g, " ").trim();
  });
  if (stepTexts.length < 2) problems.push("**Steps**: write each step on its own numbered line (1. … 2. …). We could only find one step.");

  const id = slugify(vehicle?.ok ? `${title} ${vehicle.value.make} ${vehicle.value.model} ${vehicle.value.generation}` : title);
  if (ctx.content.procedures.has(id) || [...ctx.content.procedures.values()].some((p) => slugify(p.title) === slugify(title) && !vehicle)) {
    problems.push(`There is already a procedure called “${title}”. To improve it, use **Suggest a correction** on its page.`);
  }
  if (problems.length) return { kind: "needs-info", problems };

  const photos = [...inline];
  const review: string[] = [];
  const loose = extractImages(f.photos);
  for (const att of loose) {
    const step = stepIn(att.caption);
    if (step && step <= stepTexts.length && !photos.some((p) => p.step === step)) photos.push({ att, step });
    else review.push(`A photo${att.caption ? ` (“${att.caption}”)` : ""} wasn't placed on a step: ${att.url}`);
  }
  const usable = photos.filter((p) => isGithubAttachment(p.att.url));
  for (const p of photos.filter((p) => !isGithubAttachment(p.att.url))) review.push(`A linked photo on step ${p.step} was left out (only uploaded photos can be imported): ${p.att.url}`);

  const file = `content/procedures/${id}/index.md`;
  const front = {
    title,
    system: chapter.ok ? chapter.value.id : f.system,
    summary: paragraph(f.summary),
    applies_to: vehicle?.ok ? { vehicles: [{ vehicle: vehicle.value.id }] } : { generic: true },
    difficulty: 2,
    specs: [],
    tools: listItems(f.tools_parts, { commas: true }),
    parts: [],
    warnings: listItems(f.warnings),
    steps: stepTexts.map((text) => ({ text })),
    status: "draft",
    sources: f.source ? [parseSource(f.source, ctx.today)] : [],
    contributors: [contributorOf(ctx)],
    tags: [],
  };
  ctx.changes.write(file, joinFrontMatter(renderFile(front), ""));
  if (usable.length) {
    const r = await attachPhotos(ctx, file, usable);
    if (r.problems.length) return { kind: "needs-info", problems: r.problems };
  }

  review.unshift(
    "Read it through as a beginner would: is every step safe and in the right order? Add step **titles**, **callouts** (warnings, tips) and **torque** keys where they help.",
    "Move parts out of **tools** into **parts**, and set **difficulty** (1–5, now 2) and **time_minutes**.",
    "List the spec keys the job uses under **specs**, so readers see their vehicle's values.",
    "Make sure nothing is copied from Haynes, Chilton, AllData, a factory manual or a website.",
  );
  return {
    kind: "change",
    title: `Add draft procedure: ${title}`,
    summary: [`Adds a draft procedure, “${title}”, with ${stepTexts.length} steps${usable.length ? ` and ${usable.length} photo${usable.length > 1 ? "s" : ""}` : ""}, in ${chapter.ok ? chapter.value.title : f.system}.`],
    review,
    closes: true,
  };
};
