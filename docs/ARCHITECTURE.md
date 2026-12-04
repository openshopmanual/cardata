# Architecture and hosting

## The short version

```
content/  (YAML + Markdown + photos, in git)  ──►  site build (Astro)  ──►  static HTML  + /api/v1/*.json + Pagefind index
     ▲                                                                           │                   │
     │ pull requests (reviewed)                                                  ▼                   ▼
 contributors ◄── issue forms / "Edit on GitHub" ◄──────────────────────── readers          MCP server (stdio or remote)
                                                                                  │
                                              NHTSA vPIC / recalls / complaints ◄─┘  (called live from the browser)
```

- **Git is the database.** Every change is reviewed, attributed, revertible and has a history,
  which is the Wikipedia model with pull requests as the moderation queue. CI validates content
  against the schemas, so a broken reference never reaches the site.
- **The site is static.** Astro renders every page at build time. Pagefind builds a client-side
  search index, and live government data is fetched from the browser. No server and no database:
  it hosts free and survives traffic spikes.
- **One build, two audiences.** The same build writes `/api/v1/*.json` (vehicles, procedures,
  codes, diagrams, systems, spec keys). The MCP server reads it locally or from the deployed site,
  so AI assistants and the website always agree.

## Hosting: GitHub Pages now

The manual lives in the public **openshopmanual** organization: `openshopmanual/cardata` is this
repository, served at https://openshopmanual.github.io/cardata/ by
[`.github/workflows/deploy-pages.yml`](../.github/workflows/deploy-pages.yml).
`openshopmanual/.github` holds the organization's profile and default community files (code of
conduct, security policy, contributing basics); this repository keeps its own issue forms because
the site's links and the issue importer depend on their field ids.

Setting it up from scratch:

1. Create the organization in the browser (GitHub has no API for it):
   https://github.com/account/organizations/new, Free plan.
2. `gh repo create openshopmanual/cardata --public --source . --push`
3. The organization's settings are code: [`infra/` in
   openshopmanual/.github](https://github.com/openshopmanual/.github/tree/main/infra) (Pulumi).
   That covers this repository's labels, Pages, the `main` ruleset (pull request, CI's `check`
   job and one approval; admins can bypass), the permission for Actions to open pull requests,
   wiki and projects, and the *New vehicles* project board. Change them there, in a pull
   request. `scripts/setup-github.sh owner/repo` does the same basics for a fork that isn't
   managed that way, and turns on private vulnerability reporting (no Pulumi support yet).
4. The first push to `main` deploys. The workflow sets the site URL, the base path (`/<repo>/`)
   and the repository for "Edit" and issue links.

It costs nothing for a public repository, and the issue forms and pull requests contributors use
are already there. GitHub's published limits for Pages (check current terms): sites up to about
1 GB, and a soft bandwidth limit of about 100 GB per month. Text content will stay tiny for a long
time. **Photos are what will grow**, which is when to move on to the next step.

## When it outgrows Pages

These steps are independent. Take each one when it becomes necessary.

| Need | Option | Notes |
| --- | --- | --- |
| More bandwidth, preview deploys per pull request | **Cloudflare Pages** | Free plan has no bandwidth charge; per-site file count and file size limits apply. Same build command, `site/dist` as output. |
| Photos too big for the repository | **Cloudflare R2** (or any S3-compatible store) behind a CDN | Only contributors' own photos live in the repository: openly licensed photos from Wikimedia Commons and Flickr are linked from those sites (`site/src/lib/photos.ts`), so this may never be needed. If it is: R2's free tier covers a lot of photos, with no egress fees. Keep a manifest in git (`image: r2:procedures/…/step-4.jpg`) and resolve it at build time. Git LFS is the in-GitHub alternative, but its free bandwidth is small. |
| Wiki-style editing without GitHub skills | **Sveltia CMS** or **Decap CMS** at `/admin/`, with the GitHub backend | Forms over the same YAML/Markdown; saves become pull requests ("editorial workflow"). Needs a small OAuth proxy (a free Cloudflare Worker). |
| An MCP endpoint anyone can add by URL | **Remote MCP server** on Cloudflare Workers (free tier) | `createServer()` in `mcp/src/index.ts` already builds the server; mount it with `createMcpHandler(createServer)` from `@modelcontextprotocol/server` behind a Worker that sets `CARDATA_API_URL` to the Pages site. |
| Search beyond a static index (~10k+ pages) | Pagefind still scales well; then Cloudflare **D1** + a search Worker | Not needed until the manual is very large. |
| Accounts, comments, voting on accuracy | A small API (Workers + D1) next to the static site | Keep content in git. Use the database only for social signals ("this worked for me"), never as a second source of truth. |

**Recommendation:** stay on GitHub Pages until the repository nears ~1 GB of photos or traffic
approaches the bandwidth limit, then move hosting to Cloudflare Pages and photos to R2 together.
The CMS and remote MCP are worth doing earlier if non-technical contributors or AI-assistant
users show up.

## Contributions by issue form

Most contributors never touch Git. The site's "add it", "photo wanted", "dead link?" and
"report photo" links open GitHub issue forms with the page, vehicle and spec filled in. Every hour
[`import-issues.yml`](../.github/workflows/import-issues.yml) runs
[`scripts/ingest-issues.ts`](../scripts/ingest-issues.ts) over the open form issues:

```
issue form ──> check the form ──┬─ problems ──> comment "please fix …" + needs-info ──> (contributor edits) ─┐
     ^                          │                                                                         │
     └──────────────────────────┼─────────────────────────────── next hourly run <───────────────────────┘
                                ├─ needs a person (corrections, new vehicles, diagrams) ──> needs-maintainer
                                └─ valid ──> branch import/issue-N ──> site build ──> pull request + CI
                                                                                      └─> maintainer merges ──> issue closes
```

| Form | Becomes |
| --- | --- |
| Add or confirm a spec | A spec entry in the vehicle's file (or a new source on a matching one), `unverified` |
| Add photos | Web-sized JPEGs on the steps (metadata and GPS stripped), credited to the uploader, CC BY-SA 4.0 |
| Add a trouble code | A draft code page, or new symptoms, causes and checks on an existing one |
| Write a procedure | A draft procedure page |
| Report a dead link or photo | The link swapped for a working one or the Internet Archive's copy, removed if neither exists, or the photo taken off its step |

Design points:

- **Nothing merges itself.** The importer only opens pull requests; branch rules require CI and a
  maintainer's approval. Values arrive as `unverified`, pages as `draft`.
- **Small diffs.** Files are edited in place ([`scripts/lib/yaml-edit.ts`](../scripts/lib/yaml-edit.ts)),
  so a pull request shows only the lines that changed.
- **State lives on GitHub.** The importer's comments carry a fingerprint of the issue text, so an
  issue is looked at again only after it is edited. A branch a person has changed is never
  overwritten.
- **Untrusted input stays data.** Issue text never reaches a shell; photos are downloaded only
  from GitHub's own attachment storage and re-encoded.
- **Dead links are found as well as reported.** The monthly link check files a "dead link" issue
  for each broken link, which the importer then fixes the same way.

Pull requests opened with a workflow's token don't trigger other workflows, so the importer
starts CI on its branches itself (`workflow_dispatch`). A GitHub App token would make that
unnecessary if the project ever wants one.

## Content model

```
systems ──< procedures >── applies_to ──> vehicles ──< specs >── spec-keys
   │            │                             │
   │            ├── steps (photo, torque → spec key), tips
   │            └── diagrams                  ├── known_issues ──> codes
   └──────────< diagrams                      └── references (→ procedure)
codes ──> related_procedures, vehicle_notes ──> vehicles
learn ──> related_procedures, related_codes, related_articles
```

- **Learn** (`content/learn/<slug>/index.mdx`) holds "how it works" explainers and beginner
  tutorials. They're MDX, so an article can place an interactive animation (`<RotaryEngine />`)
  or a video (`<YouTube url="…" />`) on its own line. Animations are a pure scene module in
  `site/src/lib/interactive/` (tested with `npm test`) plus a component in
  `site/src/components/interactive/`; see the README there. Videos load nothing from YouTube
  until the reader taps play, and then use youtube-nocookie.com. A tutorial has a `topic`
  (`roadside`, `maintenance` or `checks`) that groups it on the Learn page.
- **Links in content** go from the site root (`[your car's page](/vehicles/)`). A plugin on the
  Markdown processor (`site/src/lib/base-links.mjs`) adds the base path when the site is served
  from one, as on GitHub Pages.

- **The catalog** (`content/catalog/<make>.yaml`) lists every model and generation sold in the
  US since the 1996 model year, with its US model years and the make and model NHTSA's recall
  database files it under. It feeds the Year → Make → Model picker, the VIN lookup and
  `/api/v1/catalog.json`, and each generation without a manual gets a page with live recalls,
  complaints and the general procedures. A generation's id (`toyota/camry/xv40`) is the id its
  manual takes in `content/vehicles/`, so writing the manual replaces that page; a manual's own
  names win over its catalog entry, and the picker offers it for every year of the generation
  even when the manual covers fewer. `see:` lists a vehicle under a name it was also
  sold as (the 2009–2010 Dodge Ram 1500 opens `ram/1500/4th-gen`).
- **Generic procedures** (`applies_to.generic: true`) apply to every vehicle, so their text
  carries no vehicle's values. Those reach them through spec keys (`specs:`, and `torque:` on a
  step) once the reader has chosen a vehicle.
- **My vehicle.** The reader chooses a vehicle in the home page's picker, with "Set as my
  vehicle" on its page or from the VIN decoder; it is kept in the browser's localStorage
  (`site/src/lib/my-vehicle.ts`), and a bar under the masthead names it. On a procedure,
  `ForMyVehicle.astro` fetches `/api/v1/vehicle/<id>.json` (one file per generation page: its spec
  values, its `applies_to.vehicles` notes and its `references`) and adds to the general steps
  that vehicle's specs for the job, the value at each step with a `torque:` key, a note when the
  job may not apply to its drivetrain, and links to write-ups and videos of the job on it. A link
  from a vehicle page adds `?vehicle=<id>`, which shows that vehicle without saving it. The
  pickers read `picker.json` (`pickerRows` in `data.ts`).
- **Drivetrains matter.** `requires` on a spec key or a generic procedure limits it to vehicles
  with a fuel-burning engine (`combustion`), one without a hybrid system (`conventional`), an
  automatic transmission (`automatic`) or a manual one (`manual`), judged from the vehicle's
  engines and transmissions. So an electric car isn't asked for its oil capacity, and a hybrid
  doesn't list the alternator test.
- **Gaps are visible by design.** Missing core specs, steps without photos and codes without
  entries render as "add it" links into pre-filled issue forms.
- **Trust is explicit.** Every value carries `status`, and the MCP server passes it through so an
  assistant can say "unverified, check your manual".

## Code layout

| Path | What |
| --- | --- |
| `site/src/content.config.ts` | Schemas: the contract for `content/` |
| `site/src/lib/data.ts` | Loads collections, joins the catalog with the manuals, cross-reference validation, URL helpers |
| `site/src/pages/api/v1/[name].json.ts` | The JSON API; `api/v1/vehicle/[...id].json.ts` is one file per generation for "My vehicle" |
| `site/src/lib/my-vehicle.ts`, `site/src/lib/vehicle-picker.ts` | The reader's vehicle (browser-only) and the Year → Make → Model picker |
| `site/src/components/interactive/`, `site/src/lib/interactive/` | Learn's interactive animations: components, and their pure, tested scenes |
| `site/public/favicon.svg` | The mark. `npm run icons` makes every icon and the web manifest from it |
| `site/ntfs-ads-guard.mjs` | Local build workaround, see [DEVELOPMENT.md](DEVELOPMENT.md) |
| `mcp/src/` | MCP server: `data.ts` (loading and search), `tools.ts` (11 tools), `format.ts`, `nhtsa.ts` |
| `scripts/` | `scaffold-vehicle`, `find-references`, `import-photo`, `check-links`, `ingest-issues` (the issue importer; converters in `scripts/ingest/`), `make-icons`, `publish-wiki` (docs/ → the GitHub wiki, run by `.github/workflows/wiki.yml`), `setup-github.sh` |
