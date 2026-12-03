/** Put a photo on a procedure step, or take one off, keeping the image fields together. */
import { dirname, join, normalize } from "node:path";
import { deleteIn, getIn, joinFrontMatter, setIn, splitFrontMatter } from "../../lib/yaml-edit.ts";
import type { Changes, ProcedureStep } from "../content.ts";

type Step = ProcedureStep & { image_alt?: string; image_credit?: string; image_license?: string; image_source?: string };
const IMAGE_FIELDS = ["image", "image_alt", "image_credit", "image_license", "image_source"] as const;
/** Only linked photos (Commons, Flickr) have a recorded size. */
const SIZE_FIELDS = ["image_width", "image_height"] as const;

export function stepsOf(changes: Changes, file: string): Step[] {
  return ((getIn(splitFrontMatter(changes.read(file)).yaml) as { steps?: Step[] }).steps ?? []) as Step[];
}

/** Repository path of a step image written as "./images/step-4.jpg". */
/** The repository path of a step's photo file; undefined for a linked photo (a URL). */
export const imagePath = (procFile: string, image: string) =>
  /^https?:\/\//.test(image) ? undefined : normalize(join(dirname(procFile), image)).split("\\").join("/");

export function setStepPhoto(
  changes: Changes,
  file: string,
  index: number,
  photo: { image: string; image_alt: string; image_credit: string; image_license: string; image_source: string },
) {
  const { yaml, body } = splitFrontMatter(changes.read(file));
  let y = yaml;
  let after = "text";
  for (const k of IMAGE_FIELDS) {
    y = setIn(y, ["steps", index, k], photo[k], { after });
    after = k;
  }
  for (const k of SIZE_FIELDS) y = deleteIn(y, ["steps", index, k]);
  y = deleteIn(y, ["steps", index, "photo_query"]);
  changes.write(file, joinFrontMatter(y, body));
}

/**
 * Take the photo off a step: drop its fields, delete the file if no other step uses it, and
 * leave a photo search in its place so the step shows up as "photo wanted" again.
 * Returns the deleted file, if any.
 */
export function removeStepPhoto(changes: Changes, file: string, index: number): string | undefined {
  const steps = stepsOf(changes, file);
  const step = steps[index];
  if (!step?.image) return undefined;
  const { yaml, body } = splitFrontMatter(changes.read(file));
  let y = yaml;
  for (const k of [...IMAGE_FIELDS, ...SIZE_FIELDS].reverse()) y = deleteIn(y, ["steps", index, k]);
  if (step.title && !step.photo_query) y = setIn(y, ["steps", index, "photo_query"], step.title.toLowerCase(), { after: "title" });
  changes.write(file, joinFrontMatter(y, body));
  const path = imagePath(file, step.image);
  if (!path) return undefined; // a linked photo: nothing to delete
  const usedElsewhere = steps.some((s, i) => i !== index && s.image && imagePath(file, s.image) === path);
  if (!usedElsewhere && changes.exists(path)) {
    changes.remove(path);
    return path;
  }
  return undefined;
}
