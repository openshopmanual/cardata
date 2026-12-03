/**
 * Photos contributors drag into an issue form: find them, download them from GitHub's
 * attachment storage (nowhere else), and turn them into web-sized JPEGs. Re-encoding drops
 * all metadata, including the GPS position phones write into photos.
 */
import sharp from "sharp";

export type Attachment = { url: string; caption: string };

const FILENAME_ALT = /^(image|img|photo|picture|screenshot|untitled|IMG[_-]?\d+.*|DSC.*|PXL.*|\S+\.(jpe?g|png|webp|heic|gif))$/i;

/** Images in Markdown or HTML, each with the text written after it (or before it, if that's the habit). */
export function extractImages(text: string): Attachment[] {
  const found: { url: string; alt: string; start: number; end: number }[] = [];
  for (const m of text.matchAll(/!\[([^\]]*)\]\(\s*<?(\S+?)>?(?:\s+"[^"]*")?\s*\)/g)) found.push({ url: m[2], alt: m[1], start: m.index!, end: m.index! + m[0].length });
  for (const m of text.matchAll(/<img\b[^>]*>/gi)) {
    const src = /\bsrc\s*=\s*["']([^"']+)["']/i.exec(m[0])?.[1];
    if (src) found.push({ url: src, alt: /\balt\s*=\s*["']([^"']*)["']/i.exec(m[0])?.[1] ?? "", start: m.index!, end: m.index! + m[0].length });
  }
  found.sort((a, b) => a.start - b.start);

  const clean = (s: string) =>
    s
      .replace(/<[^>]+>/g, " ")
      .split("\n")
      .map((l) => l.replace(/^[-*•>\s]+/, "").trim())
      .filter(Boolean)
      .join(" ")
      .replace(/\s+/g, " ")
      .slice(0, 200)
      .trim();
  const after = found.map((f, i) => clean(text.slice(f.end, found[i + 1]?.start ?? text.length)));
  const before = found.map((f, i) => clean(text.slice(found[i - 1]?.end ?? 0, f.start)));
  // Captions go either under each photo or over it; pick whichever the contributor used.
  const useBefore = found.length > 0 && !after[after.length - 1] && !!before[0];
  return found.map((f, i) => {
    const caption = (useBefore ? before[i] : after[i]) || (FILENAME_ALT.test(f.alt.trim()) ? "" : f.alt.trim());
    return { url: f.url, caption };
  });
}

/** Only files uploaded to GitHub through the issue form, never an arbitrary address. */
export function isGithubAttachment(url: string): boolean {
  try {
    const u = new URL(url);
    if (u.protocol !== "https:") return false;
    if (u.hostname === "user-images.githubusercontent.com" || u.hostname === "private-user-images.githubusercontent.com") return true;
    return u.hostname === "github.com" && (u.pathname.startsWith("/user-attachments/assets/") || /^\/[^/]+\/[^/]+\/assets\/\d+\//.test(u.pathname));
  } catch {
    return false;
  }
}

export const stepIn = (caption: string) => Number(/\bstep\s*#?\s*(\d{1,2})\b/i.exec(caption)?.[1]) || undefined;

const MAX_DOWNLOAD = 25 * 1024 * 1024;

export async function downloadImage(url: string): Promise<Buffer> {
  if (!isGithubAttachment(url)) throw new Error(`not a file uploaded to GitHub: ${url}`);
  const res = await fetch(url, { redirect: "follow", signal: AbortSignal.timeout(60_000) });
  if (!res.ok) throw new Error(`download failed (${res.status})`);
  const size = Number(res.headers.get("content-length") ?? 0);
  if (size > MAX_DOWNLOAD) throw new Error("file is over 25 MB");
  const bytes = Buffer.from(await res.arrayBuffer());
  if (bytes.length > MAX_DOWNLOAD) throw new Error("file is over 25 MB");
  return bytes;
}

export type WebPhoto = { bytes: Buffer; width: number; height: number };

/** A JPEG at most 1600 px on its long side and about 500 KB, upright, with no metadata. */
/**
 * HEIC, the iPhone's photo format (HEVC inside an ISO "ftyp" container), which sharp's
 * prebuilt libvips can't decode. Phone browsers convert to JPEG when uploading from the camera
 * or photo library; HEIC files mostly come from computers. AVIF uses the same container and
 * decodes fine, so look at the brands, not the container.
 */
export function isHeic(buf: Buffer): boolean {
  if (buf.length < 16 || buf.toString("latin1", 4, 8) !== "ftyp") return false;
  const end = Math.min(buf.readUInt32BE(0), buf.length, 64);
  const brands = [buf.toString("latin1", 8, 12)];
  for (let i = 16; i + 4 <= end; i += 4) brands.push(buf.toString("latin1", i, i + 4)); // skip the minor version at 12
  return brands.some((b) => ["heic", "heix", "heim", "heis", "hevc", "hevx", "hevm", "hevs"].includes(b));
}

export const HEIC_HELP =
  "it's a HEIC photo (the iPhone's format), which can't be converted here. Convert it to JPEG and attach it again: on a Mac, open it in Preview → File → Export → JPEG. To have an iPhone take JPEGs, set Settings → Camera → Formats → Most Compatible";

export async function toWebPhoto(input: Buffer): Promise<WebPhoto> {
  if (isHeic(input)) throw new Error(HEIC_HELP);
  const meta = await sharp(input, { limitInputPixels: 120_000_000 }).metadata();
  if (!meta.format || !["jpeg", "png", "webp", "heif", "avif", "tiff"].includes(meta.format)) throw new Error(`not a photo (${meta.format ?? "unknown format"})`);
  const w = meta.autoOrient?.width ?? meta.width ?? 0;
  const h = meta.autoOrient?.height ?? meta.height ?? 0;
  if (Math.min(w, h) < 480) throw new Error(`too small (${w}×${h}); photos need at least 480 px on the short side`);
  let out: WebPhoto | undefined;
  for (const quality of [82, 72, 62]) {
    const { data, info } = await sharp(input, { limitInputPixels: 120_000_000 })
      .rotate()
      .resize({ width: 1600, height: 1600, fit: "inside", withoutEnlargement: true })
      .jpeg({ quality, mozjpeg: true })
      .toBuffer({ resolveWithObject: true });
    out = { bytes: data, width: info.width, height: info.height };
    if (data.length <= 500 * 1024) break;
  }
  return out!;
}
