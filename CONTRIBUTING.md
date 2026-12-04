# Contributing to CarData

CarData is a repair manual anyone can improve, like Wikipedia. Everything you see on the site is
a plain text file in [`content/`](content/). A change is a pull request, and a maintainer reviews
it before it goes live.

## The quick way: no Git needed

Every page has links that open a pre-filled GitHub form:

| On the site | Opens |
| --- | --- |
| **add it** next to a missing spec | [Add or confirm a spec](.github/ISSUE_TEMPLATE/spec.yml) |
| **Photo wanted** on a step | [Add photos to a procedure](.github/ISSUE_TEMPLATE/photo.yml) |
| **Suggest a correction** at the bottom of a page | [Report a mistake](.github/ISSUE_TEMPLATE/correction.yml) |
| **write a procedure** in a vehicle's chapter list | [Write a procedure](.github/ISSUE_TEMPLATE/procedure.yml) |
| a red code chip | [Add a trouble code](.github/ISSUE_TEMPLATE/trouble-code.yml) |
| **Start this vehicle** after a VIN decode | [Add a vehicle](.github/ISSUE_TEMPLATE/new-vehicle.yml) |
| **dead link?** after a source, **Report photo** under a step photo | [Report a dead link or image](.github/ISSUE_TEMPLATE/dead-link.yml) |

Fill it in and drag your photos into the form. Then:

1. Within the hour, the importer checks the form. If something is missing or unclear (a vehicle
   the manual doesn't cover yet, an engine it can't tell apart, a photo without a step number),
   it comments with what to fix. Edit the issue and it checks again.
2. Once it's complete, the importer opens a pull request with the change and credits you as
   co-author. Specs, procedures, codes, photos and dead links are imported this way;
   corrections, new vehicles and diagrams go to a maintainer.
3. A maintainer reviews the pull request and merges it, which closes your issue.

Photos are resized and their metadata, including any GPS location, is removed.

## The direct way: edit the files

**Edit the source on GitHub** at the bottom of each page opens the right file in GitHub's editor.
GitHub forks the repository and opens a pull request for you. To work locally instead:

```sh
npm install
npm run dev            # http://localhost:4321, reloads as you edit content/
npm run build          # what CI runs: validates every file
```

### Where things live

| Content | File |
| --- | --- |
| Vehicle (engines, specs, known issues, references) | `content/vehicles/<make>/<model>/<generation>.yaml` |
| Every model and generation sold in the US since 1996, manual or not (the vehicle picker) | `content/catalog/<make>.yaml` |
| Procedure (steps, tools, parts, photos) | `content/procedures/<id>/index.md` with photos in `content/procedures/<id>/images/` |
| Trouble code | `content/dtc/<CODE>.yaml` |
| Diagram | `content/diagrams/<id>/index.yaml` + `diagram.svg` |
| Chapters and spec names | `content/systems.yaml`, `content/spec-keys.yaml` |

The schemas in [`site/src/content.config.ts`](site/src/content.config.ts) define every field. A
typo in a spec key, an unknown engine id or a missing license fails the build and names the file,
so CI catches it before review.

### A new vehicle

Every generation sold in the US since the 1996 model year is already listed in
`content/catalog/<make>.yaml`, and has a page with its recalls and the general procedures. Start
its manual from that entry and public EPA and NHTSA data rather than a blank file:

```sh
npm run scaffold-vehicle -- --id mazda/cx-5/2nd-gen --write
```

The id is the one in the vehicle page's address. For a vehicle the catalog doesn't list, add it
there first, or name everything yourself:

```sh
npm run scaffold-vehicle -- --make Mazda --model CX-5 --years 2017-2024 --generation kf --name "2nd generation (KF)" --write
```

This fills in the engines, transmissions and the names NHTSA uses for recall and complaint
lookups. You add the body styles, engine codes, specs and known issues.

### A spec value

```yaml
specs:
  - key: torque.lug-nut            # from content/spec-keys.yaml
    value: 80 ft-lb (108 N·m)      # both unit systems where you can
    engine: 1.5l-turbo             # only if it differs by engine or transmission
    status: verified
    sources:
      - title: 2019 Civic Sedan Owner's Manual
        type: owners-manual
        locator: "Specifications, p. 581"
```

## Trust levels

Every spec, procedure, code and diagram carries a status, shown as a badge on the site and
passed on by the MCP server:

| Status | Meaning |
| --- | --- |
| `draft` | Written, not yet read by a second contributor. |
| `unverified` | Not yet confirmed against a primary source. It may cite a forum post or a video. |
| `reviewed` | Checked by at least one other contributor. |
| `verified` | Backed by a cited primary source: the owner's manual or factory service information. |

Only mark something `verified` when you have the primary source in front of you. A value that
agrees across three forum threads is still `unverified`, but it is a well-supported one. The
build enforces this: a `verified` spec needs a source of type `owners-manual`, `service-manual` or
`tsb` with a `locator` (the page or section). A vehicle's known issue can also be `verified` by a
`recall`: the maker's own defect report filed with NHTSA, which names the problem and the fix.

Owner's manuals are the easiest primary source. Most makers publish them free:

| Make | Where |
| --- | --- |
| Honda / Acura | [owners.honda.com](https://owners.honda.com) (PDFs are served from `techinfo.honda.com`) |
| Toyota / Lexus | [toyota.com/owners](https://www.toyota.com/owners/warranty-owners-manuals/) (PDFs from `assets.sipb.toyota.com`) |
| Ford / Lincoln | [ford.com owner manuals](https://www.ford.com/support/owner-manuals/) (PDFs from `fordservicecontent.com`, which refuses scripts: download in a browser) |

Owner's manuals cover fluids, capacities, fuel, tire pressures and lug nut torque. Brake caliper
torques, most drain plug torques and anything deeper are in service information, which is usually
paid. Check the year you cite: values do change mid-generation. The 2024 Camry's 2.5L takes less
oil than the 2018–2023 cars, for example. When a value holds for several years, say which manuals you
checked in the source's `notes`.

## Using outside sources

Filling gaps from forums, videos, manufacturer sites and other public places is encouraged, as
long as we **cite and link** what other people made and **copy only** what is openly licensed.

| You found… | You may | Record it as |
| --- | --- | --- |
| A fact (torque value, capacity, fluid type, bolt size) in a forum post, video, owner's manual or TSB | Write the value in your own words and cite the page | a `sources` entry on the spec, with `type`, `publisher`, `locator` and `url` |
| A forum thread or video with good photos of a job on a specific vehicle | **Link** to it | a `references` entry on the vehicle, with `procedure:` set, so it appears on that procedure for that vehicle |
| A photo on Wikimedia Commons, or on Flickr under CC BY, CC BY-SA, CC0 or public domain | **Link** it, with credit: both sites allow other sites to show their photos, so nothing is copied into the repository | `npm run import-photo` (below), which links it and records `image_credit`, `image_license` and `image_source`. Use `--download` to copy it instead |
| An openly licensed photo from anywhere else (a museum collection on Openverse, say) | **Copy** it, with credit | `npm run import-photo`, which copies it next to the procedure |
| A Wikipedia article | Adapt its text with attribution (it is CC BY-SA, like ours) | a `sources` entry with `type: wiki` |
| A photo in a forum post, on a blog, in a video or on a manufacturer site | Link it only, unless the author agrees to license it under CC BY-SA 4.0 (put their written OK in the pull request) | a `references` entry |
| Anything from Haynes, Chilton, AllData, Mitchell, Identifix or a factory service manual | Cite an individual value. Don't copy text, tables, illustrations or photos, and don't trace diagrams. | a `sources` entry with `type: service-manual` |
| A site that republishes factory service manuals or repair databases without the maker's permission | Nothing: don't cite or link it, even for an unverified value. Find the value somewhere else, or leave the gap | — |

Example vehicle reference:

```yaml
references:
  - title: "DIY: front pads and rotors, with photos"
    url: https://www.example-forum.com/threads/12345
    publisher: example-forum.com
    type: forum
    procedure: front-brake-pad-replacement
    accessed: 2026-12-03
    notes: Shows the 14 mm guide pin bolts and the bracket bolts.
```

Give every reference a `publisher`: the site, forum member or YouTube channel whose work it is.
A reader who has chosen that vehicle sees it on the procedure, under "Photos & video of this job
on your vehicle".

### Finding openly licensed photos and leads

```sh
npm run build:site
npm run find-references                 # whole manual
npm run find-references -- --procedure front-brake-pad-replacement --per-step 4
```

This writes `reports/references.md`, a worksheet with three parts:

- **Photo candidates** for every step without a photo. They come from Wikimedia Commons and
  Openverse, and each license has been checked through the provider's API.
- **Search links** for each missing core spec.
- **Search links** for vehicle-specific write-ups and videos.

Look at each candidate before using it. Search results are often irrelevant or low quality, and a
blurry photo is worse than none. To bring one in:

```sh
npm run import-photo -- --procedure reading-obd2-trouble-codes --step 1 \
  --from "https://commons.wikimedia.org/wiki/File:Obd_classe_a.jpg" --alt "OBD-II connector under the dash"
```

The command reads the license from the provider and refuses NC, ND and all-rights-reserved
images. It then saves the file and fills in the credit fields. If a step's title makes a poor
search, set `photo_query:` on the step, e.g. `photo_query: oil drain plug`.

Before opening a pull request with new references, `npm run check-links` confirms they resolve.
For YouTube it also prints each video's real title and channel.

Wikimedia throttles anonymous scripts. Set `CARDATA_CONTACT` to a URL or address of your choice
(your fork, say) so its API can identify the client.

## Photos you take

- Take them from where your hands would be, well lit, with the part in focus. Pointing at the bolt
  helps.
- Leave out faces and licence plates.
- JPEG, around 1600 px on the long side. The site makes smaller copies itself.
- By adding them you license them under CC BY-SA 4.0. Your name goes in `contributors`.
- Every photo on a step needs `image_alt`, a few words on what it shows ("Socket on the lower guide
  pin bolt"), and `image_credit`, who took it. The issue importer fills both in; the build fails
  without them.

## Writing style

- Steps are short and imperative: "Remove the two 14 mm guide pin bolts."
- Give every value in both unit systems: `80 ft-lb (108 N·m)`, `4.4 US qt (4.2 L)`.
- Put anything that can hurt someone or damage the car in `warnings` or a `callout`, not in the
  middle of a paragraph.
- A generic procedure gives no vehicle's values. Torques, capacities and fluid types go in spec
  keys (`specs:`, and `torque:` on the step that needs one), and the page shows the reader's own
  vehicle's value there. Notes for one vehicle go in its `applies_to.vehicles` entry.
- Pro tips (`tips:`) are what experienced technicians do to test faster or more surely. Say how it
  works in `why`, the physics or electronics behind the reading, and put any risk of its own in
  `caution`. An old trick that does harm or proves nothing gets `avoid: true`, with why it
  misleads in `why` and what to do instead in `text`. Cite them in `sources`.

## Licenses

Content in `content/` is [CC BY-SA 4.0](LICENSE-CONTENT.md) and code is [MIT](LICENSE). By
contributing you agree to license your work under those terms.
