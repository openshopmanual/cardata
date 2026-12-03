/**
 * Self-check: starts the built server over stdio, calls every tool as a client would,
 * and exits non-zero on any failure. Needs a site build for data (npm run build:site).
 * Set SMOKE_OFFLINE=1 to skip the live NHTSA tools.
 *   npm run build -w mcp && npm run smoke
 */
import { strict as assert } from "node:assert";
import { Client } from "@modelcontextprotocol/client";
import { getDefaultEnvironment, StdioClientTransport } from "@modelcontextprotocol/client/stdio";

const env: Record<string, string> = { ...getDefaultEnvironment() };
for (const k of ["CARDATA_DATA_DIR", "CARDATA_API_URL"]) if (process.env[k]) env[k] = process.env[k]!;

const client = new Client({ name: "cardata-smoke", version: "1.0.0" });
await client.connect(new StdioClientTransport({ command: "node", args: ["dist/index.js"], env }));

type Call = { isError?: boolean; content: { type: string; text?: string }[]; structuredContent?: unknown };
const text = (r: Call) => r.content.map((c) => c.text ?? "").join("\n");
async function call(name: string, args: Record<string, unknown>): Promise<Call> {
  const r = (await client.callTool({ name, arguments: args })) as Call;
  assert.ok(!r.isError, `${name} failed: ${text(r)}`);
  console.error(`✓ ${name} ${JSON.stringify(args)}`);
  return r;
}

const { tools } = await client.listTools();
assert.deepEqual(
  tools.map((t) => t.name).sort(),
  [
    "cardata_decode_vin",
    "cardata_find_vehicle",
    "cardata_get_complaints",
    "cardata_get_diagram",
    "cardata_get_procedure",
    "cardata_get_recalls",
    "cardata_get_specs",
    "cardata_get_vehicle",
    "cardata_list_procedures",
    "cardata_lookup_code",
    "cardata_search",
  ],
);

const search = await call("cardata_search", { query: "brake pads", response_format: "json" });
const page = search.structuredContent as { results: { type: string; id: string }[] };
assert.ok(page.results.some((r) => r.id === "front-brake-pad-replacement"), "brake search should find the pad procedure");

const found = await call("cardata_find_vehicle", { query: "2018 civic", response_format: "json" });
const vehicles = (found.structuredContent as { vehicles: { id: string }[] }).vehicles;
assert.equal(vehicles[0]?.id, "honda/civic/10th-gen");

const specs = await call("cardata_get_specs", { vehicle_id: "honda/civic/10th-gen", keys: ["oil"], engine: "1.5l-turbo" });
assert.match(text(specs), /3\.7 US qt/);

const f150 = await call("cardata_get_vehicle", { vehicle_id: "ford/f-150/13th-gen", sections: ["specs", "references"] });
assert.match(text(f150), /184 ft-lb/, "cited caliper bracket torque should be present");
assert.match(text(f150), /## References/, "vehicle references should be listed");
await call("cardata_list_procedures", { system: "brakes" });

const proc = await call("cardata_get_procedure", { procedure_id: "wheel-removal-and-installation", vehicle_id: "ford/f-150/13th-gen" });
assert.match(text(proc), /150 ft-lb/, "lug nut torque should be resolved for the F-150");

const brakes = await call("cardata_get_procedure", { procedure_id: "front-brake-pad-replacement", vehicle_id: "honda/civic/10th-gen" });
assert.match(text(brakes), /Photos & video elsewhere/, "vehicle-specific links should be offered");
assert.match(text(brakes), /paulstravelpictures\.com/);
assert.doesNotMatch(text(brakes), /1aauto\.com\/how-to-replace-front-brakes-2015-2020-ford/, "other vehicles' links must not leak in");

const obd = await call("cardata_get_procedure", { procedure_id: "reading-obd2-trouble-codes" });
assert.match(text(obd), /Photo: .*Wikimedia Commons/, "imported photos should carry their credit");

const code = await call("cardata_lookup_code", { code: "p0299", vehicle_id: "ford/f-150/13th-gen" });
assert.match(text(code), /EcoBoost/);
const unknown = await call("cardata_lookup_code", { code: "P1456" });
assert.match(text(unknown), /manufacturer-specific/);

await call("cardata_get_diagram", { diagram_id: "obd2-connector-pinout" });

// Invalid input must come back as a readable tool error
const bad = (await client.callTool({ name: "cardata_get_vehicle", arguments: { vehicle_id: "honda/civc" } })) as Call;
assert.equal(bad.isError, true, "an unknown vehicle id should be a tool error");
assert.match(text(bad), /cardata_find_vehicle/);

if (!process.env.SMOKE_OFFLINE) {
  const vin = await call("cardata_decode_vin", { vin: "2HGFC2F59JH542383" });
  assert.match(text(vin), /honda\/civic\/10th-gen/);
  await call("cardata_get_recalls", { vehicle_id: "toyota/camry/xv70", year: 2020 });
  await call("cardata_get_complaints", { make: "Honda", model: "Civic", year: 2018, recent: 2 });
}

await client.close();
console.error("Smoke test passed");
