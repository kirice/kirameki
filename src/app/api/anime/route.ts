import { NextResponse } from "next/server";
import { CATALOG_SEED } from "@/lib/catalog-seed";
import { fromAniList, type AniListMedia, type Anime } from "@/lib/anime";
import { ANILIST_MEDIA_FIELDS, requestAniList } from "@/lib/anilist";

export const revalidate = 900;

interface AniListPage {
  Page: {
    pageInfo: { currentPage: number; hasNextPage: boolean; lastPage: number; total: number };
    media: AniListMedia[];
  };
}

const SEARCH_QUERY = [
  "query SearchAnime($page: Int!, $perPage: Int!, $search: String, $sort: [MediaSort]) {",
  "  Page(page: $page, perPage: $perPage) {",
  "    pageInfo { currentPage hasNextPage lastPage total }",
  "    media(search: $search, type: ANIME, sort: $sort, isAdult: false) {",
  ANILIST_MEDIA_FIELDS,
  "    }",
  "  }",
  "}",
].join("\n");

const FORMATTED_SEARCH_QUERY = [
  "query SearchAnime($page: Int!, $perPage: Int!, $search: String, $sort: [MediaSort], $format: MediaFormat) {",
  "  Page(page: $page, perPage: $perPage) {",
  "    pageInfo { currentPage hasNextPage lastPage total }",
  "    media(search: $search, type: ANIME, sort: $sort, format: $format, isAdult: false) {",
  ANILIST_MEDIA_FIELDS,
  "    }",
  "  }",
  "}",
].join("\n");

function snapshotResponse(query: string | null, type: string | null, orderBy: string | null, page: number, limit: number) {
  let matches = CATALOG_SEED.filter((item) => {
    const matchesQuery = !query || [item.title, item.titleEnglish, item.titleJapanese]
      .some((value) => value?.toLocaleLowerCase().includes(query.toLocaleLowerCase()));
    const matchesType = !type || type === "Все" || item.type === type;
    return matchesQuery && matchesType;
  });

  if (orderBy === "score") matches = [...matches].sort((a, b) => (b.score ?? -1) - (a.score ?? -1));
  if (orderBy === "title") matches = [...matches].sort((a, b) => (a.titleEnglish ?? a.title).localeCompare(b.titleEnglish ?? b.title));
  if (orderBy === "start_date") matches = [...matches].sort((a, b) => (b.year ?? 0) - (a.year ?? 0));

  const start = (page - 1) * limit;
  const data = matches.slice(start, start + limit);
  return NextResponse.json({
    data,
    pagination: {
      current_page: page,
      has_next_page: start + limit < matches.length,
      last_visible_page: Math.max(1, Math.ceil(matches.length / limit)),
      total: matches.length,
    },
    fallback: true,
    source: "curated-snapshot",
  }, {
    headers: { "Cache-Control": query ? "private, max-age=60" : "public, s-maxage=900, stale-while-revalidate=3600" },
  });
}

function toAniListSort(orderBy: string | null, hasQuery: boolean): string[] {
  switch (orderBy) {
    case "score": return ["SCORE_DESC"];
    case "title": return ["TITLE_ROMAJI"];
    case "start_date": return ["START_DATE_DESC"];
    case "members":
    case "popularity": return ["POPULARITY_DESC"];
    default: return hasQuery ? ["SEARCH_MATCH"] : ["POPULARITY_DESC"];
  }
}

function toAniListFormat(type: string | null): string | null {
  if (!type || type === "Все") return null;
  const formats: Record<string, string> = {
    TV: "TV", "TV Short": "TV_SHORT", Movie: "MOVIE", Special: "SPECIAL",
    OVA: "OVA", ONA: "ONA", Music: "MUSIC",
  };
  return formats[type] ?? null;
}

export async function GET(request: Request) {
  const incoming = new URL(request.url);
  const rawLimit = Number.parseInt(incoming.searchParams.get("limit") ?? "24", 10);
  const rawPage = Number.parseInt(incoming.searchParams.get("page") ?? "1", 10);
  const limit = Number.isFinite(rawLimit) ? Math.min(Math.max(rawLimit, 1), 25) : 24;
  const page = Number.isFinite(rawPage) ? Math.min(Math.max(rawPage, 1), 100) : 1;
  const query = incoming.searchParams.get("q")?.trim().slice(0, 100) || null;
  const type = incoming.searchParams.get("type");
  const orderBy = incoming.searchParams.get("order_by");

  const allowedSorts = new Set(["score", "title", "start_date", "popularity", "members"]);
  if (orderBy && !allowedSorts.has(orderBy)) {
    return NextResponse.json({ error: "Unsupported sort option" }, { status: 400 });
  }
  if (type && type !== "Все" && !toAniListFormat(type)) {
    return NextResponse.json({ error: "Unsupported anime format" }, { status: 400 });
  }

  try {
    const format = toAniListFormat(type);
    const variables: Record<string, string | number | string[] | null> = {
      page,
      perPage: limit,
      search: query,
      sort: toAniListSort(orderBy, Boolean(query)),
    };
    if (format) variables.format = format;

    const payload = await requestAniList<AniListPage>(
      format ? FORMATTED_SEARCH_QUERY : SEARCH_QUERY,
      variables,
      { revalidate: query ? 600 : 1800, timeoutMs: 8000 },
    );
    const result = payload.Page;
    const data: Anime[] = (result.media ?? []).map(fromAniList);

    return NextResponse.json({
      data,
      pagination: {
        current_page: result.pageInfo.currentPage,
        has_next_page: result.pageInfo.hasNextPage,
        last_visible_page: result.pageInfo.lastPage,
        total: result.pageInfo.total,
      },
      fallback: false,
      source: "anilist",
    }, {
      headers: { "Cache-Control": query ? "private, max-age=60" : "public, s-maxage=900, stale-while-revalidate=3600" },
    });
  } catch {
    return snapshotResponse(query, type, orderBy, page, limit);
  }
}
