import assert from "node:assert/strict";
import test from "node:test";

import { DEMO_ANIME, fromJikan, getDemoAnime } from "../src/lib/anime.ts";

test("maps Jikan metadata into the shared Anime model", () => {
  const anime = fromJikan({
    mal_id: 12345,
    title: "Test title",
    title_english: "English title",
    title_japanese: "テスト",
    images: { webp: { large_image_url: "https://cdn.myanimelist.net/images/anime/test.webp" } },
    aired: { from: "2021-04-04T00:00:00+00:00" },
    score: 8.6,
    type: "TV",
    episodes: 12,
    status: "Finished Airing",
    genres: [{ name: "Drama" }],
    themes: [{ name: "School" }],
    synopsis: "A sample synopsis.",
  });

  assert.deepEqual(anime, {
    id: 12345,
    title: "Test title",
    titleEnglish: "English title",
    titleJapanese: "テスト",
    image: "https://cdn.myanimelist.net/images/anime/test.webp",
    year: 2021,
    score: 8.6,
    type: "TV",
    episodes: 12,
    status: "Finished Airing",
    genres: ["Drama", "School"],
    synopsis: "A sample synopsis.",
  });
});

test("uses safe defaults when upstream metadata is incomplete", () => {
  const anime = fromJikan({ mal_id: 9, title: "", score: null });

  assert.equal(anime.id, 9);
  assert.equal(anime.title, "Без названия");
  assert.equal(anime.image, null);
  assert.equal(anime.year, null);
  assert.equal(anime.score, null);
  assert.equal(anime.episodes, null);
  assert.deepEqual(anime.genres, []);
  assert.equal(anime.synopsis, "Описание пока не добавлено.");
});

test("provides known demo titles and returns undefined for unknown IDs", () => {
  assert.equal(DEMO_ANIME.length >= 6, true);
  assert.equal(getDemoAnime(52991)?.titleEnglish, "Frieren: Beyond Journey’s End");
  assert.equal(getDemoAnime(-1), undefined);
});
