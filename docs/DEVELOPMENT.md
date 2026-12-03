# Development

Node 22.23.4 or newer (Astro 7's minimum; CI uses Node 24).

```sh
npm install
npm run dev          # site at http://localhost:4321 (Astro 7 runs it as a background daemon: `npx astro dev stop` in site/)
npm run build        # site (+ Pagefind index + JSON API) and MCP server
npm run check        # astro check + tsc for the MCP server and scripts/
npm test             # issue importer, YAML editing, wiki and animation scene tests
npm run icons        # every icon and the web manifest, from site/public/favicon.svg
npm run smoke        # starts the built MCP server and calls every tool (SMOKE_OFFLINE=1 skips NHTSA)
npm run preview      # serve site/dist
```

Workspaces: `site/` (Astro) and `mcp/` (MCP server). Root `scripts/` run with `tsx`.

## Environment variables

| Variable | Used by | Purpose |
| --- | --- | --- |
| `SITE_URL`, `BASE_PATH` | site build | Absolute URLs and sub-path, e.g. `https://you.github.io` and `/cardata`. Set by the Pages workflow. |
| `PUBLIC_GITHUB_REPO`, `PUBLIC_GITHUB_BRANCH` | site build | Target of "Edit on GitHub", history and issue-form links (`owner/repo`). |
| `CARDATA_DATA_DIR` / `CARDATA_API_URL` | MCP server | Where to read `api/v1` from: a folder, or a deployed site's `…/api/v1`. Defaults to `../site/dist/api/v1`. |
| `CARDATA_CACHE_TTL_SECONDS` | MCP server | How long to keep the manual in memory (default 600). |
| `CARDATA_CONTACT` | `find-references`, `import-photo`, `check-links`, `ingest-issues` | Contact URL in the User-Agent, as Wikimedia asks of API clients. CI uses the repository URL. |
| `GH_TOKEN` | `ingest-issues`, `check-links --open-issues` | Token for the GitHub CLI. Locally, `gh auth login` is enough. |

## Checkouts on NTFS under Linux

If the repository lives on an NTFS volume mounted with the `ntfs3` driver's `ads` option
(alternate data streams), `node_modules/astro:content` reads as the stream "content" of the
`node_modules/astro` directory. Vite then resolves Astro's virtual modules (`astro:content`,
`astro:assets`…) as if they were packages on disk. The build fails with errors like:

```
The requested module 'astro:content' does not provide an export named 'defineCollection'
"loadDevToolbarApps" is not exported by "node_modules/astro:toolbar:internal/dist/index.js"
Could not import `/…/node_modules/astro:assets/dist/index.js`
```

[`site/ntfs-ads-guard.mjs`](../site/ntfs-ads-guard.mjs) detects this case: it checks whether
`node_modules/astro:content` exists. When it does, the guard makes `node_modules/<name with ":">`
paths report "not found" and routes `astro:*` ids to Astro's own resolvers. No npm package name
can contain a colon, so nothing real is hidden. On any other filesystem the guard does nothing.

Alternatives, if you'd rather not rely on the guard: mount the volume without `ads`, or keep the
checkout on a Linux filesystem.

## Adding a field to the content

1. Add it to the schema in `site/src/content.config.ts`.
2. If it references other content, validate it in `validate()` in `site/src/lib/data.ts`.
3. Render it (components in `site/src/components/`).
4. Expose it in `site/src/pages/api/v1/[name].json.ts`, then add it to the types in
   `mcp/src/data.ts` and the output in `mcp/src/format.ts`.
5. Document it in CONTRIBUTING.md if contributors will write it.

## The issue importer

`scripts/ingest-issues.ts` turns form issues into pull requests (see
[ARCHITECTURE.md](ARCHITECTURE.md#contributions-by-issue-form)). Run it locally with the GitHub
CLI logged in:

```sh
npm run ingest-issues                          # dry run over open issues not yet handled
npm run ingest-issues -- --issue 12            # dry run for one issue, handled or not
npm run ingest-issues -- --issue 12 --write    # write its changes to the working tree to inspect
npm run ingest-issues -- --apply               # what the hourly workflow does: branches, PRs, comments
```

Each form has a converter in `scripts/ingest/convert/`. A converter reads the parsed form and
returns one outcome: a change (files plus a summary and a review checklist for the pull request),
problems for the contributor to fix, a hand-off to a maintainer, or "nothing to do". Converters
write to an in-memory change set and never to disk, so `scripts/ingest/ingest.test.ts` runs them
against the real `content/` with a fake network.

When you change an issue form, keep its field ids: the site's pre-filled links and the converters
use them. Bump `IMPORTER_VERSION` in `scripts/ingest/index.ts` if open issues should be looked at
again under new rules.
