/**
 * Scaffold a vehicle file from public US government data, so contributors start from the
 * real engine/transmission line-up instead of a blank page.
 *
 *   npm run scaffold-vehicle -- --make Honda --model Civic --years 2016-2021 --generation 10th-gen
 *   npm run scaffold-vehicle -- --make Toyota --model Camry --years 2018-2024 --generation xv70 --name "XV70" --write
 *   npm run scaffold-vehicle -- --id toyota/camry/xv40 --write     (names and years from content/catalog/)
 *
 * Sources: EPA fueleconomy.gov (engines, transmissions, drive, fuel) and NHTSA vPIC (the make and
 * model spelling NHTSA uses, for live recall/complaint lookups). Both are public domain.
 * Specs and known issues are left empty: those need a cited source (see CONTRIBUTING.md).
 * Without --write the YAML is printed; with it, written to content/vehicles/<make>/<model>/<generation>.yaml.
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";
import { Document, isMap, isScalar, parse, visit } from "yaml";

const { values: opts } = parseArgs({
  options: {
    id: { type: "string" },
    make: { type: "string" },
    model: { type: "string" },
    years: { type: "string" },
    generation: { type: "string" },
    name: { type: "string" },
    "epa-model": { type: "string", multiple: true },
    write: { type: "boolean", default: false },
    help: { type: "boolean", short: "h", default: false },
  },
});

function usage(msg?: string): never {
  if (msg) console.error(`Error: ${msg}\n`);
  console.error(`Usage: npm run scaffold-vehicle -- --make <Make> --model <Model> --years <from>-<to> --generation <slug> [options]
       npm run scaffold-vehicle -- --id <make>/<model>/<generation> [options]

  --id           A generation from content/catalog/, e.g. toyota/camry/xv40: fills in all of the below

  --make         Make, e.g. Honda
  --model        Model, e.g. Civic (EPA names that start with it are included: "Civic 4Dr", "Civic Si 2Dr"…)
  --years        Model years of the generation, e.g. 2016-2021, or 2022- for a current generation
  --generation   Short id for the file name, e.g. 10th-gen, xv70, 13th-gen
  --name         Display name of the generation, e.g. "10th generation (FC/FK)"
  --epa-model    Only these exact EPA model names (repeatable), when the prefix match picks up too much
  --write        Write the file instead of printing it`);
  process.exit(msg ? 1 : 0);
}

if (opts.help) usage();

const slug = (s: string) => s.toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const root = fileURLToPath(new URL("..", import.meta.url));

/** Make, model, years, names and EPA/NHTSA spellings of a catalog generation (content/catalog/<make>.yaml). */
type CatalogFile = {
  make: string;
  nhtsa_make?: string;
  epa_make?: string;
  models: {
    name: string;
    slug?: string;
    nhtsa?: string | { make: string; model: string } | false;
    epa?: string[];
    generations: { slug: string; name: string; years: { from: number; to?: number }; nhtsa?: string | { make: string; model: string } | false; see?: string }[];
  }[];
};
let catalogPath: string[] | undefined;
let epaMake: string | undefined;
let epaPrefixes: string[] | undefined;
let catalogNhtsa: { make: string; model: string } | false | undefined;
if (opts.id) {
  const [makeSlug, modelSlug, genSlug, ...rest] = opts.id.split("/");
  if (!genSlug || rest.length) usage(`--id looks like toyota/camry/xv40, got "${opts.id}".`);
  const file = join(root, "content", "catalog", `${makeSlug}.yaml`);
  if (!existsSync(file)) usage(`No content/catalog/${makeSlug}.yaml.`);
  const c = parse(readFileSync(file, "utf8")) as CatalogFile;
  const m = c.models.find((x) => (x.slug ?? slug(x.name)) === modelSlug);
  const g = m?.generations.find((x) => x.slug === genSlug);
  if (!m || !g) usage(`content/catalog/${makeSlug}.yaml has no ${opts.id}.`);
  if (g.see) usage(`${opts.id} is the same vehicle as ${g.see}: scaffold that instead.`);
  opts.make ??= c.make;
  opts.model ??= m.name;
  opts.years ??= `${g.years.from}-${g.years.to ?? ""}`;
  opts.generation ??= genSlug;
  opts.name ??= g.name;
  catalogPath = [makeSlug, modelSlug];
  epaMake = c.epa_make;
  epaPrefixes = m.epa;
  const n = g.nhtsa !== undefined ? g.nhtsa : m.nhtsa;
  const nhtsaMake = c.nhtsa_make ?? c.make.toUpperCase();
  catalogNhtsa = n === false ? false : typeof n === "object" ? n : { make: nhtsaMake, model: n ?? m.name };
}
if (!opts.make || !opts.model || !opts.years || !opts.generation) usage("--make, --model, --years and --generation are required.");
const yearMatch = /^(\d{4})-(\d{4})?$/.exec(opts.years);
if (!yearMatch) usage(`--years must look like 2016-2021 or 2022-, got "${opts.years}".`);
const from = Number(yearMatch[1]);
const to = yearMatch[2] ? Number(yearMatch[2]) : undefined;
const thisYear = new Date().getFullYear() + 1;
if (from < 1984 || (to ?? from) < from) usage("EPA data starts in 1984, and --years must run forwards.");
if (!/^[a-z0-9][a-z0-9-]*$/.test(opts.generation)) usage("--generation must be lowercase letters, digits and dashes, e.g. 10th-gen.");

/** Like slug, but keeps dots: "2.5l-turbo", matching the hand-written vehicle files. */
const idOf = (s: string) => s.toLowerCase().replace(/[^a-z0-9.]+/g, "-").replace(/^-|-$/g, "");
const UA = { "User-Agent": "cardata-scaffold", Accept: "application/json" };

async function getJson<T>(url: string): Promise<T | undefined> {
  const res = await fetch(url, { headers: UA, signal: AbortSignal.timeout(20_000) });
  if (res.status === 404) return undefined;
  if (!res.ok) throw new Error(`${res.status} ${res.statusText} from ${url}`);
  const text = await res.text();
  return text ? (JSON.parse(text) as T) : undefined;
}

type Menu = { menuItem?: { text: string; value: string } | { text: string; value: string }[] };
const items = (m?: Menu) => (m?.menuItem ? (Array.isArray(m.menuItem) ? m.menuItem : [m.menuItem]) : []);
const EPA = "https://www.fueleconomy.gov/ws/rest/vehicle";

type EpaVehicle = {
  model: string;
  year: string;
  displ: string;
  cylinders: string;
  trany: string;
  drive: string;
  fuelType1: string;
  fuelType2?: string;
  atvType: string;
  tCharger: string;
  sCharger: string;
  VClass: string;
  eng_dscr: string;
};

const make = opts.make;
const model = opts.model;
/** EPA spells a few makes differently ("McLaren Automotive"); its model names start with these. */
const epaMakeName = epaMake ?? make;
const prefixes = (epaPrefixes ?? [model]).map((p) => p.toLowerCase());
const lastYear = Math.min(to ?? thisYear, thisYear);
const records: EpaVehicle[] = [];
const epaModels = new Set<string>();

for (let year = from; year <= lastYear; year++) {
  const models = items(await getJson<Menu>(`${EPA}/menu/model?year=${year}&make=${encodeURIComponent(epaMakeName)}`)).map((i) => i.value);
  const wanted = opts["epa-model"]?.length
    ? models.filter((m) => opts["epa-model"]!.includes(m))
    : models.filter((m) => prefixes.some((p) => m.toLowerCase() === p || m.toLowerCase().startsWith(`${p} `)));
  for (const m of wanted) {
    epaModels.add(m);
    const options = items(await getJson<Menu>(`${EPA}/menu/options?year=${year}&make=${encodeURIComponent(epaMakeName)}&model=${encodeURIComponent(m)}`));
    for (const o of options) {
      const v = await getJson<EpaVehicle>(`${EPA}/${o.value}`);
      if (v) records.push(v);
    }
  }
  process.stderr.write(`${year}: ${wanted.length ? wanted.join(", ") : "no EPA models"}\n`);
}

if (!records.length) {
  console.error(
    `\nEPA has no "${model}" for ${make} in ${opts.years}. Check the spelling at https://www.fueleconomy.gov/feg/findacar.shtml ` +
      `(make names are as EPA writes them, e.g. "Mercedes-Benz", "MINI"), or pass --epa-model with an exact name.`,
  );
  process.exit(1);
}

// ---- engines: group by displacement, cylinders, induction and fuel
type Engine = {
  id: string;
  name: string;
  displacement_l?: number;
  cylinders?: number;
  aspiration?: string;
  fuel?: string;
  years: { from: number; to?: number };
};
const engines = new Map<string, Engine>();
const fuelOf = (v: EpaVehicle) => {
  const atv = v.atvType.toLowerCase();
  if (atv === "ev") return "electric";
  if (atv === "plug-in hybrid") return "plug-in-hybrid";
  if (atv === "hybrid") return "hybrid";
  if (atv === "ffv" || v.fuelType2 === "E85") return "flex-fuel";
  if (atv === "diesel" || /diesel/i.test(v.fuelType1)) return "diesel";
  return "gasoline";
};
for (const v of records) {
  const displ = Number(v.displ) || undefined;
  const cyl = Number(v.cylinders) || undefined;
  const fuel = fuelOf(v);
  const aspiration = v.tCharger === "T" ? "turbocharged" : v.sCharger === "S" ? "supercharged" : fuel === "electric" ? undefined : "naturally-aspirated";
  const layout = cyl ? (cyl <= 4 ? `I${cyl}` : cyl === 5 || cyl === 3 ? `I${cyl}` : `V${cyl}`) : "";
  const tags = [aspiration === "turbocharged" ? "Turbo" : aspiration === "supercharged" ? "Supercharged" : "", fuel === "hybrid" ? "Hybrid" : fuel === "plug-in-hybrid" ? "Plug-in Hybrid" : fuel === "diesel" ? "Diesel" : ""].filter(Boolean);
  const name = fuel === "electric" ? "Electric motor" : [`${displ?.toFixed(1)}L`, layout, ...tags].filter(Boolean).join(" ");
  const id = idOf(fuel === "electric" ? "electric" : [`${displ?.toFixed(1)}l`, aspiration === "naturally-aspirated" ? layout : "", ...tags].filter(Boolean).join(" "));
  const year = Number(v.year);
  const e = engines.get(id);
  if (e) {
    e.years.from = Math.min(e.years.from, year);
    e.years.to = Math.max(e.years.to ?? year, year);
  } else {
    engines.set(id, {
      id,
      name,
      ...(displ ? { displacement_l: displ } : {}),
      ...(cyl ? { cylinders: cyl } : {}),
      ...(aspiration ? { aspiration } : {}),
      fuel,
      years: { from: year, to: year },
    });
  }
}

// ---- transmissions
const transmissions = new Map<string, { id: string; name: string; type: string }>();
for (const v of records) {
  const t = v.trany;
  // EPA writes e.g. "Manual 6-spd", "Automatic (S6)", "Automatic (AM-S7)", "Automatic (AV-S7)", "Automatic (A1)"
  const m = /(\d+)-spd|\((?:A|S|AM|AM-S|AV-S)(\d+)\)/i.exec(t);
  const speeds = m?.[1] ?? m?.[2];
  let type = /^man/i.test(t) ? "manual" : "automatic";
  if (/variable gear|\(AV|CVT/i.test(t)) type = fuelOf(v) === "hybrid" || fuelOf(v) === "plug-in-hybrid" ? "ecvt" : "cvt";
  else if (/\(AM/i.test(t)) type = "dct";
  if (/\(A1\)|1-spd/i.test(t) || fuelOf(v) === "electric") type = "single-speed";
  const name =
    type === "cvt" ? "CVT" : type === "ecvt" ? "eCVT (hybrid)" : type === "single-speed" ? "Single-speed" : `${speeds ? `${speeds}-speed ` : ""}${type === "dct" ? "dual-clutch" : type}`;
  const id = slug(type === "cvt" || type === "ecvt" || type === "single-speed" ? type : `${speeds ?? ""}${type === "manual" ? "mt" : type === "dct" ? "dct" : "at"}`);
  transmissions.set(id, { id, name, type });
}

// ---- NHTSA spelling, for recalls and complaints
type VpicModels = { Results: { Make_Name: string; Model_Name: string }[] };
const vpic = await getJson<VpicModels>(
  `https://vpic.nhtsa.dot.gov/api/vehicles/GetModelsForMakeYear/make/${encodeURIComponent(make)}/modelyear/${from}?format=json`,
);
const nhtsaHit = vpic?.Results.find((r) => r.Model_Name.toLowerCase() === model.toLowerCase());
if (!nhtsaHit && !catalogNhtsa) console.error(`Note: NHTSA vPIC has no model named exactly "${model}" for ${make} ${from}; check the nhtsa: block by hand.`);

const bodies = [...new Set(records.map((r) => r.VClass))].sort();
const sortYears = (a: Engine, b: Engine) => (a.displacement_l ?? 99) - (b.displacement_l ?? 99) || a.years.from - b.years.from;
const doc = {
  make,
  model,
  generation: opts.generation,
  ...(opts.name ? { generation_name: opts.name } : {}),
  years: to ? { from, to } : { from },
  body_styles: [],
  // The catalog's spelling is the recall database's own; vPIC's is the next best guess.
  ...(catalogNhtsa === false ? {} : { nhtsa: catalogNhtsa ?? { make: nhtsaHit?.Make_Name ?? make.toUpperCase(), model: nhtsaHit?.Model_Name ?? model } }),
  engines: [...engines.values()].sort(sortYears).map((e) => ({
    ...e,
    years: e.years.from === from && (e.years.to === lastYear || e.years.to === to) ? undefined : e.years,
  })),
  transmissions: [...transmissions.values()],
  specs: [],
  known_issues: [],
};

const header = `# Scaffolded ${new Date().toISOString().slice(0, 10)} from EPA fueleconomy.gov (${[...epaModels].join(", ")}) and NHTSA vPIC.
# EPA classes seen: ${bodies.join(", ")}.
# Fill in body_styles, engine codes and names, then add specs with a source each — see CONTRIBUTING.md. Check engine years: EPA lists what was certified, by model year.
`;
const out = new Document(JSON.parse(JSON.stringify(doc)));
visit(out, {
  Pair(_, pair) {
    if (isScalar(pair.key) && (pair.key.value === "years" || pair.key.value === "nhtsa") && isMap(pair.value)) pair.value.flow = true;
  },
});
const yaml = header + out.toString({ lineWidth: 0, flowCollectionPadding: true });

if (!opts.write) {
  process.stdout.write(yaml);
} else {
  const [makeDir, modelDir] = catalogPath ?? [slug(make), slug(model)];
  const file = join(root, "content", "vehicles", makeDir, modelDir, `${opts.generation}.yaml`);
  if (existsSync(file)) {
    console.error(`${file} already exists; not overwriting. Print without --write and merge by hand.`);
    process.exit(1);
  }
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, yaml);
  console.error(`Wrote ${file.slice(root.length)}`);
}
