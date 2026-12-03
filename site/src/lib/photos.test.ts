import assert from "node:assert/strict";
import { test } from "node:test";
import { LINKABLE_PHOTO, linkedSrcset } from "./photos.ts";

test("only Commons (Special:FilePath) and Flickr photos may be linked", () => {
  assert.match("https://commons.wikimedia.org/wiki/Special:FilePath/Engine_oil_filter.JPG?width=1280", LINKABLE_PHOTO);
  assert.match("https://live.staticflickr.com/65535/50189009628_c6bb801991_b.jpg", LINKABLE_PHOTO);
  for (const bad of ["https://upload.wikimedia.org/wikipedia/commons/c/cb/x.jpg", "https://www.f150forum.com/attachments/x.jpg", "http://live.staticflickr.com/x_b.jpg"])
    assert.doesNotMatch(bad, LINKABLE_PHOTO);
});

test("linked photos get smaller renditions for phones", () => {
  const big = "https://commons.wikimedia.org/wiki/Special:FilePath/Engine_oil_filter.JPG?width=1280";
  assert.equal(
    linkedSrcset(big, 1280),
    "https://commons.wikimedia.org/wiki/Special:FilePath/Engine_oil_filter.JPG?width=330 330w, https://commons.wikimedia.org/wiki/Special:FilePath/Engine_oil_filter.JPG?width=500 500w, https://commons.wikimedia.org/wiki/Special:FilePath/Engine_oil_filter.JPG?width=960 960w, " + big + " 1280w",
  );
  const small = "https://commons.wikimedia.org/wiki/Special:FilePath/Obd_classe_a.jpg";
  assert.equal(linkedSrcset(small, 500), `${small}?width=330 330w, ${small} 500w`, "no renditions wider than the original");
  assert.equal(linkedSrcset("https://live.staticflickr.com/65535/1_a_b.jpg", 1024), "https://live.staticflickr.com/65535/1_a_n.jpg 320w, https://live.staticflickr.com/65535/1_a_z.jpg 640w, https://live.staticflickr.com/65535/1_a_b.jpg 1024w");
});
