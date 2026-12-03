/**
 * Bring an openly licensed photo into a procedure step, with its credit and license recorded.
 *
 *   npm run import-photo -- --procedure front-brake-pad-replacement --step 4 \
 *     --from "https://commons.wikimedia.org/wiki/File:Brake_caliper.jpg" [--alt "Caliper guide pin bolt"] [--download]
 *
 * --from takes a Wikimedia Commons file page or an Openverse image URL/id. The license is read
 * from the provider's API; anything that is not CC BY, CC BY-SA, CC0 or public domain is refused
 * (link those as references instead).
 *
 * Photos on Wikimedia Commons and Flickr are linked, not copied: both allow other sites to show
 * their images (site/src/lib/photos.ts), so the repository stays small. Others, or any photo with
 * --download, are saved next to the procedure as images/step-<n>.<ext>. Either way the step's
 * image fields are filled in. Review the diff before committing.
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";
import { isMap, isSeq, parseDocument } from "yaml";
import { creditLine, linkFor, resolveCandidate } from "./lib/open-media.ts";

const { values: opts } = parseArgs({
  options: {
    procedure: { type: "string" },
    step: { type: "string" },
    from: { type: "string" },
    alt: { type: "string" },
    force: { type: "boolean", default: false },
    download: { type: "boolean", default: false },
  },
});
if (!opts.procedure || !opts.step || !opts.from) {
  console.error('Usage: npm run import-photo -- --procedure <id> --step <n> --from "<Commons file page | Openverse URL>" [--alt "text"] [--force] [--download]');
  process.exit(1);
}

const root = fileURLToPath(new URL("..", import.meta.url));
const dir = join(root, "content/procedures", opts.procedure);
const mdFile = join(dir, "index.md");
if (!existsSync(mdFile)) throw new Error(`No procedure at content/procedures/${opts.procedure}/index.md`);

const src = readFileSync(mdFile, "utf8");
const fm = /^---\r?\n([\s\S]*?)\r?\n---\r?\n/.exec(src);
if (!fm) throw new Error(`${mdFile} has no front matter.`);
const doc = parseDocument(fm[1]);
const steps = doc.get("steps");
const n = Number(opts.step);
if (!isSeq(steps) || !Number.isInteger(n) || n < 1 || n > steps.items.length) {
  throw new Error(`Step must be 1–${isSeq(steps) ? steps.items.length : 0}.`);
}
const step = steps.items[n - 1];
if (!isMap(step)) throw new Error(`Step ${n} is not a map.`);
if (step.get("image") && !opts.force) throw new Error(`Step ${n} already has a photo (${step.get("image")}); pass --force to replace it.`);

const c = await resolveCandidate(opts.from);
console.error(`${c.title} — ${creditLine(c)} — ${c.license}`);

/** Fills in the step's credit fields and writes the procedure back. */
function save(image: string, size: { width?: number; height?: number } = {}) {
  if (!isMap(step)) return;
  step.set("image", image);
  for (const k of ["image_width", "image_height"] as const) {
    const v = size[k === "image_width" ? "width" : "height"];
    if (v) step.set(k, v);
    else step.delete(k);
  }
  step.set("image_alt", opts.alt ?? step.get("image_alt") ?? step.get("title") ?? c.title);
  step.set("image_credit", creditLine(c));
  step.set("image_license", c.license);
  step.set("image_source", c.page);
  writeFileSync(mdFile, src.replace(fm![0], `---\n${doc.toString({ lineWidth: 0, flowCollectionPadding: false })}---\n`));
}

const link = opts.download ? undefined : linkFor(c);
if (link) {
  const old = step.get("image");
  save(link.url, link);
  console.error(`Linked step ${n} to ${link.url}${link.width ? ` (${link.width}×${link.height})` : ""}; nothing is copied into the repository.`);
  if (typeof old === "string" && old.startsWith("./")) console.error(`The step's old photo, ${old}, is no longer used: delete it.`);
  console.error("Run `npm run build:site` to see it on the page.");
  process.exit(0);
}

const res = await fetch(c.download, { headers: { "User-Agent": "cardata-reference-finder/0.1" }, signal: AbortSignal.timeout(60_000) });
if (!res.ok) throw new Error(`Download failed: ${res.status} ${res.statusText}`);
const type = res.headers.get("content-type") ?? "";
const ext = type.includes("png") ? "png" : type.includes("webp") ? "webp" : type.includes("jpeg") || type.includes("jpg") ? "jpg" : undefined;
if (!ext) throw new Error(`Not a JPEG, PNG or WebP image (${type}).`);
const bytes = Buffer.from(await res.arrayBuffer());
if (bytes.length > 15 * 1024 * 1024) throw new Error("Image is over 15 MB; pick a smaller rendition.");

mkdirSync(join(dir, "images"), { recursive: true });
const rel = `./images/step-${n}.${ext}`;
writeFileSync(join(dir, rel), bytes);

save(rel);

console.error(`Saved content/procedures/${opts.procedure}/${rel.slice(2)} (${Math.round(bytes.length / 1024)} KB) and updated step ${n}.`);
console.error("Check the photo, then run `npm run build:site` to see it on the page.");
