const ANILIST_ENDPOINT = "https://graphql.anilist.co";

interface AniListEnvelope<T> {
  data?: T;
  errors?: Array<{ message?: string; status?: number }>;
}

type AniListVariable = string | number | boolean | string[] | number[] | null | undefined;

export async function requestAniList<T>(
  query: string,
  variables: Record<string, AniListVariable>,
  options: { revalidate?: number; timeoutMs?: number } = {},
): Promise<T> {
  const response = await fetch(ANILIST_ENDPOINT, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
      "User-Agent": "KIRAMEKI/0.1 (anime discovery app)",
    },
    body: JSON.stringify({ query, variables }),
    cache: "force-cache",
    next: { revalidate: options.revalidate ?? 600, tags: ["anilist"] },
    signal: AbortSignal.timeout(options.timeoutMs ?? 8000),
  });

  if (!response.ok) {
    const retryAfter = response.headers.get("Retry-After");
    throw new Error("AniList API returned " + response.status + (retryAfter ? " (retry after " + retryAfter + "s)" : ""));
  }

  const payload = await response.json() as AniListEnvelope<T>;
  if (payload.errors?.length) {
    throw new Error(payload.errors.map((error) => error.message ?? "AniList GraphQL error").join("; "));
  }
  if (!payload.data) throw new Error("AniList returned an empty GraphQL response");
  return payload.data;
}

export const ANILIST_MEDIA_FIELDS = [
  "id", "idMal",
  "title { romaji english native }",
  "coverImage { extraLarge large }",
  "bannerImage",
  "startDate { year }",
  "seasonYear",
  "averageScore",
  "format",
  "episodes",
  "status",
  "genres",
  "description",
  "siteUrl",
].join("\n");
