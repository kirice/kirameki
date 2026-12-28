import assert from "node:assert/strict";
import test from "node:test";

import { CATALOG_SEED } from "../src/lib/catalog-seed.ts";
import { getDemoAnime } from "../src/lib/anime.ts";

test("the offline catalogue has unique IDs and real cover artwork", () => {
  const ids = CATALOG_SEED.map((anime) => anime.id);
  assert.ok(CATALOG_SEED.length >= 70, "the offline seed should be large enough for real browsing");
  assert.equal(new Set(ids).size, ids.length, "catalogue IDs must be unique");
  assert.ok(CATALOG_SEED.filter((anime) => anime.image).length >= 65, "most seeded titles should have poster artwork");
});

test("featured titles retain cover and banner artwork when the upstream API is unavailable", () => {
  const frieren = getDemoAnime(52991);
  assert.ok(frieren?.image?.startsWith("https://"), "Frieren must have a remote cover");
  assert.ok(frieren?.banner?.startsWith("https://"), "Frieren must have a wide banner");
  assert.equal(getDemoAnime(999999999), undefined);
});

test("offline catalogue contains no explicit-only genre categories", () => {
  const blocked = new Set(["Hentai", "Ecchi", "Erotica"]);
  for (const anime of CATALOG_SEED) {
    assert.equal(anime.genres.some((genre) => blocked.has(genre)), false);
  }
});
