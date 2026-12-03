import assert from "node:assert/strict";
import { test } from "node:test";
import { LINKABLE_PHOTO } from "../../site/src/lib/photos.ts";
import { linkFor, type Candidate } from "./open-media.ts";

const base: Candidate = { provider: "Wikimedia Commons", title: "x", page: "", ref: "", download: "", thumb: "", creator: "x", license: "CC-BY-SA-4.0" };

test("Commons and Flickr photos are linked, at most 1280 px wide; others aren't", () => {
  const big = linkFor({ ...base, page: "https://commons.wikimedia.org/wiki/File:Disc_brake_%28front%29.jpg", download: "https://upload.wikimedia.org/x/1280px-y.jpg", width: 4000, height: 3000 });
  assert.deepEqual(big, { url: "https://commons.wikimedia.org/wiki/Special:FilePath/Disc_brake_%28front%29.jpg?width=1280", width: 1280, height: 960 });
  const small = linkFor({ ...base, page: "https://commons.wikimedia.org/wiki/File:Small.png", width: 800, height: 600 });
  assert.deepEqual(small, { url: "https://commons.wikimedia.org/wiki/Special:FilePath/Small.png", width: 800, height: 600 });

  const viaOpenverse = linkFor({ ...base, provider: "Openverse", origin: "wikimedia", download: "https://upload.wikimedia.org/wikipedia/commons/a/ab/Caliper.jpg", width: 2000, height: 1000 });
  assert.equal(viaOpenverse?.url, "https://commons.wikimedia.org/wiki/Special:FilePath/Caliper.jpg?width=1280");
  assert.equal(viaOpenverse?.height, 640);

  const flickr = linkFor({ ...base, provider: "Openverse", origin: "flickr", download: "https://live.staticflickr.com/65535/123_abc_b.jpg", width: 1024, height: 768 });
  assert.deepEqual(flickr, { url: "https://live.staticflickr.com/65535/123_abc_b.jpg", width: 1024, height: 768 });

  assert.equal(linkFor({ ...base, provider: "Openverse", origin: "smithsonian", download: "https://ids.si.edu/x.jpg" }), undefined, "other hosts are copied");
  for (const l of [big, small, viaOpenverse, flickr]) assert.match(l!.url, LINKABLE_PHOTO, "the site accepts every link this makes");
});
