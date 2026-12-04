/**
 * The importer against the real content/ (read-only: converters write to an in-memory
 * change set) and a fake network.
 */
import assert from "node:assert/strict";
import { join } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import sharp from "sharp";
import { getIn, splitFrontMatter } from "../lib/yaml-edit.ts";
import { Changes, Content } from "./content.ts";
import { checkRequired, loadTemplates, parseBody, renderBody, templateFor } from "./forms.ts";
import { convert } from "./index.ts";
import { parseScope } from "./convert/spec.ts";
import { extractImages, isGithubAttachment } from "./photos.ts";
import { parseSource } from "./sources.ts";
import type { Net, Outcome } from "./types.ts";

const root = fileURLToPath(new URL("../..", import.meta.url));
const templates = loadTemplates(join(root, ".github/ISSUE_TEMPLATE"));
const content = new Content(root);
const UPLOAD = "https://github.com/user-attachments/assets/0f6a8c3e-1111-4222-8333-944455556666";

const photoBytes = (w = 1200, h = 900) =>
  sharp({ create: { width: w, height: h, channels: 3, background: { r: 120, g: 90, b: 60 } } })
    .jpeg()
    .withExif({ IFD0: { Copyright: "test" }, IFD3: { GPSLatitudeRef: "N" } })
    .toBuffer();

function fakeNet(over: Partial<Net> = {}): Net {
  return {
    checkLink: async (url) => ({ url, state: "ok", status: 200, detail: "200" }),
    wayback: async () => undefined,
    download: async () => photoBytes(),
    ...over,
  };
}

async function run(form: string, values: Record<string, string>, opts: { net?: Net; title?: string; body?: string; prepare?: (c: Changes) => void } = {}) {
  const template = templates.get(form)!;
  const body = opts.body ?? renderBody(template, values);
  const issue = { number: 42, title: opts.title ?? `[${form}] test`, body, url: "https://github.com/openshopmanual/cardata/issues/42", author: { login: "tester", id: 1 }, labels: template.labels };
  const changes = new Changes(root);
  opts.prepare?.(changes);
  const outcome = await convert({ issue, template, form: parseBody(body, template), content, changes, net: opts.net ?? fakeNet(), today: "2026-12-03" });
  return { outcome, changes };
}

const asChange = (o: Outcome) => {
  assert.equal(o.kind, "change", JSON.stringify(o));
  return o as Extract<Outcome, { kind: "change" }>;
};
const problems = (o: Outcome) => {
  assert.equal(o.kind, "needs-info", JSON.stringify(o));
  return (o as Extract<Outcome, { kind: "needs-info" }>).problems.join("\n");
};
/** Original lines missing from the new text: in-place edits should only add or replace what they mean to. */
function removedLines(before: string, after: string): string[] {
  const out: string[] = [];
  const rest = after.split("\n");
  let j = 0;
  for (const line of before.split("\n")) {
    const k = rest.indexOf(line, j);
    if (k < 0) out.push(line);
    else j = k + 1;
  }
  return out;
}

// ---------------------------------------------------------------- forms

test("forms: the issue's labels pick the template", () => {
  assert.equal(templateFor(["content", "spec"], templates)?.id, "spec");
  assert.equal(templateFor(["dead-link"], templates)?.id, "dead-link");
  assert.equal(templateFor(["content"], templates), undefined);
});

test("forms: GitHub's body format parses back to field ids, empty answers included", () => {
  const t = templates.get("spec")!;
  const s = parseBody(renderBody(t, { vehicle: "honda/civic/10th-gen", spec_key: "oil.capacity", value: "4.4 qt", source: "Owner's manual p. 566", license: "x" }), t);
  assert.equal(s.values.vehicle, "honda/civic/10th-gen");
  assert.equal(s.values.applies_to, "");
  assert.deepEqual(s.boxes.license, [true]);
  assert.deepEqual(checkRequired(t, s), []);
});

test("forms: missing answers and an unticked license are reported", async () => {
  const { outcome } = await run("spec", { vehicle: "honda/civic/10th-gen", spec_key: "", value: "4.4 qt", source: "x" });
  const p = problems(outcome);
  assert.match(p, /\*\*Spec\*\* is empty/);
  assert.match(p, /Tick the box under \*\*License\*\*/);
});

test("forms: an issue not written with the form says so", async () => {
  const { outcome } = await run("spec", {}, { body: "My oil capacity is 4 quarts" });
  assert.match(problems(outcome), /doesn't follow the/);
});

// ---------------------------------------------------------------- specs

test("spec scope: engines, transmissions and years", () => {
  const civic = content.vehicles.get("honda/civic/10th-gen")!;
  const camry = content.vehicles.get("toyota/camry/xv70")!;
  const f150 = content.vehicles.get("ford/f-150/13th-gen")!;
  const s = parseScope("1.5L turbo, CVT, 2019+", civic);
  assert.equal(s.engine?.id, "1.5l-turbo");
  assert.equal(s.transmission?.id, "cvt");
  assert.deepEqual(s.years, { from: 2019, to: 2021 });
  assert.equal(s.leftover, false);
  assert.equal(parseScope("2.5L", camry).engine?.id, "2.5l-i4");
  assert.equal(parseScope("hybrid only", camry).engine?.id, "2.5l-hybrid");
  assert.equal(parseScope("manual", civic).transmission?.id, "6mt");
  assert.equal(parseScope("automatic", f150).transmission, undefined, "every F-150 here is automatic: no restriction");
  assert.match(parseScope("3.5L", f150).problems.join(), /more than one engine/);
  assert.equal(parseScope("3.5L EcoBoost", f150).engine?.id, "3.5l-ecoboost");
  assert.equal(parseScope("Type R", civic).leftover, true);
  assert.match(parseScope("2024", civic).problems.join(), /outside/);
  assert.equal(parseScope("all", civic).engine, undefined);
});

test("spec: a new value is inserted without touching the rest of the file", async () => {
  const { outcome, changes } = await run("spec", {
    vehicle: "2019 Honda Civic",
    spec_key: "Spark plugs",
    value: "13 ft-lb (18 N·m)",
    applies_to: "1.5L turbo",
    source: "Service manual, section 4-12, page 210",
    license: "x",
  });
  const o = asChange(outcome);
  const file = "content/vehicles/honda/civic/10th-gen.yaml";
  const before = changes.read(file) && new Changes(root).read(file);
  const after = changes.read(file);
  assert.deepEqual(removedLines(before, after), []);
  const specs = getIn(after, ["specs"]) as { key: string; value: string; engine?: string; status: string; sources: { type: string; locator?: string }[] }[];
  const added = specs.find((s) => s.key === "torque.spark-plug")!;
  assert.equal(added.engine, "1.5l-turbo");
  assert.equal(added.status, "unverified");
  assert.equal(added.sources[0].type, "service-manual");
  assert.equal(added.sources[0].locator, "p. 210");
  assert.deepEqual(getIn(after, ["contributors"]), ["tester"]);
  assert.match(o.title, /Spark plugs/);
});

test("spec: confirming a value adds a source and keeps its status", async () => {
  const { outcome, changes } = await run("spec", {
    vehicle: "honda/civic/10th-gen",
    spec_key: "oil.viscosity",
    value: "SAE 0W-20",
    source: "Forum thread https://civicx.example/threads/oil.123/ post #4",
    license: "x",
  });
  const o = asChange(outcome);
  assert.match(o.summary.join(), /Adds a source/);
  const specs = getIn(changes.read("content/vehicles/honda/civic/10th-gen.yaml"), ["specs"]) as { key: string; status: string; sources: { url?: string; type: string; locator?: string }[] }[];
  const s = specs.find((x) => x.key === "oil.viscosity")!;
  assert.equal(s.status, "verified");
  const added = s.sources[s.sources.length - 1];
  assert.equal(added.type, "forum");
  assert.equal(added.locator, "post #4");
});

test("spec: changing a verified value warns the reviewer", async () => {
  const { outcome } = await run("spec", { vehicle: "honda/civic/10th-gen", spec_key: "oil.viscosity", value: "SAE 5W-30", source: "my car", license: "x" });
  assert.match(asChange(outcome).review.join(), /currently|is \*\*verified\*\*/);
});

test("spec: unknown vehicle, unknown key and ambiguous engine are explained", async () => {
  assert.match(problems((await run("spec", { vehicle: "1998 Lada Niva", spec_key: "oil.capacity", value: "3 L", source: "x", license: "x" })).outcome), /isn't in the manual yet/);
  assert.match(problems((await run("spec", { vehicle: "honda/civic/10th-gen", spec_key: "wiper blade length", value: "26 in", source: "x", license: "x" })).outcome), /isn't a spec the manual tracks/);
  assert.match(
    problems((await run("spec", { vehicle: "ford/f-150/13th-gen", spec_key: "oil.capacity", value: "6 qt", applies_to: "3.5L", source: "x", license: "x" })).outcome),
    /3\.5l-ecoboost.*3\.5l-v6|3\.5l-v6.*3\.5l-ecoboost/,
  );
});

test("sources: type, page and title are read from free text", () => {
  const s = parseSource("2019 Civic Owner's Manual, page 566", "2026-12-03");
  assert.deepEqual([s.type, s.locator, s.url, s.title], ["owners-manual", "p. 566", undefined, "2019 Civic Owner's Manual"]);
  const v = parseSource("https://www.youtube.com/watch?v=abc at 3:15", "2026-12-03");
  assert.deepEqual([v.type, v.locator, v.publisher, v.accessed], ["video", "at 3:15", "youtube.com", "2026-12-03"]);
  assert.equal(parseSource("Label under the hood", "2026-12-03").type, "personal-experience");
});

// ---------------------------------------------------------------- photos

test("photos: images and captions come out of the form, and only GitHub uploads are allowed", () => {
  const imgs = extractImages(`![IMG_2041](${UPLOAD})\nStep 4: caliper bolts\n\n<img width="600" alt="drain plug" src="${UPLOAD}2" />`);
  assert.deepEqual(imgs.map((i) => i.caption), ["Step 4: caliper bolts", "drain plug"]);
  assert.ok(isGithubAttachment(UPLOAD));
  assert.ok(!isGithubAttachment("https://imgur.com/abc.jpg"));
  assert.ok(!isGithubAttachment("http://github.com/user-attachments/assets/x"));
});

test("photo: shrinks the upload, strips its metadata and fills in the step", async () => {
  const { outcome, changes } = await run("photo", {
    procedure: "engine-oil-and-filter-change",
    step: "1",
    vehicle: "2017 Honda Civic 1.5L",
    photos: `![IMG_1](${UPLOAD})\nWarming up the engine`,
    license: "x",
  });
  asChange(outcome);
  const img = changes.files.find(([p]) => p.endsWith("images/step-1.jpg"));
  assert.ok(img && Buffer.isBuffer(img[1]));
  const meta = await sharp(img[1] as Buffer).metadata();
  assert.equal(meta.exif, undefined, "EXIF (and GPS) must be stripped");
  const { yaml } = splitFrontMatter(changes.read("content/procedures/engine-oil-and-filter-change/index.md"));
  const step = (getIn(yaml, ["steps", 0]) as Record<string, string>);
  assert.equal(step.image, "./images/step-1.jpg");
  assert.equal(step.image_alt, "Warming up the engine (2017 Honda Civic 1.5L)");
  assert.equal(step.image_credit, "tester / GitHub");
  assert.equal(step.image_license, "CC-BY-SA-4.0");
  assert.equal(step.image_source, "https://github.com/openshopmanual/cardata/issues/42");
  assert.equal(step.photo_query, undefined);
});

test("photo: links to other sites, missing steps and tiny images are refused", async () => {
  assert.match(problems((await run("photo", { procedure: "engine-oil-and-filter-change", step: "1", vehicle: "x", photos: "![a](https://imgur.com/a.jpg)", license: "x" })).outcome), /uploaded into the form/);
  assert.match(problems((await run("photo", { procedure: "engine-oil-and-filter-change", step: "", vehicle: "x", photos: `![a](${UPLOAD})`, license: "x" })).outcome), /Which step/);
  assert.match(problems((await run("photo", { procedure: "engine-oil-and-filter-change", step: "99", vehicle: "x", photos: `![a](${UPLOAD})`, license: "x" })).outcome), /no step 99/);
  const tiny = fakeNet({ download: () => photoBytes(300, 200) });
  assert.match(problems((await run("photo", { procedure: "engine-oil-and-filter-change", step: "1", vehicle: "x", photos: `![a](${UPLOAD})`, license: "x" }, { net: tiny })).outcome), /too small/);
});

// ---------------------------------------------------------------- trouble codes

test("trouble code: a new code becomes a draft page", async () => {
  const { outcome, changes } = await run("trouble-code", {
    code: "p0507",
    meaning: "Idle air control system RPM higher than expected",
    symptoms: "- High idle\n- Idle surges",
    causes: "1. Vacuum leak\n2. Dirty throttle body",
    diagnosis: "Check for vacuum leaks with the engine idling.",
    vehicle_notes: "2016 Honda Civic: watch the PCV hose\nSome random truck: no idea",
    source: "",
    license: "x",
  });
  const o = asChange(outcome);
  const page = getIn(changes.read("content/dtc/P0507.yaml")) as Record<string, unknown>;
  assert.equal(page.code, "P0507");
  assert.equal(page.system, "powertrain");
  assert.equal(page.generic, true);
  assert.equal(page.category, "Speed, idle & inputs");
  assert.deepEqual(page.common_causes, ["Vacuum leak", "Dirty throttle body"]);
  assert.deepEqual(page.vehicle_notes, [{ vehicle: "honda/civic/10th-gen", note: "watch the PCV hose" }]);
  assert.match(o.review.join(), /Some random truck/);
});

test("trouble code: an existing page gets only what's new", async () => {
  const { outcome, changes } = await run("trouble-code", { code: "P0420", symptoms: "- Usually none\n- Sluggish acceleration", license: "x" });
  asChange(outcome);
  const before = new Changes(root).read("content/dtc/P0420.yaml");
  const after = changes.read("content/dtc/P0420.yaml");
  assert.deepEqual(removedLines(before, after), []);
  const symptoms = getIn(after, ["symptoms"]) as string[];
  assert.equal(symptoms.filter((s) => s === "Usually none").length, 1);
  assert.equal(symptoms[symptoms.length - 1], "Sluggish acceleration");
  const again = await run("trouble-code", { code: "P0420", symptoms: "Usually none", license: "x" });
  assert.equal(again.outcome.kind, "close");
});

// ---------------------------------------------------------------- procedures

test("procedure: a write-up becomes a draft page", async () => {
  const { outcome, changes } = await run(
    "procedure",
    {
      system: "Cooling & HVAC",
      vehicle: "",
      summary: "Replace the cabin air filter behind the glovebox.",
      tools_parts: "Flashlight, new cabin filter",
      warnings: "",
      steps: `1. Empty and open the glovebox.\n2. Squeeze the sides to drop it down.\n   ![x](${UPLOAD})\n3. Slide the old filter out and note the airflow arrow.\n4. Fit the new filter and refit the glovebox.`,
      photos: "",
      source: "Done it on my own car three times",
      license: "x",
    },
    { title: "[Procedure] Glovebox cabin filter swap" },
  );
  asChange(outcome);
  // A title no procedure has yet (cabin-air-filter-replacement exists).
  const file = "content/procedures/glovebox-cabin-filter-swap/index.md";
  const fm = getIn(splitFrontMatter(changes.read(file)).yaml) as Record<string, unknown> & { steps: { text: string; image?: string }[] };
  assert.equal(fm.system, "cooling-hvac");
  assert.deepEqual(fm.applies_to, { generic: true });
  assert.equal(fm.steps.length, 4);
  assert.equal(fm.steps[1].text, "Squeeze the sides to drop it down.");
  assert.equal(fm.steps[1].image, "./images/step-2.jpg");
  assert.deepEqual(fm.tools, ["Flashlight", "new cabin filter"]);
  assert.equal(fm.status, "draft");
  assert.equal((fm.sources as { type: string }[])[0].type, "personal-experience");
});

test("procedure: an existing title or a single blob of steps is sent back", async () => {
  const dup = await run("procedure", { system: "maintenance", summary: "x", steps: "1. a\n2. b", license: "x" }, { title: "[Procedure] Engine oil and filter change" });
  assert.match(problems(dup.outcome), /already a procedure/);
  const blob = await run("procedure", { system: "brakes", summary: "x", steps: "Take the wheel off and swap the pads.", license: "x" }, { title: "[Procedure] Rear pads" });
  assert.match(problems(blob.outcome), /only find one step/);
});

// ---------------------------------------------------------------- dead links

const REF = "https://www.paulstravelpictures.com/2016-2019-Honda-Civic-Engine-Oil-Change-Guide";
const CIVIC = "content/vehicles/honda/civic/10th-gen.yaml";
const deadNet = (archive?: string) => fakeNet({ checkLink: async (url) => ({ url, state: "broken", status: 404, detail: "404" }), wayback: async () => archive });

test("dead link: a working replacement is swapped in", async () => {
  const { outcome, changes } = await run("dead-link", { url: REF, problem: "The link is dead (page not found, or the site is gone)", replacement: "https://example.org/civic-oil", reference: CIVIC });
  asChange(outcome);
  const text = changes.read(CIVIC);
  assert.ok(!text.includes(REF));
  assert.ok(text.includes("https://example.org/civic-oil"));
});

test("dead link: gone with no archive → the further-reading entry is removed", async () => {
  const { outcome, changes } = await run("dead-link", { url: REF, problem: "The link is dead (page not found, or the site is gone)" }, { net: deadNet() });
  asChange(outcome);
  const refs = getIn(changes.read(CIVIC), ["references"]) as { url: string }[];
  assert.ok(!refs.some((r) => r.url === REF));
  const before = getIn(new Changes(root).read(CIVIC), ["references"]) as unknown[];
  assert.equal(refs.length, before.length - 1);
});

test("dead link: gone but archived → points at the archive with a note", async () => {
  const archive = "https://web.archive.org/web/2024/https://www.paulstravelpictures.com/x";
  const { outcome, changes } = await run("dead-link", { url: REF, problem: "The link is dead (page not found, or the site is gone)" }, { net: deadNet(archive) });
  asChange(outcome);
  const refs = getIn(changes.read(CIVIC), ["references"]) as { url: string; notes?: string }[];
  const r = refs.find((x) => x.url === archive)!;
  assert.match(r.notes!, /original page/);
});

test("dead link: a link that works is sent back; a blocked one goes to a maintainer", async () => {
  assert.match(problems((await run("dead-link", { url: REF, problem: "The link is dead (page not found, or the site is gone)" })).outcome), /opens for us/);
  const blocked = fakeNet({ checkLink: async (url) => ({ url, state: "blocked", status: 403, detail: "403" }) });
  assert.equal((await run("dead-link", { url: REF, problem: "The link is dead (page not found, or the site is gone)" }, { net: blocked })).outcome.kind, "maintainer");
});

test("dead image: a reported photo is taken off its step", async () => {
  const { outcome, changes } = await run("dead-link", {
    url: "https://commons.wikimedia.org/wiki/Special:FilePath/Kreuzschl%C3%BCssel.jpg?width=1280",
    problem: "The image is wrong, or shows a face or licence plate",
    reference: "procedures/wheel-removal-and-installation#step-2",
  });
  asChange(outcome);
  // A linked photo has no file to delete; only the step changes.
  assert.deepEqual(changes.files.map(([p]) => p), ["content/procedures/wheel-removal-and-installation/index.md"]);
  const step = getIn(splitFrontMatter(changes.read("content/procedures/wheel-removal-and-installation/index.md")).yaml, ["steps", 1]) as Record<string, string>;
  for (const k of ["image", "image_credit", "image_source", "image_width", "image_height"]) assert.equal(step[k], undefined, k);
  assert.equal(step.photo_query, "break the lug nuts loose");
});

test("dead image: a stored photo's file is deleted too", async () => {
  const file = "content/procedures/wheel-removal-and-installation/index.md";
  const { outcome, changes } = await run(
    "dead-link",
    {
      url: "https://openshopmanual.github.io/cardata/_astro/step-2.abc.jpg",
      problem: "The image is wrong, or shows a face or licence plate",
      reference: "procedures/wheel-removal-and-installation#step-2",
    },
    {
      // The same step with a photo stored next to the procedure, as contributors' photos are.
      prepare: (c) => {
        c.write(file, c.read(file).replace(/image: https:\/\/commons\.wikimedia\.org\/wiki\/Special:FilePath\/Kreuzschl%C3%BCssel\.jpg\?width=1280/, "image: ./images/step-2.jpg"));
        c.write("content/procedures/wheel-removal-and-installation/images/step-2.jpg", Buffer.from([0xff, 0xd8, 0xff]));
      },
    },
  );
  asChange(outcome);
  assert.ok(changes.files.some(([p, d]) => p === "content/procedures/wheel-removal-and-installation/images/step-2.jpg" && d === null));
});

test("forms a person must handle go to a maintainer", async () => {
  const { outcome } = await run("correction", { page: "honda/civic/10th-gen", problem: "Lug nut torque is wrong" });
  assert.equal(outcome.kind, "maintainer");
});
