# cardata-mcp-server

An MCP server for the [CarData](../README.md) open repair manual. It lets an AI assistant:
- search procedures, specs, trouble codes and diagrams;
- fill in torque values and capacities for a specific vehicle and engine;
- decode VINs and pull live NHTSA recalls and owner complaints.

Every answer carries the entry's trust status (draft / unverified / reviewed / verified), its
sources, and links to outside write-ups and videos, so the assistant can say how far to trust a
value and where to see photos.

## Tools

| Tool | What it does |
| --- | --- |
| `cardata_search` | Full-text search across procedures, codes, vehicles and diagrams; optional vehicle and chapter filters; paginated |
| `cardata_find_vehicle` | Year/make/model (or free text) → `vehicle_id` and engine ids |
| `cardata_get_vehicle` | Engines, transmissions, specs, procedures by chapter, known issues, diagrams, references |
| `cardata_get_specs` | Spec values by key or prefix (`oil`, `torque.lug-nut`), optionally for one engine; lists undocumented ones |
| `cardata_list_procedures` | Procedures by chapter, optionally only those for a vehicle |
| `cardata_get_procedure` | Warnings, tools, parts, steps with photos, this vehicle's values, sources and vehicle-specific links |
| `cardata_lookup_code` | OBD-II code meaning, causes, diagnosis, vehicle notes; structural decode for codes without an entry |
| `cardata_get_diagram` | Diagram image URL, description and key |
| `cardata_decode_vin` | NHTSA vPIC decode + match to the manual and the likely engine *(live)* |
| `cardata_get_recalls` | NHTSA recalls for a model year *(live)* |
| `cardata_get_complaints` | NHTSA complaints counted by component, plus recent summaries *(live)* |

All tools are read-only. The last three call NHTSA, so they are marked as open-world.

## Setup

Build it from the repository:

```sh
npm install
npm run build          # builds the site (which produces the data) and this server
npm run smoke          # optional self-test
```

**Claude Code**

```sh
claude mcp add cardata -- node /absolute/path/to/cardata/mcp/dist/index.js
```

**Claude Desktop and other clients** (`mcpServers` config):

```json
{
  "mcpServers": {
    "cardata": {
      "command": "node",
      "args": ["/absolute/path/to/cardata/mcp/dist/index.js"],
      "env": { "CARDATA_API_URL": "https://openshopmanual.github.io/cardata/api/v1" }
    }
  }
}
```

## Where the data comes from

The server reads the JSON API that the site build writes. It uses the first of these that is set:

1. `CARDATA_DATA_DIR`: a folder containing `manifest.json`, `vehicles.json`, …
2. `CARDATA_API_URL`: a deployed site's API, e.g. `https://openshopmanual.github.io/cardata/api/v1`. This
   always serves the latest reviewed content without a local build.
3. `../site/dist/api/v1` in a repository checkout.

The data is cached in memory for `CARDATA_CACHE_TTL_SECONDS` (default 600).

## Remote deployment

`createServer()` in `src/index.ts` is a factory, so the same server can run over Streamable HTTP.
For example, it can run on a Cloudflare Worker by mounting `createMcpHandler(createServer)` from
`@modelcontextprotocol/server` with `CARDATA_API_URL` set. See
[docs/ARCHITECTURE.md](../docs/ARCHITECTURE.md).
