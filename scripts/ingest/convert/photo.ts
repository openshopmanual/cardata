/** "Add photos to a procedure" → web-sized photos on the steps, credited to the contributor. */
import { dirname } from "node:path";
import { appendIn, getIn, joinFrontMatter, splitFrontMatter } from "../../lib/yaml-edit.ts";
import { extractImages, isGithubAttachment, stepIn, toWebPhoto, type Attachment } from "../photos.ts";
import { contributorOf, type Converter, type Ctx } from "../types.ts";
import { imagePath, setStepPhoto, stepsOf } from "./step-photos.ts";

const stripStep = (caption: string) => caption.replace(/^\s*step\s*#?\s*\d{1,2}\s*[:.)\-–—]?\s*/i, "").trim();

/** Download, shrink and attach photos to steps. Returns problems instead of throwing. */
export async function attachPhotos(ctx: Ctx, procFile: string, photos: { att: Attachment; step: number }[], vehicle?: string): Promise<{ problems: string[]; replaced: number[] }> {
  const problems: string[] = [];
  const ready: { step: number; bytes: Buffer; caption: string }[] = [];
  for (const { att, step } of photos) {
    try {
      const web = await toWebPhoto(await ctx.net.download(att.url));
      ready.push({ step, bytes: web.bytes, caption: att.caption });
    } catch (e) {
      problems.push(`The photo for step ${step} couldn't be used: ${(e as Error).message}.`);
    }
  }
  if (problems.length) return { problems, replaced: [] };

  const replaced: number[] = [];
  const dir = dirname(procFile);
  for (const { step, bytes, caption } of ready) {
    const steps = stepsOf(ctx.changes, procFile);
    const s = steps[step - 1];
    const rel = `./images/step-${step}.jpg`;
    if (s.image) {
      replaced.push(step);
      const old = imagePath(procFile, s.image);
      const shared = steps.some((x, i) => i !== step - 1 && x.image && imagePath(procFile, x.image) === old);
      if (old && old !== `${dir}/images/step-${step}.jpg` && !shared && ctx.changes.exists(old)) ctx.changes.remove(old);
    }
    ctx.changes.write(`${dir}/images/step-${step}.jpg`, bytes);
    const alt = stripStep(caption) || s.title || `Step ${step}`;
    setStepPhoto(ctx.changes, procFile, step - 1, {
      image: rel,
      image_alt: vehicle ? `${alt} (${vehicle})` : alt,
      image_credit: `${contributorOf(ctx)} / GitHub`,
      image_license: "CC-BY-SA-4.0",
      image_source: ctx.issue.url,
    });
  }
  return { problems, replaced };
}

export function addContributor(ctx: Ctx, file: string) {
  const { yaml, body } = splitFrontMatter(ctx.changes.read(file));
  const list = (getIn(yaml, ["contributors"]) as string[] | undefined) ?? [];
  if (!list.includes(contributorOf(ctx))) ctx.changes.write(file, joinFrontMatter(appendIn(yaml, ["contributors"], contributorOf(ctx)), body));
}

export const photo: Converter = async (ctx) => {
  const f = ctx.form.values;
  const problems: string[] = [];
  const pr = ctx.content.procedure(f.procedure);
  if (!pr.ok) problems.push(pr.problem);
  const images = extractImages(f.photos);
  if (!images.length) problems.push("**Photos** has no pictures in it. Drag the photo files into the box so GitHub uploads them.");
  const foreign = images.filter((i) => !isGithubAttachment(i.url));
  if (foreign.length) problems.push(`Only photos uploaded into the form can be imported. Drag the files into the box instead of linking to them: ${foreign.map((i) => i.url).join(", ")}`);
  if (problems.length || !pr.ok) return { kind: "needs-info", problems };

  const p = pr.value;
  const fieldStep = Number(/\d+/.exec(f.step)?.[0]) || undefined;
  const plan: { att: (typeof images)[number]; step: number }[] = [];
  const noStep = images.filter((i) => !stepIn(i.caption));
  images.forEach((att, n) => {
    const step = stepIn(att.caption) ?? (noStep.length === 1 && noStep[0] === att ? fieldStep : undefined);
    if (!step) {
      problems.push(
        images.length === 1
          ? "Which step does the photo show? Put the step number under **Step number**."
          : `Photo ${n + 1}${att.caption ? ` (“${att.caption}”)` : ""} doesn't say which step it shows. Start each caption with the step, e.g. “Step 4: caliper bolts”.`,
      );
    } else if (step < 1 || step > p.steps.length) {
      problems.push(`${p.title} has steps 1–${p.steps.length}; there is no step ${step}.`);
    } else if (plan.some((x) => x.step === step)) {
      problems.push(`There are two photos for step ${step}. A step shows one photo: edit the issue and keep the clearer one.`);
    } else {
      plan.push({ att, step });
    }
  });
  if (problems.length) return { kind: "needs-info", problems };

  const attached = await attachPhotos(ctx, p.file, plan, f.vehicle.trim() || undefined);
  if (attached.problems.length) return { kind: "needs-info", problems: attached.problems };
  addContributor(ctx, p.file);

  const steps = plan.map((x) => x.step).sort((a, b) => a - b);
  const titles = steps.map((n) => `step ${n}${p.steps[n - 1].title ? ` (${p.steps[n - 1].title})` : ""}`);
  const review = [
    "Open each photo in the diff: it shows the step clearly, there are no faces or licence plates, and it isn't a screenshot of a manual or video.",
    `Check the caption (image_alt) reads well: it says what the photo shows on ${f.vehicle.trim() || "the vehicle"}.`,
  ];
  if (attached.replaced.length) review.unshift(`⚠️ Replaces the existing photo on step${attached.replaced.length > 1 ? "s" : ""} ${attached.replaced.join(", ")}. Keep whichever is clearer.`);
  return {
    kind: "change",
    title: `Add photo${steps.length > 1 ? "s" : ""} to ${p.title}, step${steps.length > 1 ? "s" : ""} ${steps.join(", ")}`,
    summary: [`Adds ${steps.length > 1 ? "photos" : "a photo"} to ${titles.join(", ")}, by ${contributorOf(ctx)} under CC BY-SA 4.0.`],
    review,
    closes: true,
  };
};
