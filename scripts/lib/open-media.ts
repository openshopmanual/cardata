/**
 * Openly licensed photo search and metadata: Wikimedia Commons and Openverse (which indexes
 * Flickr, Wikimedia and museum collections). Only licenses whose material can be copied into the
 * manual are returned; the license is always read from the provider's API, never assumed.
 */

/** Must match REUSABLE_LICENSE in site/src/content.config.ts. */
export const REUSABLE_LICENSE = /^(CC-BY-SA-[1-4]\.[05]|CC-BY-[1-4]\.[05]|CC0-1\.0|PD|PD-US-GOV)$/;

export type Candidate = {
  provider: "Wikimedia Commons" | "Openverse";
  title: string;
  /** Human-readable page for the file, used as image_source. */
  page: string;
  /** What to pass to `npm run import-photo --from`. */
  ref: string;
  /** Image URL to download (a ~1280px rendition where the provider offers one). */
  download: string;
  thumb: string;
  creator: string;
  /** SPDX-style id as used in content: CC-BY-SA-4.0, CC0-1.0, PD… */
  license: string;
  /** Where the original came from, for Openverse results (flickr, wikimedia…). */
  origin?: string;
  width?: number;
  height?: number;
};

/**
 * Wikimedia asks API clients to identify themselves with a way to reach them, and throttles
 * clients that don't. Set CARDATA_CONTACT to a URL or address of your choosing (e.g. your fork).
 */
export const USER_AGENT = `cardata-reference-finder/0.1 (${process.env.CARDATA_CONTACT ?? "open community repair manual"})`;

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

async function getJson<T>(url: string, tries = 4): Promise<T> {
  for (let attempt = 1; ; attempt++) {
    const res = await fetch(url, { headers: { "User-Agent": USER_AGENT, Accept: "application/json" }, signal: AbortSignal.timeout(30_000) });
    if (res.status === 429 && attempt < tries) {
      const wait = Number(res.headers.get("retry-after")) || 5 * 2 ** attempt;
      console.error(`  ${new URL(url).host} asked us to slow down; waiting ${wait}s`);
      await sleep(wait * 1000);
      continue;
    }
    if (res.status === 429) {
      throw new Error(`Rate limited by ${new URL(url).host}. Set CARDATA_CONTACT (see scripts/lib/open-media.ts), wait a few minutes, or narrow the run with --procedure.`);
    }
    if (!res.ok) throw new Error(`${res.status} ${res.statusText} from ${new URL(url).host}`);
    return (await res.json()) as T;
  }
}

const stripHtml = (s = "") =>
  s
    .replace(/<[^>]+>/g, "")
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#0?39;/g, "'")
    .replace(/\s+/g, " ")
    .trim();

/** Commons' extmetadata License value → content license id, or undefined if not reusable. */
export function commonsLicense(license?: string, shortName?: string): string | undefined {
  const l = (license ?? "").toLowerCase();
  const cc = /^cc-(by(?:-sa)?)-(\d\.\d)/.exec(l);
  const id = cc ? `CC-${cc[1].toUpperCase()}-${cc[2]}` : l === "cc0" ? "CC0-1.0" : l === "pd" || /^public domain/i.test(shortName ?? "") ? "PD" : undefined;
  return id && REUSABLE_LICENSE.test(id) ? id : undefined;
}

/** Openverse license + version → content license id, or undefined if not reusable. */
export function openverseLicense(license: string, version?: string): string | undefined {
  const id =
    license === "cc0" ? "CC0-1.0" : license === "pdm" ? "PD" : license === "by" || license === "by-sa" ? `CC-${license.toUpperCase()}-${version ?? "4.0"}` : undefined;
  return id && REUSABLE_LICENSE.test(id) ? id : undefined;
}

type CommonsPage = {
  title: string;
  imageinfo?: {
    url: string;
    thumburl?: string;
    descriptionurl: string;
    width: number;
    height: number;
    mime: string;
    extmetadata?: Record<string, { value: string } | undefined>;
  }[];
};
type CommonsResponse = { query?: { pages?: Record<string, CommonsPage> } };

function fromCommons(p: CommonsPage): Candidate | undefined {
  const ii = p.imageinfo?.[0];
  if (!ii || !/^image\/(jpeg|png|webp)$/.test(ii.mime)) return undefined;
  const meta = ii.extmetadata ?? {};
  const license = commonsLicense(meta.License?.value, meta.LicenseShortName?.value);
  if (!license) return undefined;
  return {
    provider: "Wikimedia Commons",
    title: p.title.replace(/^File:/, "").replace(/\.[a-z]+$/i, ""),
    page: ii.descriptionurl,
    ref: ii.descriptionurl,
    download: ii.thumburl && ii.width > 1280 ? ii.thumburl : ii.url,
    // Wikimedia serves only its standard thumbnail widths (https://w.wiki/GHai); 320 is refused.
    thumb: (ii.thumburl ?? ii.url).replace("/1280px-", "/330px-"),
    creator: stripHtml(meta.Artist?.value) || "Unknown author",
    license,
    width: ii.width,
    height: ii.height,
  };
}

const COMMONS = "https://commons.wikimedia.org/w/api.php";
const commonsInfo = "prop=imageinfo&iiprop=url|extmetadata|size|mime&iiurlwidth=1280&iiextmetadatafilter=License|LicenseShortName|Artist";

export async function searchCommons(query: string, limit = 5): Promise<Candidate[]> {
  const url = `${COMMONS}?action=query&format=json&generator=search&gsrnamespace=6&gsrlimit=${limit * 2}&gsrsearch=${encodeURIComponent(`${query} filetype:bitmap`)}&${commonsInfo}`;
  const r = await getJson<CommonsResponse>(url);
  return Object.values(r.query?.pages ?? {})
    .map(fromCommons)
    .filter((c): c is Candidate => !!c)
    .slice(0, limit);
}

type OpenverseImage = {
  id: string;
  title: string | null;
  url: string;
  thumbnail: string;
  foreign_landing_url: string;
  creator: string | null;
  license: string;
  license_version: string;
  source: string;
  width: number | null;
  height: number | null;
};

function fromOpenverse(i: OpenverseImage): Candidate | undefined {
  const license = openverseLicense(i.license, i.license_version);
  if (!license) return undefined;
  return {
    provider: "Openverse",
    title: i.title ?? "Untitled",
    page: i.foreign_landing_url,
    ref: `https://openverse.org/image/${i.id}`,
    download: i.url,
    thumb: i.thumbnail,
    creator: i.creator ?? "Unknown author",
    license,
    origin: i.source,
    width: i.width ?? undefined,
    height: i.height ?? undefined,
  };
}

export async function searchOpenverse(query: string, limit = 5): Promise<Candidate[]> {
  // Flickr is full of bicycles and drum kits: anchor general photo searches to cars.
  const q = /\b(car|vehicle|automotive|engine|truck)\b/i.test(query) ? query : `${query} car`;
  const url = `https://api.openverse.org/v1/images/?q=${encodeURIComponent(q)}&license=by,by-sa,cc0,pdm&mature=false&page_size=${limit}`;
  const r = await getJson<{ results: OpenverseImage[] }>(url);
  return r.results.map(fromOpenverse).filter((c): c is Candidate => !!c);
}

/**
 * Look up one file by its page URL (a Commons "File:" page, or an Openverse image page or id)
 * and return its verified license and download URL. Throws if it is not reusable.
 */
export async function resolveCandidate(ref: string): Promise<Candidate> {
  const commons = /commons\.wikimedia\.org\/wiki\/(File:[^?#]+)/.exec(ref);
  if (commons) {
    const title = decodeURIComponent(commons[1]).replace(/_/g, " ");
    const r = await getJson<CommonsResponse>(`${COMMONS}?action=query&format=json&titles=${encodeURIComponent(title)}&${commonsInfo}`);
    const page = Object.values(r.query?.pages ?? {})[0];
    if (!page?.imageinfo) throw new Error(`Commons has no file "${title}".`);
    const c = fromCommons(page);
    const lic = page.imageinfo[0].extmetadata?.LicenseShortName?.value ?? "unknown";
    if (!c) throw new Error(`"${title}" is licensed ${lic}, which cannot be copied into the manual. Link it as a reference instead.`);
    return c;
  }
  const ov = /([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})/i.exec(ref);
  if (ov) {
    const i = await getJson<OpenverseImage>(`https://api.openverse.org/v1/images/${ov[1]}/`);
    const c = fromOpenverse(i);
    if (!c) throw new Error(`Openverse image ${ov[1]} is licensed ${i.license} ${i.license_version}, which cannot be copied into the manual. Link it as a reference instead.`);
    return c;
  }
  throw new Error(`Give a Wikimedia Commons file page (https://commons.wikimedia.org/wiki/File:…) or an Openverse image URL/id, got "${ref}".`);
}

/** Attribution line as shown under the photo. */
export const creditLine = (c: Candidate) => `${c.creator} / ${c.provider === "Openverse" && c.origin ? c.origin.replace(/^./, (x) => x.toUpperCase()) : c.provider}`;

/** Width to show linked photos at: plenty for a step figure, small enough to load fast on a phone. */
const LINK_WIDTH = 1280;

/**
 * How to link this photo instead of copying it, if its host allows that (see site/src/lib/photos.ts):
 * Wikimedia Commons files through Special:FilePath, and Flickr's own image URLs. Undefined for
 * anything else, which has to be copied.
 */
export function linkFor(c: Candidate): { url: string; width?: number; height?: number } | undefined {
  let file: string | undefined;
  if (c.provider === "Wikimedia Commons") file = /\/wiki\/File:([^?#]+)/.exec(c.page)?.[1];
  else if (/^https:\/\/upload\.wikimedia\.org\//.test(c.download)) file = c.download.split("/").pop();
  if (file) {
    const shown = c.width ? Math.min(LINK_WIDTH, c.width) : undefined;
    return {
      url: `https://commons.wikimedia.org/wiki/Special:FilePath/${file}${c.width && c.width > LINK_WIDTH ? `?width=${LINK_WIDTH}` : ""}`,
      width: shown,
      height: shown && c.width && c.height ? Math.round((c.height * shown) / c.width) : undefined,
    };
  }
  if (/^https:\/\/live\.staticflickr\.com\//.test(c.download)) return { url: c.download, width: c.width, height: c.height };
  return undefined;
}

/**
 * The image URL and size of a Flickr photo page, from Flickr's oEmbed endpoint. Flickr photos
 * found through Openverse already carry these; this is for a Flickr page cited directly.
 */
export async function flickrImage(page: string): Promise<{ url: string; width?: number; height?: number }> {
  const r = await getJson<{ url?: string; width?: number | string; height?: number | string }>(
    `https://www.flickr.com/services/oembed/?format=json&maxwidth=${LINK_WIDTH}&url=${encodeURIComponent(page)}`,
  );
  if (!r.url) throw new Error(`Flickr has no image for ${page}.`);
  return { url: r.url, width: r.width ? Number(r.width) : undefined, height: r.height ? Number(r.height) : undefined };
}
