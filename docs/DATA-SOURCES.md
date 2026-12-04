# Data sources

Where CarData's data comes from, and on what terms. For contributors' rules on citing outside
sources, see [CONTRIBUTING.md → Using outside sources](../CONTRIBUTING.md#using-outside-sources).

## Live (fetched when you use the site or the MCP server)

| Source | Used for | Terms |
| --- | --- | --- |
| [NHTSA vPIC](https://vpic.nhtsa.dot.gov/api/) `DecodeVinValues` | VIN decoding on `/vin/` and `cardata_decode_vin` | US government work, public domain. No key needed. |
| [NHTSA Recalls API](https://api.nhtsa.gov/recalls/recallsByVehicle) | Recalls on vehicle pages and `cardata_get_recalls` | Public domain |
| [NHTSA Complaints API](https://api.nhtsa.gov/complaints/complaintsByVehicle) | Owner complaints by component, `cardata_get_complaints` | Public domain. These are unverified owner reports. |

The browser calls these APIs directly (they allow cross-origin requests), so the static site
needs no backend.

## At authoring time (scripts)

| Source | Script | Used for | Terms |
| --- | --- | --- | --- |
| [EPA fueleconomy.gov web services](https://www.fueleconomy.gov/feg/ws/) | `scaffold-vehicle` | Engines, transmissions and drive types by model year | Public domain |
| NHTSA vPIC `GetModelsForMakeYear` | `scaffold-vehicle` | NHTSA's spelling of make and model | Public domain |
| [EPA bulk data](https://www.fueleconomy.gov/feg/download.shtml) (`vehicles.csv`) | catalog | The makes and models sold in each model year since 1996 | Public domain |
| [NHTSA products API](https://api.nhtsa.gov/products/vehicle/models?modelYear=2020&make=toyota&issueType=r) | catalog | The model names the recall database uses, by year | Public domain |
| Wikipedia model articles | catalog | Where one generation ends and the next begins, in US model years (cited per model as `wikipedia`) | Facts only; no text copied |
| [Wikimedia Commons API](https://commons.wikimedia.org/w/api.php) | `find-references`, `import-photo` | Openly licensed photos; license read per file from `extmetadata` | Per file: only CC BY, CC BY-SA, CC0 and public domain are imported |
| [Openverse API](https://api.openverse.org/) | `find-references`, `import-photo` | Openly licensed photos from Flickr and others | Per image, as above |

## Cited, not copied

Forums, videos, blogs, manufacturer owner sites and parts makers' instructions are valuable
sources for **facts** and for **links** to photos. See the table in CONTRIBUTING.md:
- Values are recorded in our own words with a `sources` entry.
- Vehicle-specific write-ups and videos are listed as `references` on the vehicle and appear on the
  matching procedure.

## Never copied

Commercial and factory repair information is copyrighted: Haynes, Chilton, AllData, Mitchell
ProDemand, Identifix and OEM service manuals. Recording an individual value with a citation is
fine. Reproducing their text, tables, illustrations, photos or page layouts is not, and neither
is tracing their diagrams.

## Seed content

The first vehicles, procedures, codes and diagrams were written for this project:
- **Procedures** are written for this project and **diagrams** drawn as SVG by hand. Step photos
  are linked from Wikimedia Commons, with credit, license and a link to each file page.
- **Trouble codes** use the standard SAE J2012 code titles. The descriptions, causes and
  diagnostic steps are our own words.
- **Vehicle specs** were entered from general knowledge, without a document open. They are all
  marked `unverified` until someone attaches a source.

Treat every seed torque value and capacity as a lead to check, not a fact.
