import assert from "node:assert/strict";
import { test } from "node:test";
import sharp from "sharp";
import { HEIC_HELP, isHeic, toWebPhoto } from "./photos.ts";

/** The start of an ISO media file: an ftyp box with a major brand, minor version and compatible brands. */
function ftyp(major: string, compatible: string[]): Buffer {
  const size = 16 + 4 * compatible.length;
  const box = Buffer.alloc(size + 32);
  box.writeUInt32BE(size, 0);
  box.write("ftyp", 4, "latin1");
  box.write(major, 8, "latin1");
  compatible.forEach((b, i) => box.write(b, 16 + 4 * i, "latin1"));
  return box;
}

test("an iPhone HEIC photo is recognised, and the contributor is told how to send a JPEG", async () => {
  assert.equal(isHeic(ftyp("heic", ["mif1", "heic"])), true);
  assert.equal(isHeic(ftyp("mif1", ["mif1", "heic"])), true, "HEIC files can lead with the generic brand");
  assert.equal(isHeic(ftyp("avif", ["avif", "mif1", "miaf"])), false, "AVIF shares the container but decodes fine");
  assert.equal(isHeic(await sharp({ create: { width: 8, height: 8, channels: 3, background: "#888" } }).jpeg().toBuffer()), false);
  await assert.rejects(toWebPhoto(ftyp("heic", ["mif1", "heic"])), (e: Error) => e.message === HEIC_HELP && /JPEG/.test(e.message));
});
