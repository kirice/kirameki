import { NextResponse } from "next/server";
import { CATALOG_SEED } from "@/lib/catalog-seed";
import { fromJikan, type Anime, type JikanAnime } from "@/lib/anime";

export const revalidate = 1800;

interface JikanResponse {
  data?: JikanAnime[];
  pagination?: { has_next_page?: boolean; current_page?: number; last_visible_page?: number };
}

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
    },
    fallback: true,
    source: "curated-snapshot",
  }, {
    headers: { "Cache-Control": query ? "private, max-age=60" : "public, s-maxage=900, stale-while-revalidate=3600" },
  });
}

export async function GET(request: Request) {
  const incoming = new URL(request.url);
  const rawLimit = Number.parseInt(incoming.searchParams.get("limit") ?? "24", 10);
  const rawPage = Number.parseInt(incoming.searchParams.get("page") ?? "1", 10);
  const limit = Number.isFinite(rawLimit) ? Math.min(Math.max(rawLimit, 1), 25) : 24;
  const page = Number.isFinite(rawPage) ? Math.max(rawPage, 1) : 1;
  const query = incoming.searchParams.get("q")?.trim().slice(0, 100) || null;
  const type = incoming.searchParams.get("type");
  const orderBy = incoming.searchParams.get("order_by");
  const allowedSorts = new Set(["score", "title", "start_date", "popularity", "members"]);

  if (orderBy && !allowedSorts.has(orderBy)) {
    return NextResponse.json({ error: "Unsupported sort option" }, { status: 400 });
  }

  const params = new URLSearchParams({ limit: String(limit), page: String(page) });
  if (query) params.set("q", query);
  if (type && type !== "Все") params.set("type", type);
  if (orderBy) {
    params.set("order_by", orderBy);
    params.set("sort", orderBy === "title" ? "asc" : "desc");
  }
  if (!query && !type && !orderBy) params.set("filter", "bypopularity");

  try {
    const endpoint = query || type || orderBy ? "anime" : "top/anime";
    const response = await fetch("https://api.jikan.moe/v4/" + endpoint + "?" + params.toString(), {
      next: { revalidate: query ? 180 : 1800 },
      signal: AbortSignal.timeout(3500),
      headers: { Accept: "application/json" },
    });
    if (!response.ok) throw new Error("Jikan API returned " + response.status);
    const payload = await response.json() as JikanResponse;
    const data: Anime[] = (payload.data ?? []).map(fromJikan);
    if (data.length === 0) return snapshotResponse(query, type, orderBy, page, limit);

    return NextResponse.json({
      data,
      pagination: payload.pagination ?? { has_next_page: false },
      fallback: false,
      source: "jikan",
    }, {
      headers: { "Cache-Control": query ? "private, max-age=30" : "public, s-maxage=1800, stale-while-revalidate=3600" },
    });
  } catch {
    return snapshotResponse(query, type, orderBy, page, limit);
  }
}
