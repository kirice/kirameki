export type LibraryStatus = "watching" | "planned" | "completed" | "paused" | "dropped";

export interface Anime {
  /** Stable KIRAMEKI identifier: MyAnimeList ID when available, otherwise AniList ID. */
  id: number;
  /** AniList ID is retained so links and detail lookups are never ambiguous. */
  anilistId?: number;
  title: string;
  titleEnglish: string | null;
  titleJapanese: string | null;
  image: string | null;
  banner?: string | null;
  year: number | null;
  score: number | null;
  type: string | null;
  episodes: number | null;
  status: string | null;
  genres: string[];
  synopsis: string;
}

export interface LibraryEntry {
  anime: Anime;
  status: LibraryStatus;
  addedAt: number;
}

export interface AniListMedia {
  id: number;
  idMal?: number | null;
  title?: { romaji?: string | null; english?: string | null; native?: string | null } | null;
  coverImage?: { extraLarge?: string | null; large?: string | null } | null;
  bannerImage?: string | null;
  startDate?: { year?: number | null } | null;
  seasonYear?: number | null;
  averageScore?: number | null;
  format?: string | null;
  episodes?: number | null;
  status?: string | null;
  genres?: string[] | null;
  description?: string | null;
  siteUrl?: string | null;
}

const GENRE_LABELS: Record<string, string> = {
  Action: "Экшен", Adventure: "Приключения", Comedy: "Комедия", Drama: "Драма",
  Fantasy: "Фэнтези", Romance: "Романтика", "Slice of Life": "Повседневность",
  "Sci-Fi": "Фантастика", Mystery: "Детектив", Suspense: "Триллер", Thriller: "Триллер",
  Horror: "Ужасы", Psychological: "Психология", Sports: "Спорт", Music: "Музыка",
  Supernatural: "Сверхъестественное", Mecha: "Меха", Historical: "Историческое",
  Military: "Военное", School: "Школа", Space: "Космос", Gourmet: "Кулинария",
  "Award Winning": "Награды", "Girls Love": "Юри", "Boys Love": "Сёнэн-ай",
  "Mahou Shoujo": "Махо-сёдзё", "Avant Garde": "Экспериментальное", Work: "Работа",
};

const FORMAT_LABELS: Record<string, string> = {
  TV: "TV", TV_SHORT: "TV Short", MOVIE: "Movie", SPECIAL: "Special",
  OVA: "OVA", ONA: "ONA", MUSIC: "Music",
};

const STATUS_LABELS: Record<string, string> = {
  FINISHED: "Завершено", RELEASING: "Выходит", NOT_YET_RELEASED: "Скоро выйдет",
  CANCELLED: "Отменено", HIATUS: "На паузе",
};

function plainText(value: string | null | undefined): string {
  if (!value) return "Описание пока не добавлено.";
  return value
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<\/(?:p|div|li|h[1-6])\s*>/gi, "\n\n")
    .replace(/<[^>]*>/g, "")
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&quot;/gi, "\"")
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/\n[ \t]+\n/g, "\n\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim() || "Описание пока не добавлено.";
}

export function fromAniList(item: AniListMedia): Anime {
  const title = item.title?.romaji || item.title?.english || "Без названия";
  const year = item.startDate?.year ?? item.seasonYear ?? null;
  const rawScore = item.averageScore;
  return {
    id: item.idMal ?? item.id,
    anilistId: item.id,
    title,
    titleEnglish: item.title?.english ?? null,
    titleJapanese: item.title?.native ?? null,
    image: item.coverImage?.extraLarge ?? item.coverImage?.large ?? null,
    banner: item.bannerImage ?? null,
    year: typeof year === "number" && Number.isFinite(year) ? year : null,
    score: typeof rawScore === "number" && Number.isFinite(rawScore) ? Number((rawScore / 10).toFixed(1)) : null,
    type: item.format ? (FORMAT_LABELS[item.format] ?? item.format) : null,
    episodes: typeof item.episodes === "number" ? item.episodes : null,
    status: item.status ? (STATUS_LABELS[item.status] ?? item.status) : null,
    genres: (item.genres ?? []).map((genre) => GENRE_LABELS[genre] ?? genre).filter(Boolean),
    synopsis: plainText(item.description),
  };
}

export function getAnimeHref(anime: Pick<Anime, "id" | "anilistId">): string {
  const path = "/anime/" + anime.id;
  return anime.anilistId ? path + "?al=" + anime.anilistId : path;
}

export const DEMO_ANIME: Anime[] = [
  { id: 52991, title: "Sousou no Frieren", titleEnglish: "Frieren: Beyond Journey’s End", titleJapanese: "葬送のフリーレン", image: null, year: 2023, score: 9.3, type: "TV", episodes: 28, status: "Завершено", genres: ["Приключения", "Драма", "Фэнтези"], synopsis: "После победы над Королём демонов эльфийская волшебница Фрирен отправляется в путешествие, чтобы лучше понять людей, которых когда-то считала мимолётными спутниками." },
  { id: 9253, title: "Steins;Gate", titleEnglish: "Steins;Gate", titleJapanese: "シュタインズ・ゲート", image: null, year: 2011, score: 9.1, type: "TV", episodes: 24, status: "Завершено", genres: ["Фантастика", "Триллер", "Драма"], synopsis: "Небольшая компания друзей случайно обнаруживает способ отправлять сообщения в прошлое. Каждое изменение запускает последствия, которые всё сложнее контролировать." },
  { id: 47917, title: "Bocchi the Rock!", titleEnglish: "Bocchi the Rock!", titleJapanese: "ぼっち・ざ・ろっく！", image: null, year: 2022, score: 8.8, type: "TV", episodes: 12, status: "Завершено", genres: ["Комедия", "Музыка", "Повседневность"], synopsis: "Застенчивая гитаристка мечтает выступать на сцене и неожиданно становится частью школьной рок-группы." },
  { id: 40748, title: "Jujutsu Kaisen", titleEnglish: "Jujutsu Kaisen", titleJapanese: "呪術廻戦", image: null, year: 2020, score: 8.6, type: "TV", episodes: 24, status: "Завершено", genres: ["Экшен", "Фэнтези", "Сверхъестественное"], synopsis: "Старшеклассник Юдзи Итадори оказывается втянут в мир проклятий после встречи с опасным артефактом." },
  { id: 21, title: "One Piece", titleEnglish: "One Piece", titleJapanese: "ONE PIECE", image: null, year: 1999, score: 8.7, type: "TV", episodes: null, status: "Выходит", genres: ["Экшен", "Приключения", "Фэнтези"], synopsis: "Монки Д. Луффи и его команда отправляются в большое морское путешествие в поисках легендарного сокровища." },
  { id: 44511, title: "Chainsaw Man", titleEnglish: "Chainsaw Man", titleJapanese: "チェンソーマン", image: null, year: 2022, score: 8.5, type: "TV", episodes: 12, status: "Завершено", genres: ["Экшен", "Ужасы", "Фэнтези"], synopsis: "Оказавшись на грани гибели, охотник на демонов Дэндзи заключает необычный договор и получает новую силу." },
  { id: 38691, title: "Dr. Stone", titleEnglish: "Dr. Stone", titleJapanese: "ドクターストーン", image: null, year: 2019, score: 8.2, type: "TV", episodes: 24, status: "Завершено", genres: ["Приключения", "Фантастика", "Комедия"], synopsis: "После загадочного события человечество превращается в камень. Спустя тысячи лет юный учёный пытается вернуть цивилизацию." },
  { id: 33352, title: "Violet Evergarden", titleEnglish: "Violet Evergarden", titleJapanese: "ヴァイオレット・エヴァーガーデン", image: null, year: 2018, score: 8.7, type: "TV", episodes: 13, status: "Завершено", genres: ["Драма", "Фэнтези", "Повседневность"], synopsis: "Бывшая солдатка становится авто-мемуаристом и учится понимать чувства людей через письма, которые пишет для них." },
];

export function getDemoAnime(id: number): Anime | undefined {
  return DEMO_ANIME.find((anime) => anime.id === id);
}
