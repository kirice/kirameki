import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AnimeDetail } from "@/components/anime-detail";
import { fromAniList, getDemoAnime, type AniListMedia } from "@/lib/anime";
import { ANILIST_MEDIA_FIELDS, requestAniList } from "@/lib/anilist";
import { getCatalogAnime, getCatalogAnimeByAniListId } from "@/lib/catalog-seed";

interface AnimeDetailResponse {
  byAniListId: AniListMedia | null;
  byMyAnimeListId: AniListMedia | null;
}

const DETAIL_QUERY = [
  "query AnimeDetails($aniListId: Int, $myAnimeListId: Int) {",
  "  byAniListId: Media(id: $aniListId, type: ANIME) {",
  ANILIST_MEDIA_FIELDS,
  "  }",
  "  byMyAnimeListId: Media(idMal: $myAnimeListId, type: ANIME) {",
  ANILIST_MEDIA_FIELDS,
  "  }",
  "}",
].join("\n");

async function loadAnime(id: number, requestedAniListId: number | null) {
  const byAppId = getCatalogAnime(id) ?? getDemoAnime(id);
  const cached = requestedAniListId
    ? (getCatalogAnimeByAniListId(requestedAniListId) ?? (byAppId?.anilistId === requestedAniListId ? byAppId : undefined))
    : byAppId;
  const aniListId = requestedAniListId ?? cached?.anilistId ?? null;
  const myAnimeListId = cached?.id ?? (requestedAniListId && requestedAniListId === id ? null : id);

  try {
    const payload = await requestAniList<AnimeDetailResponse>(
      DETAIL_QUERY,
      { aniListId, myAnimeListId },
      { revalidate: 3600, timeoutMs: 8000 },
    );
    const source = payload.byAniListId ?? payload.byMyAnimeListId;
    if (source) {
      const live = fromAniList(source);
      if (!cached) return live;
      return {
        ...cached,
        ...live,
        id: live.id,
        anilistId: live.anilistId ?? cached.anilistId,
        image: live.image ?? cached.image,
        banner: live.banner ?? cached.banner,
        synopsis: live.synopsis === "Описание пока не добавлено." ? cached.synopsis : live.synopsis,
      };
    }
  } catch {
    // Serve the curated card if the live metadata source is temporarily unavailable.
  }
  return cached;
}

interface AnimePageProps {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ al?: string }>;
}

async function resolveParams({ params, searchParams }: AnimePageProps) {
  const [{ id }, query] = await Promise.all([params, searchParams]);
  const numericId = Number(id);
  const numericAniListId = query.al ? Number(query.al) : null;
  return {
    numericId,
    numericAniListId: numericAniListId && Number.isInteger(numericAniListId) && numericAniListId > 0 ? numericAniListId : null,
  };
}

export async function generateMetadata(props: AnimePageProps): Promise<Metadata> {
  const { numericId, numericAniListId } = await resolveParams(props);
  const anime = await loadAnime(numericId, numericAniListId);
  return {
    title: anime ? (anime.titleEnglish || anime.title) : "Аниме не найдено",
    description: anime?.synopsis ?? "Информация об аниме в каталоге KIRAMEKI.",
  };
}

export default async function AnimePage(props: AnimePageProps) {
  const { numericId, numericAniListId } = await resolveParams(props);
  if (!Number.isInteger(numericId) || numericId <= 0) notFound();
  const anime = await loadAnime(numericId, numericAniListId);
  if (!anime) notFound();
  return <AnimeDetail anime={anime} />;
}
