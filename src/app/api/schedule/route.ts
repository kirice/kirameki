import { NextResponse } from "next/server";
import { fromJikan, type JikanAnime } from "@/lib/anime";

export const revalidate = 900;
const validDays = new Set(["monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday"]);

interface ScheduleAnime extends JikanAnime {
  broadcast?: { string?: string | null; time?: string | null; timezone?: string | null; day?: string | null };
}

export async function GET(request: Request) {
  const incoming = new URL(request.url);
  const requestedDay = incoming.searchParams.get("day")?.toLowerCase() ?? "monday";
  const day = validDays.has(requestedDay) ? requestedDay : "monday";
  try {
    const response = await fetch("https://api.jikan.moe/v4/schedules?filter=" + day + "&limit=25", {
      next: { revalidate: 900 }, signal: AbortSignal.timeout(8000), headers: { Accept: "application/json" },
    });
    if (!response.ok) throw new Error("Schedule source unavailable");
    const payload = await response.json() as { data?: ScheduleAnime[] };
    const data = (payload.data ?? []).map((item) => ({
      anime: fromJikan(item),
      time: item.broadcast?.time ?? item.broadcast?.string ?? null,
      timezone: item.broadcast?.timezone ?? null,
      broadcastDay: item.broadcast?.day ?? null,
    }));
    return NextResponse.json({ data, fallback: false });
  } catch {
    return NextResponse.json({ data: [], fallback: true });
  }
}
