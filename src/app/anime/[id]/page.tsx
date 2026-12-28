import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AnimeDetail } from "@/components/anime-detail";
import { fromJikan, getDemoAnime, type JikanAnime } from "@/lib/anime";

interface AnimeResponse { data?: JikanAnime }

async function loadAnime(id: number) {
  try {
    const response = await fetch("https://api.jikan.moe/v4/anime/" + id + "/full", {
      next: { revalidate: 3600 }, signal: AbortSignal.timeout(7000),
    });
    if (response.ok) {
      const payload = await response.json() as AnimeResponse;
      if (payload.data) return fromJikan(payload.data);
    }
  } catch {
    // Keep the page usable with the local sample if the upstream API is unavailable.
  }
  return getDemoAnime(id);
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  const anime = await loadAnime(Number(id));
  return { title: anime ? (anime.titleEnglish || anime.title) : "Аниме не найдено", description: anime?.synopsis ?? "Информация об аниме в каталоге KIRAMEKI." };
}

export default async function AnimePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const numericId = Number(id);
  if (!Number.isInteger(numericId) || numericId <= 0) notFound();
  const anime = await loadAnime(numericId);
  if (!anime) notFound();
  return <AnimeDetail anime={anime} />;
}
