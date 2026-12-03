/**
 * Every icon from one drawing, site/public/favicon.svg (a 64×64 viewBox whose first element is
 * the background tile, `<rect … rx="14" …/>`).
 *
 *   npm run icons                          # the site's icons, in site/public
 *   npm run icons -- --org ../openshopmanual-.github   # also the organization's avatar and logo
 *
 * Writes favicon.ico (16, 32, 48), apple-touch-icon.png (180, full-bleed: iOS rounds it),
 * icon-192.png, icon-512.png, icon-maskable-512.png (artwork inside Android's safe zone) and
 * site.webmanifest.
 */
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";
import sharp from "sharp";

const { values: opts } = parseArgs({ options: { org: { type: "string" } } });
const root = fileURLToPath(new URL("..", import.meta.url));
const pub = join(root, "site/public");
const svg = readFileSync(join(pub, "favicon.svg"), "utf8");

const tile = /<rect width="64" height="64" rx="14" fill="(#[0-9a-f]{3,6})"\/>/i.exec(svg);
if (!tile) throw new Error("favicon.svg must start with <rect width=\"64\" height=\"64\" rx=\"14\" fill=\"#…\"/>");
const background = tile[1];
const artwork = svg.slice(svg.indexOf(tile[0]) + tile[0].length, svg.lastIndexOf("</svg>"));
const open = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">';
/** Square corners, for platforms that mask the icon themselves. */
const square = `${open}<rect width="64" height="64" fill="${background}"/>${artwork}</svg>`;
/** Artwork shrunk into the centre 80%, the safe zone of Android's maskable icons. */
const maskable = `${open}<rect width="64" height="64" fill="${background}"/><g transform="translate(32 32) scale(0.8) translate(-32 -32)">${artwork}</g></svg>`;

const png = (source: string, size: number) => sharp(Buffer.from(source), { density: Math.ceil((72 * size) / 64) * 2 }).resize(size, size).png().toBuffer();

/** An .ico holding PNGs (supported everywhere since Windows Vista). */
function ico(images: { size: number; data: Buffer }[]): Buffer {
  const header = Buffer.alloc(6 + 16 * images.length);
  header.writeUInt16LE(0, 0);
  header.writeUInt16LE(1, 2);
  header.writeUInt16LE(images.length, 4);
  let offset = header.length;
  images.forEach(({ size, data }, i) => {
    const e = 6 + 16 * i;
    header.writeUInt8(size >= 256 ? 0 : size, e);
    header.writeUInt8(size >= 256 ? 0 : size, e + 1);
    header.writeUInt16LE(1, e + 4); // colour planes
    header.writeUInt16LE(32, e + 6); // bits per pixel
    header.writeUInt32LE(data.length, e + 8);
    header.writeUInt32LE(offset, e + 12);
    offset += data.length;
  });
  return Buffer.concat([header, ...images.map((i) => i.data)]);
}

const sizes = [16, 32, 48];
writeFileSync(join(pub, "favicon.ico"), ico(await Promise.all(sizes.map(async (size) => ({ size, data: await png(svg, size) })))));
writeFileSync(join(pub, "apple-touch-icon.png"), await png(square, 180));
writeFileSync(join(pub, "icon-192.png"), await png(svg, 192));
writeFileSync(join(pub, "icon-512.png"), await png(svg, 512));
writeFileSync(join(pub, "icon-maskable-512.png"), await png(maskable, 512));
// Relative URLs: the manifest resolves them against its own URL, so this works under any base path.
const manifest = {
  name: "CarData: the open shop manual",
  short_name: "CarData",
  description: "Open, crowd-sourced repair manual: procedures with photos, sourced specs, trouble codes and diagrams.",
  start_url: "./",
  scope: "./",
  display: "standalone",
  background_color: "#f6f3ea",
  theme_color: "#161616",
  icons: [
    { src: "icon-192.png", sizes: "192x192", type: "image/png" },
    { src: "icon-512.png", sizes: "512x512", type: "image/png" },
    { src: "icon-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
  ],
};
writeFileSync(join(pub, "site.webmanifest"), JSON.stringify(manifest, null, 2) + "\n");
console.log(`site/public: favicon.ico, apple-touch-icon.png, icon-192.png, icon-512.png, icon-maskable-512.png, site.webmanifest`);

if (opts.org) {
  // GitHub shows organization avatars as rounded squares; give it the square tile, large.
  const dir = join(opts.org, "profile");
  mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, "avatar.png"), await png(square, 1024));
  writeFileSync(join(dir, "logo.svg"), svg);
  console.log(`${dir}: avatar.png (1024×1024, upload it in the organization's settings), logo.svg`);
}
