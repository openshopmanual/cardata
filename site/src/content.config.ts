/**
 * Content schemas. These are the contract for everything under /content: a pull request
 * whose content does not match them fails `astro build`, so CI rejects it.
 * Cross-references between collections (spec keys, vehicles, engines) are checked in
 * src/lib/data.ts, which also fails the build on a broken reference.
 */
import { defineCollection } from "astro:content";
import { file, glob } from "astro/loaders";
import { z } from "astro/zod";

const CONTENT = "../content";

/** How far a piece of content can be trusted. Shown as a badge everywhere it appears. */
export const STATUS = ["draft", "unverified", "reviewed", "verified"] as const;
const status = z.enum(STATUS).default("draft");

const yearRange = z.object({
  from: z.number().int().min(1886).max(2100),
  /** Omit for a generation still in production. */
  to: z.number().int().min(1886).max(2100).optional(),
});

/**
 * A citation. Pages from forums, videos and other sites are cited and linked, never copied:
 * facts (a torque value, a capacity) may be recorded with the page as their source, but text
 * and photos stay where their authors posted them. See CONTRIBUTING.md → "Using outside sources".
 */
const source = z.object({
  title: z.string(),
  url: z.url().optional(),
  type: z
    .enum([
      "owners-manual",
      "service-manual",
      "tsb",
      "recall",
      "oem-website",
      "parts-catalog",
      "parts-maker",
      "forum",
      "video",
      "article",
      "wiki",
      "personal-experience",
      "other",
    ])
    .default("other"),
  /** Site or organisation, e.g. "f150forum.com", "Toyota Owners", "Wikimedia Commons". */
  publisher: z.string().optional(),
  /** Where in the source: page, section, post number, video timestamp. */
  locator: z.string().optional(),
  /** When the link was last checked; links rot. */
  accessed: z.coerce.date().optional(),
  notes: z.string().optional(),
});
const sources = z.array(source).default([]);

/**
 * Licenses whose material can be copied into the manual (CC BY-SA 4.0). Everything else
 * (all rights reserved, NC, ND) can only be linked as a reference.
 */
export const REUSABLE_LICENSE = /^(CC-BY-SA-[1-4]\.[05]|CC-BY-[1-4]\.[05]|CC0-1\.0|PD|PD-US-GOV)$/;
const reusableLicense = z
  .string()
  .regex(REUSABLE_LICENSE, "use an SPDX-style id of a reusable license: CC-BY-SA-4.0, CC-BY-4.0, CC0-1.0, PD or PD-US-GOV (NC/ND and all-rights-reserved images can only be linked, not copied)");

/**
 * What a vehicle needs to have for a spec key or a generic procedure to apply to it (see vehicleHas
 * in lib/data.ts; the MCP server applies the same rule):
 * - `combustion`: an engine that burns fuel, hybrids included (oil, fuel, engine air filter).
 * - `conventional`: a fuel-burning engine without a hybrid system, so a 12 V starter and an
 *   alternator.
 * - `automatic`: an automatic, CVT or dual-clutch transmission.
 * - `manual`: a manual transmission, so a clutch pedal.
 */
const requires = z.enum(["combustion", "conventional", "automatic", "manual"]);

const appliesTo = z
  .object({
    /** True for procedures that apply to (nearly) any vehicle, e.g. reading OBD-II codes. */
    generic: z.boolean().default(false),
    /** Narrows a generic procedure to the vehicles that have this, e.g. an oil change to `combustion`. */
    requires: requires.optional(),
    vehicles: z
      .array(
        z.object({
          vehicle: z.string().describe("Vehicle id, e.g. toyota/camry/xv70"),
          engines: z.array(z.string()).optional(),
          years: yearRange.optional(),
          notes: z.string().optional(),
        }),
      )
      .default([]),
  })
  .refine((a) => a.generic || a.vehicles.length > 0, {
    message: "applies_to needs `generic: true` or at least one vehicle",
  });

const systems = defineCollection({
  loader: file(`${CONTENT}/systems.yaml`),
  schema: z.object({
    id: z.string(),
    number: z.number().int(),
    title: z.string(),
    summary: z.string(),
  }),
});

const specKeys = defineCollection({
  loader: file(`${CONTENT}/spec-keys.yaml`),
  schema: z.object({
    id: z.string().regex(/^[a-z0-9-]+(\.[a-z0-9-]+)+$/, "spec keys look like group.name"),
    group: z.string(),
    label: z.string(),
    /** Core keys are expected for every vehicle; missing ones are listed as gaps. */
    core: z.boolean().default(false),
    /** Only vehicles that have this can have the key, so it's a gap only for them: no oil on an electric car. */
    requires: requires.optional(),
    description: z.string().optional(),
  }),
});

const vehicles = defineCollection({
  loader: glob({ pattern: "**/*.yaml", base: `${CONTENT}/vehicles` }),
  schema: z.object({
    make: z.string(),
    model: z.string(),
    generation: z.string(),
    generation_name: z.string().optional(),
    years: yearRange,
    body_styles: z.array(z.string()).default([]),
    markets: z.array(z.string()).default([]),
    /** Make/model names as NHTSA spells them, for live recall and complaint lookups. */
    nhtsa: z.object({ make: z.string(), model: z.string() }).optional(),
    engines: z
      .array(
        z.object({
          id: z.string(),
          name: z.string(),
          code: z.string().optional(),
          displacement_l: z.number().positive().optional(),
          cylinders: z.number().int().positive().optional(),
          aspiration: z
            .enum(["naturally-aspirated", "turbocharged", "twin-turbocharged", "supercharged"])
            .optional(),
          fuel: z
            .enum(["gasoline", "diesel", "hybrid", "plug-in-hybrid", "electric", "flex-fuel"])
            .optional(),
          years: yearRange.optional(),
        }),
      )
      .default([]),
    transmissions: z
      .array(
        z.object({
          id: z.string(),
          name: z.string(),
          type: z.enum(["automatic", "manual", "cvt", "ecvt", "dct", "single-speed"]),
        }),
      )
      .default([]),
    specs: z
      .array(
        z.object({
          key: z.string(),
          value: z.string(),
          engine: z.string().optional(),
          transmission: z.string().optional(),
          years: yearRange.optional(),
          notes: z.string().optional(),
          status: z.enum(STATUS).default("unverified"),
          sources,
        }),
      )
      .default([]),
    known_issues: z
      .array(
        z.object({
          title: z.string(),
          summary: z.string(),
          engines: z.array(z.string()).optional(),
          years: yearRange.optional(),
          related_codes: z.array(z.string()).default([]),
          status: z.enum(STATUS).default("unverified"),
          sources,
        }),
      )
      .default([]),
    /**
     * Further reading for this vehicle: owner forums, DIY threads and videos with photos,
     * manufacturer pages. Set `procedure` to show a link on that procedure when this vehicle
     * is selected ("photos and video for your vehicle elsewhere").
     */
    references: z.array(source.extend({ procedure: z.string().optional() })).default([]),
    contributors: z.array(z.string()).default([]),
  }),
});

const procedures = defineCollection({
  loader: glob({
    pattern: "*/index.md",
    base: `${CONTENT}/procedures`,
    generateId: ({ entry }) => entry.split("/")[0],
  }),
  schema: ({ image }) =>
    z.object({
      title: z.string(),
      system: z.string(),
      summary: z.string(),
      applies_to: appliesTo,
      difficulty: z.number().int().min(1).max(5),
      time_minutes: z.number().int().positive().optional(),
      specs: z.array(z.string()).default([]),
      diagrams: z.array(z.string()).default([]),
      tools: z.array(z.string()).default([]),
      parts: z
        .array(
          z.object({
            name: z.string(),
            notes: z.string().optional(),
            part_numbers: z
              .array(z.object({ brand: z.string(), number: z.string(), fits: z.string().optional() }))
              .default([]),
          }),
        )
        .default([]),
      warnings: z.array(z.string()).default([]),
      steps: z
        .array(
          z.object({
            title: z.string().optional(),
            text: z.string(),
            /**
             * The photo: a file next to the procedure (./images/step-4.webp), or a link to an openly
             * licensed photo on a host that allows it (see lib/photos.ts). npm run import-photo links
             * Commons and Flickr photos; contributors' own photos are files.
             */
            image: z.union([z.url(), image()]).optional(),
            /** What the photo shows, for screen readers and when it doesn't load. Required with a photo. */
            image_alt: z.string().optional(),
            /** Size of a linked photo, so the page doesn't jump while it loads. */
            image_width: z.number().int().positive().optional(),
            image_height: z.number().int().positive().optional(),
            /** Photographer or uploader. Required with a photo: a contributor's own photo is credited to them. */
            image_credit: z.string().optional(),
            /** Defaults to the content license (CC-BY-SA-4.0) for contributors' own photos. */
            image_license: reusableLicense.optional(),
            /** File page the photo was imported from, e.g. a Wikimedia Commons file page. */
            image_source: z.url().optional(),
            /** Search words for finding a photo of this step (npm run find-references), e.g. "oil drain plug". */
            photo_query: z.string().optional(),
            callout: z
              .object({ type: z.enum(["warning", "caution", "note", "tip"]), text: z.string() })
              .optional(),
            /** Spec key whose per-vehicle value applies to this step, e.g. torque.lug-nut */
            torque: z.string().optional(),
          }),
        )
        .min(1),
      /**
       * Pro tips: how experienced technicians test or diagnose faster or more surely.
       * - `text`: what to do (for an old trick, what to do instead).
       * - `why`: how it works: the physics or the electronics behind the reading. For an old trick,
       *   why it seems to work, why it misleads and what it does to the vehicle. Required with `avoid`.
       * - `caution`: shown with the tip when it carries a risk of its own.
       * - `avoid: true`: an old trick that does harm or proves nothing.
       * Cite them in `sources`.
       */
      tips: z
        .array(
          z.object({
            title: z.string(),
            text: z.string(),
            why: z.string().optional(),
            caution: z.string().optional(),
            avoid: z.boolean().default(false),
          }),
        )
        .default([]),
      status,
      sources,
      contributors: z.array(z.string()).default([]),
      last_reviewed: z.coerce.date().optional(),
      tags: z.array(z.string()).default([]),
    }),
});

const codes = defineCollection({
  loader: glob({
    pattern: "*.yaml",
    base: `${CONTENT}/dtc`,
    generateId: ({ data }) => String(data.code).toUpperCase(),
  }),
  schema: z.object({
    code: z.string().regex(/^[PBCU][0-3][0-9A-F]{3}$/, "codes look like P0420"),
    title: z.string(),
    system: z.enum(["powertrain", "body", "chassis", "network"]),
    category: z.string(),
    generic: z.boolean(),
    severity: z.enum(["low", "moderate", "high"]),
    summary: z.string(),
    symptoms: z.array(z.string()).default([]),
    common_causes: z.array(z.string()).default([]),
    diagnosis: z.array(z.string()).default([]),
    related_codes: z.array(z.string()).default([]),
    related_procedures: z.array(z.string()).default([]),
    vehicle_notes: z
      .array(z.object({ vehicle: z.string(), engines: z.array(z.string()).optional(), note: z.string() }))
      .default([]),
    status,
    sources,
  }),
});

const diagrams = defineCollection({
  loader: glob({
    pattern: "*/index.yaml",
    base: `${CONTENT}/diagrams`,
    generateId: ({ entry }) => entry.split("/")[0],
  }),
  schema: ({ image }) =>
    z.object({
      title: z.string(),
      type: z.enum([
        "connector-pinout",
        "wiring",
        "exploded-view",
        "cutaway",
        "torque-sequence",
        "belt-routing",
        "vacuum",
        "fuse-box",
        "component-location",
        "other",
      ]),
      system: z.string(),
      applies_to: appliesTo,
      image: image(),
      description: z.string(),
      legend: z.array(z.object({ label: z.string(), description: z.string() })).default([]),
      status,
      credit: z.string(),
      license: reusableLicense,
      /** File page, when the diagram was imported from elsewhere (e.g. Wikimedia Commons). */
      source_url: z.url().optional(),
      sources,
      tags: z.array(z.string()).default([]),
    }),
});

/**
 * The Learn section: "how it works" explainers (usually built around an interactive
 * animation) and beginner tutorials. MDX, so the text can place an animation or a video on its
 * own line: <RotaryEngine /> or <YouTube url="https://www.youtube.com/watch?v=…" title="…" />.
 * The names available are in site/src/components/interactive/index.ts (no import needed).
 * Each article is a folder, content/learn/<slug>/index.mdx, so its images can sit next to it.
 */
const learn = defineCollection({
  loader: glob({
    pattern: "*/index.mdx",
    base: `${CONTENT}/learn`,
    generateId: ({ entry }) => entry.split("/")[0],
  }),
  schema: z.object({
    title: z.string(),
    /**
     * - how-it-works: an explainer, often with an animation.
     * - tutorial: a beginner skill, listed under a `topic`.
     * - in-depth: one system at a technician's level: how it works, how it's tested, how to diagnose it.
     */
    kind: z.enum(["how-it-works", "tutorial", "in-depth"]),
    /**
     * Tutorials only: the group it's listed under on the Learn page.
     * - roadside: roadside and emergency essentials (dead battery, flat tire, oil level, tires).
     * - maintenance: routine DIY jobs (wipers, filters, fluids, fuses).
     * - checks: diagnosis and ownership habits (check engine light, brake pads).
     */
    topic: z.enum(["roadside", "maintenance", "checks"]).optional(),
    /** One or two sentences: shown under the title, in lists and in search results. */
    summary: z.string(),
    system: z.string(),
    related_procedures: z.array(z.string()).default([]),
    related_codes: z.array(z.string()).default([]),
    related_articles: z.array(z.string()).default([]),
    status,
    sources,
    contributors: z.array(z.string()).default([]),
    last_reviewed: z.coerce.date().optional(),
    tags: z.array(z.string()).default([]),
  }),
});

const slug = z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, "lower-case letters, digits and hyphens, e.g. 10th-gen");

/**
 * The make and model NHTSA's recall database files a vehicle under: a model name (the make is the
 * file's `nhtsa_make`), or both when the make differs, e.g. { make: TOYOTA, model: SCION XB }.
 */
const nhtsaName = z.union([z.string(), z.object({ make: z.string(), model: z.string() })]);

/**
 * Every generation of every model sold in the US since the 1996 model year, whether or not it has a
 * manual yet: one file per make, content/catalog/<make>.yaml. It fills the vehicle picker, and each
 * generation without a manual gets a page with its recalls and the general procedures. A
 * generation's id is <make>/<model>/<generation> (file name, model slug, generation slug), the
 * same id its manual has in content/vehicles/.
 */
const catalog = defineCollection({
  loader: glob({ pattern: "*.yaml", base: `${CONTENT}/catalog` }),
  schema: z.object({
    make: z.string(),
    /** Make as NHTSA's recall database spells it. Defaults to the make in capitals. */
    nhtsa_make: z.string().optional(),
    /** Make as EPA fueleconomy.gov spells it, when it differs, e.g. "McLaren Automotive". */
    epa_make: z.string().optional(),
    models: z
      .array(
        z.object({
          name: z.string(),
          /** Defaults to the name in lower case with hyphens: "Silverado 1500" -> silverado-1500. */
          slug: slug.optional(),
          /** NHTSA's spelling, when it differs from `name`. `false`: NHTSA has no recalls file for it. */
          nhtsa: z.union([nhtsaName, z.literal(false)]).optional(),
          /** Wikipedia article the generations and their years were checked against. */
          wikipedia: z.string().optional(),
          /**
           * What EPA fueleconomy.gov model names start with, when not `name`: [Silverado] for the
           * Silverado 1500 ("Silverado 2WD", "Silverado 4WD"…). npm run scaffold-vehicle -- --id uses it.
           */
          epa: z.array(z.string()).optional(),
          generations: z
            .array(
              z.object({
                slug,
                /** e.g. "8th generation (XV70)" */
                name: z.string(),
                /** US model years. Omit `to` for a generation still on sale. */
                years: yearRange,
                /** NHTSA's spelling for this generation only, e.g. after a rename. */
                nhtsa: z.union([nhtsaName, z.literal(false)]).optional(),
                /**
                 * The same vehicle under another make or model name, e.g. the 2009–2010 Dodge Ram 1500
                 * is ram/1500/4th-gen: listed in the picker under this name, opening that page.
                 */
                see: z.string().optional(),
                notes: z.string().optional(),
              }),
            )
            .min(1),
        }),
      )
      .min(1),
  }),
});

export const collections = { systems, specKeys, vehicles, procedures, codes, diagrams, learn, catalog };
