"use client";

import Link from "next/link";
import { Bookmark, Star } from "lucide-react";
import { useLibrary } from "@/components/library-provider";
import { getAnimeHref, type Anime } from "@/lib/anime";

export function AnimeCard({ anime, index = 0 }: { anime: Anime; index?: number }) {
  const { isSaved, toggleSaved } = useLibrary();
  const saved = isSaved(anime.id);
  const hue = (anime.id * 37) % 360;

  return (
    <article className="anime-card" style={{ animationDelay: Math.min(index * 45, 360) + "ms" }}>
      <Link className="anime-card-link" href={getAnimeHref(anime)} aria-label={"Открыть " + anime.title}>
        <div className="anime-poster" style={{
          backgroundColor: "hsl(" + hue + " 30% 18%)",
          backgroundImage: anime.image ? undefined : "radial-gradient(circle at 75% 20%, hsla(" + hue + ", 74%, 62%, .38), transparent 35%), linear-gradient(145deg, hsl(" + hue + " 34% 25%), #111020 72%)",
        }}>
          {anime.image && <img className="anime-poster-image" src={anime.image} alt={"Постер аниме " + (anime.titleEnglish || anime.title)} loading={index > 3 ? "lazy" : "eager"} decoding="async" />}
          <span className="poster-type">{anime.type ?? "АНИМЕ"}</span>
          {anime.score !== null && <span className="poster-score"><Star size={12} fill="currentColor" /> {anime.score.toFixed(1)}</span>}
          <span className="poster-watermark">K.</span>
        </div>
        <div className="anime-card-info">
          <h3>{anime.titleEnglish || anime.title}</h3>
          <p>{[anime.year, anime.genres[0], anime.episodes ? anime.episodes + " эп." : null].filter(Boolean).join(" · ") || "Открыть описание"}</p>
        </div>
      </Link>
      <button className={"card-save-button" + (saved ? " is-saved" : "")} type="button"
        onClick={() => toggleSaved(anime)} aria-label={saved ? "Убрать из моей коллекции" : "Добавить в мою коллекцию"}>
        <Bookmark size={16} fill={saved ? "currentColor" : "none"} />
      </button>
    </article>
  );
}
