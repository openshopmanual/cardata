# CarData — the open shop manual

A repair manual for real cars that anyone can read and anyone can improve. The look is the old
Haynes and Chilton books, with search, photos for every step, and your own vehicle's numbers
filled in.

- **Procedures** with step-by-step photos, tools, parts, safety warnings and the torque values
  that apply. Pick "My vehicle" and the specs fill in.
- **Vehicles**: fluids, capacities, torque specs, wheel and tire data, known issues, links to
  owner write-ups, plus live NHTSA recalls and complaints.
- **Every vehicle since 1996**: each make, model and generation sold in the US is in the vehicle
  picker. One without a manual yet has a page with its recalls, owner complaints and the general
  procedures, and a link to start its manual.
- **Trouble codes**: what an OBD-II code means, what usually causes it, and how to check before
  buying parts.
- **Diagrams**: connector pinouts, torque sequences, cutaways (original SVG).
- **VIN lookup**: decode a VIN and jump to the right manual.
- **Gaps are visible.** A missing spec or photo shows as an "add it" link that opens a pre-filled
  form, like a red link on Wikipedia.
- **Every value carries a trust level** (draft / unverified / reviewed / verified) and its
  sources.
- **MCP server**: AI assistants can query the manual. See [mcp/README.md](mcp/README.md).

## How it works

All content is YAML and Markdown in [`content/`](content/), kept in git. Pull requests are the
edit and review process. An Astro build turns it into a static site with a Pagefind search
index and a JSON API at `/api/v1/`. The MCP server reads that API. It is hosted free on GitHub
Pages at https://openshopmanual.github.io/cardata/. See [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md)
for the design and the hosting path beyond Pages.

## Quick start

```sh
npm install
npm run dev            # http://localhost:4321
npm run build          # site + search index + JSON API + MCP server
npm run smoke          # exercise every MCP tool against the build
npm test               # issue importer tests
```

Useful scripts:

| Command | Does |
| --- | --- |
| `npm run scaffold-vehicle -- --make Honda --model Civic --years 2016-2021 --generation 10th-gen` | Start a vehicle file from EPA and NHTSA data |
| `npm run find-references` | Worksheet of gaps: openly licensed photo candidates and research links |
| `npm run import-photo -- --procedure <id> --step <n> --from <Commons/Openverse URL>` | Add an openly licensed photo with its credit: linked from Commons or Flickr, copied from elsewhere (`--download` to always copy) |
| `npm run check-links` | Check every cited source and reference (monthly in CI, which files an issue per dead link) |
| `npm run ingest-issues` | Turn issues opened with the site's forms into pull requests (hourly in CI; dry run by default) |

## Contributing

Read [CONTRIBUTING.md](CONTRIBUTING.md). In short:
- Use the pre-filled forms on the site: within the hour each one is checked and turned into a
  pull request, or answered with what to fix. Or edit the files directly.
- Cite where values come from.
- Link outside photos and threads; copy only openly licensed material.

The Civic and Camry fluids, capacities, fuel and lug nut torque are **verified** against the
manufacturers' owner's manuals, with page numbers. The F-150 seed specs and the brake and wheel
specs are still **unverified**. Checking them against an owner's manual or service information
is the most useful first contribution.

## Safety

This is a community manual. Values can be wrong. Confirm torque values, capacities and fluid
types against your owner's manual or factory service information, support vehicles on jack
stands, and stop when you're unsure.

## License

Content: [CC BY-SA 4.0](LICENSE-CONTENT.md). Code: [MIT](LICENSE). Live data from NHTSA and EPA
is public domain.
