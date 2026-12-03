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

Recommended to start: public repository + GitHub Pages, deployed by
[`.github/workflows/deploy-pages.yml`](../.github/workflows/deploy-pages.yml).

1. Create the repository on GitHub and push.
2. Settings → Pages → Source: **GitHub Actions**.
3. Push to `main`. The workflow sets the site URL, the base path (`/<repo>/`) and the repository
   for "Edit" and issue links.

It costs nothing for a public repository, and the issue forms and pull requests contributors use
are already there. GitHub's published limits for Pages (check current terms): sites up to about
1 GB, and a soft bandwidth limit of about 100 GB per month. Text content will stay tiny for a long
time. **Photos are what will grow**, which is when to move on to the next step.

## When it outgrows Pages

These steps are independent. Take each one when it becomes necessary.

| Need | Option | Notes |
| --- | --- | --- |
| More bandwidth, preview deploys per pull request | **Cloudflare Pages** | Free plan has no bandwidth charge; per-site file count and file size limits apply. Same build command, `site/dist` as output. |
| Photos too big for the repository | **Cloudflare R2** (or any S3-compatible store) behind a CDN | Free tier covers a lot of photos, with no egress fees. Keep a manifest in git (`image: r2:procedures/…/step-4.jpg`) and resolve it at build time. Git LFS is the in-GitHub alternative, but its free bandwidth is small. |
| Wiki-style editing without GitHub skills | **Sveltia CMS** or **Decap CMS** at `/admin/`, with the GitHub backend | Forms over the same YAML/Markdown; saves become pull requests ("editorial workflow"). Needs a small OAuth proxy (a free Cloudflare Worker). |
| An MCP endpoint anyone can add by URL | **Remote MCP server** on Cloudflare Workers (free tier) | `createServer()` in `mcp/src/index.ts` already builds the server; mount it with `createMcpHandler(createServer)` from `@modelcontextprotocol/server` behind a Worker that sets `CARDATA_API_URL` to the Pages site. |
| Search beyond a static index (~10k+ pages) | Pagefind still scales well; then Cloudflare **D1** + a search Worker | Not needed until the manual is very large. |
| Accounts, comments, voting on accuracy | A small API (Workers + D1) next to the static site | Keep content in git. Use the database only for social signals ("this worked for me"), never as a second source of truth. |

**Recommendation:** stay on GitHub Pages until the repository nears ~1 GB of photos or traffic
approaches the bandwidth limit, then move hosting to Cloudflare Pages and photos to R2 together.
The CMS and remote MCP are worth doing earlier if non-technical contributors or AI-assistant
users show up.

## Content model

```
systems ──< procedures >── applies_to ──> vehicles ──< specs >── spec-keys
   │            │                             │
   │            ├── steps (photo, torque → spec key)
   │            └── diagrams                  ├── known_issues ──> codes
   └──────────< diagrams                      └── references (→ procedure)
codes ──> related_procedures, vehicle_notes ──> vehicles
```

- **Generic procedures** (`applies_to.generic: true`) apply to every vehicle. Vehicle-specific
  values reach them through spec keys: a step with `torque: torque.lug-nut` shows each vehicle's
  value, and the "My vehicle" selector filters to one.
- **Gaps are visible by design.** Missing core specs, steps without photos and codes without
  entries render as "add it" links into pre-filled issue forms.
- **Trust is explicit.** Every value carries `status`, and the MCP server passes it through so an
  assistant can say "unverified, check your manual".

## Code layout

| Path | What |
| --- | --- |
| `site/src/content.config.ts` | Schemas: the contract for `content/` |
| `site/src/lib/data.ts` | Loads collections, cross-reference validation, URL helpers |
| `site/src/pages/api/v1/[name].json.ts` | The JSON API |
| `site/ntfs-ads-guard.mjs` | Local build workaround, see [DEVELOPMENT.md](DEVELOPMENT.md) |
| `mcp/src/` | MCP server: `data.ts` (loading and search), `tools.ts` (11 tools), `format.ts`, `nhtsa.ts` |
| `scripts/` | `scaffold-vehicle`, `find-references`, `import-photo`, `check-links` |
