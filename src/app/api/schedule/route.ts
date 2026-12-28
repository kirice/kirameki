import { NextResponse } from "next/server";
import { fromAniList, type AniListMedia } from "@/lib/anime";
import { ANILIST_MEDIA_FIELDS, requestAniList } from "@/lib/anilist";
import { getNextWeekdayRange, type WeekdayId } from "@/lib/schedule";

export const revalidate = 300;

const validDays = new Set<WeekdayId>([
  "monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday",
]);

interface AniListSchedule {
  airingAt: number;
  episode: number;
  media: AniListMedia;
}
interface AniListSchedulePage {
  Page: {
    pageInfo: { hasNextPage: boolean };
    airingSchedules: AniListSchedule[];
  };
}

const SCHEDULE_QUERY = [
  "query Schedule($from: Int!, $to: Int!) {",
  "  Page(page: 1, perPage: 50) {",
  "    pageInfo { hasNextPage }",
  "    airingSchedules(airingAt_greater: $from, airingAt_lesser: $to, sort: TIME) {",
  "      airingAt",
  "      episode",
  "      media {",
  ANILIST_MEDIA_FIELDS,
  "      }",
  "    }",
  "  }",
  "}",
].join("\n");

export async function GET(request: Request) {
  const incoming = new URL(request.url);
  const requestedDay = incoming.searchParams.get("day")?.toLowerCase() ?? "monday";
  const day: WeekdayId = validDays.has(requestedDay as WeekdayId) ? requestedDay as WeekdayId : "monday";
  const timezone = incoming.searchParams.get("timezone")?.slice(0, 80) || "UTC";
  const range = getNextWeekdayRange(day, timezone);

  try {
    const payload = await requestAniList<AniListSchedulePage>(
      SCHEDULE_QUERY,
      { from: range.from, to: range.to },
      { revalidate: 300, timeoutMs: 10000 },
    );
    const now = Math.floor(Date.now() / 1000);
    const schedules = payload.Page.airingSchedules
      .filter((entry) => entry.airingAt >= now && entry.media)
      .sort((a, b) => a.airingAt - b.airingAt);
    const data = schedules.map((entry) => ({
      anime: fromAniList(entry.media),
      episode: entry.episode,
      airingAt: entry.airingAt,
      time: new Intl.DateTimeFormat("ru-RU", {
        timeZone: range.timezone, hour: "2-digit", minute: "2-digit", hourCycle: "h23",
      }).format(new Date(entry.airingAt * 1000)),
      timezone: range.timezone,
      broadcastDay: day,
    }));

    return NextResponse.json({
      data, date: range.date, timezone: range.timezone,
      source: "anilist", fallback: false, hasMore: payload.Page.pageInfo.hasNextPage,
    }, {
      headers: { "Cache-Control": "public, s-maxage=300, stale-while-revalidate=900" },
    });
  } catch {
    return NextResponse.json({
      data: [], date: range.date, timezone: range.timezone,
      source: "offline", fallback: true, hasMore: false,
    }, {
      headers: { "Cache-Control": "public, s-maxage=60, stale-while-revalidate=300" },
    });
  }
}
