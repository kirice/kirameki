import { NextResponse } from "next/server";
import { DEMO_ANIME, fromJikan, type JikanAnime } from "@/lib/anime";
export const revalidate = 1800;
interface JikanResponse { data?: JikanAnime[]; pagination?: { has_next_page?: boolean; current_page?: number; last_visible_page?: number } }
export async function GET(request: Request) {
  const incoming = new URL(request.url);
  const params = new URLSearchParams();
  const rawLimit = Number.parseInt(incoming.searchParams.get("limit") ?? "24", 10);
  const rawPage = Number.parseInt(incoming.searchParams.get("page") ?? "1", 10);
  const limit = Number.isFinite(rawLimit) ? Math.min(Math.max(rawLimit, 1), 25) : 24;
  const page = Number.isFinite(rawPage) ? Math.max(rawPage, 1) : 1;
  const query = incoming.searchParams.get("q")?.trim().slice(0, 100);
  const type = incoming.searchParams.get("type");
  const orderBy = incoming.searchParams.get("order_by");
  const allowedSorts = new Set(["score", "title", "start_date", "popularity", "members"]);
  params.set("limit", String(limit)); params.set("page", String(page));
  if (query) params.set("q", query);
  if (type && type !== "Все") params.set("type", type);
  if (orderBy && allowedSorts.has(orderBy)) params.set("order_by", orderBy);
  if (orderBy) params.set("sort", orderBy === "title" ? "asc" : "desc");
  if (!query && !type && !orderBy) params.set("filter", "bypopularity");
  try {
    const endpoint = query || type || orderBy ? "anime" : "top/anime";
    const response = await fetch("https://api.jikan.moe/v4/" + endpoint + "?" + params.toString(), {
      next: { revalidate: query ? 300 : 1800 }, signal: AbortSignal.timeout(8000), headers: { Accept: "application/json" },
    });
    if (!response.ok) throw new Error("Jikan API returned " + response.status);
    const payload = await response.json() as JikanResponse;
    return NextResponse.json({ data: (payload.data ?? []).map(fromJikan), pagination: payload.pagination ?? { has_next_page: false }, fallback: false }, {
      headers: { "Cache-Control": query ? "private, max-age=30" : "public, s-maxage=1800, stale-while-revalidate=3600" },
    });
  } catch {
    const fallbackData = DEMO_ANIME.filter((item) => {
      const matchQuery = !query || [item.title, item.titleEnglish, item.titleJapanese].some((value) => value?.toLowerCase().includes(query.toLowerCase()));
      const matchType = !type || type === "Все" || item.type === type;
      return matchQuery && matchType;
    });
    return NextResponse.json({ data: fallbackData, pagination: { has_next_page: false }, fallback: true });
  }
}
