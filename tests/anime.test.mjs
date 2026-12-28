import assert from "node:assert/strict";
import test from "node:test";

import { DEMO_ANIME, fromAniList, getAnimeHref, getDemoAnime } from "../src/lib/anime.ts";

test("maps AniList metadata into the shared Anime model", () => {
  const anime = fromAniList({
    id: 9253,
    idMal: 9253,
    title: { romaji: "Steins;Gate", english: "Steins;Gate", native: "シュタインズ・ゲート" },
    coverImage: { extraLarge: "https://s4.anilist.co/cover-large.jpg", large: "https://s4.anilist.co/cover.jpg" },
    bannerImage: "https://s4.anilist.co/banner.jpg",
    startDate: { year: 2011 },
    averageScore: 89,
    format: "TV",
    episodes: 24,
    status: "FINISHED",
    genres: ["Drama", "Sci-Fi", "Psychological"],
    description: "A story about time travel.<br><br><i>Every choice matters.</i>",
    siteUrl: "https://anilist.co/anime/9253",
  });

  assert.deepEqual(anime, {
    id: 9253,
    anilistId: 9253,
    title: "Steins;Gate",
    titleEnglish: "Steins;Gate",
    titleJapanese: "シュタインズ・ゲート",
    image: "https://s4.anilist.co/cover-large.jpg",
    banner: "https://s4.anilist.co/banner.jpg",
    year: 2011,
    score: 8.9,
    type: "TV",
    episodes: 24,
    status: "Завершено",
    genres: ["Драма", "Фантастика", "Психология"],
    synopsis: "A story about time travel.\n\nEvery choice matters.",
  });
});

test("supports titles that do not have a MyAnimeList ID", () => {
  const anime = fromAniList({
    id: 168102,
    idMal: null,
    title: { romaji: "Xing Men", english: "Star Gate", native: "星门" },
    coverImage: { large: "https://s4.anilist.co/star-gate.jpg" },
    format: "ONA",
    status: "RELEASING",
    genres: ["Action", "Fantasy"],
  });

  assert.equal(anime.id, 168102);
  assert.equal(anime.anilistId, 168102);
  assert.equal(anime.titleEnglish, "Star Gate");
  assert.equal(anime.type, "ONA");
  assert.equal(anime.status, "Выходит");
  assert.deepEqual(anime.genres, ["Экшен", "Фэнтези"]);
});

test("maps incomplete AniList metadata safely", () => {
  const anime = fromAniList({ id: 42, title: null, averageScore: null, description: null });
  assert.equal(anime.id, 42);
  assert.equal(anime.title, "Без названия");
  assert.equal(anime.image, null);
  assert.equal(anime.score, null);
  assert.equal(anime.synopsis, "Описание пока не добавлено.");
});

test("creates unambiguous detail links using the AniList ID", () => {
  assert.equal(getAnimeHref({ id: 52991, anilistId: 154587 }), "/anime/52991?al=154587");
  assert.equal(getAnimeHref({ id: 168102, anilistId: 168102 }), "/anime/168102?al=168102");
  assert.equal(getAnimeHref({ id: 52991 }), "/anime/52991");
});

test("provides known demo titles and returns undefined for unknown IDs", () => {
  assert.equal(DEMO_ANIME.length >= 6, true);
  assert.equal(getDemoAnime(52991)?.titleEnglish, "Frieren: Beyond Journey’s End");
  assert.equal(getDemoAnime(-1), undefined);
});
