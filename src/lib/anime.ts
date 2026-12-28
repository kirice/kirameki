import { CATALOG_SEED } from "./catalog-seed";

export type LibraryStatus = "watching" | "planned" | "completed" | "paused" | "dropped";

export interface Anime {
  id: number;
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

export interface JikanAnime {
  mal_id: number;
  title: string;
  title_english?: string | null;
  title_japanese?: string | null;
  images?: {
    webp?: { image_url?: string; large_image_url?: string };
    jpg?: { image_url?: string; large_image_url?: string };
  };
  year?: number | null;
  score?: number | null;
  type?: string | null;
  episodes?: number | null;
  status?: string | null;
  genres?: Array<{ name: string }>;
  themes?: Array<{ name: string }>;
  synopsis?: string | null;
  aired?: { from?: string | null };
}

export function fromJikan(item: JikanAnime): Anime {
  const year = item.year ?? (item.aired?.from ? new Date(item.aired.from).getFullYear() : null);
  return {
    id: item.mal_id,
    title: item.title || "Без названия",
    titleEnglish: item.title_english ?? null,
    titleJapanese: item.title_japanese ?? null,
    image: item.images?.webp?.large_image_url ?? item.images?.jpg?.large_image_url ?? item.images?.webp?.image_url ?? null,
    year: typeof year === "number" && Number.isFinite(year) ? year : null,
    score: typeof item.score === "number" ? item.score : null,
    type: item.type ?? null,
    episodes: item.episodes ?? null,
    status: item.status ?? null,
    genres: [...(item.genres ?? []), ...(item.themes ?? [])].map((genre) => genre.name).filter(Boolean),
    synopsis: item.synopsis ?? "Описание пока не добавлено.",
  };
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
  const curated = CATALOG_SEED.find((anime) => anime.id === id);
  const local = DEMO_ANIME.find((anime) => anime.id === id);
  if (!curated) return local;
  if (!local) return curated;
  return { ...curated, ...local, image: local.image ?? curated.image, banner: curated.banner };
}
