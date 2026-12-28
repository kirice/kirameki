"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, Bookmark, Check, Clock3, Info, Star } from "lucide-react";
import { useLibrary } from "@/components/library-provider";
import type { Anime, LibraryStatus } from "@/lib/anime";

const statusOptions: Array<{ value: LibraryStatus; label: string }> = [
  { value: "watching", label: "Смотрю" }, { value: "planned", label: "Запланировано" },
  { value: "completed", label: "Просмотрено" }, { value: "paused", label: "Отложено" }, { value: "dropped", label: "Брошено" },
];

export function AnimeDetail({ anime }: { anime: Anime }) {
  const { entries, isSaved, toggleSaved, setStatus } = useLibrary();
  const [tab, setTab] = useState("overview");
  const saved = isSaved(anime.id);
  const current = entries.find((entry) => entry.anime.id === anime.id);
  const heroArt = anime.banner || anime.image;
  const hasSynopsis = Boolean(anime.synopsis?.trim()) && anime.synopsis !== "Описание пока не добавлено." && !anime.synopsis.startsWith("Основные сведения и постер") && !anime.synopsis.startsWith("Произведение в жанрах:");

  return (
    <main className="container detail-shell">
      <Link className="back-link" href="/catalog"><ArrowLeft size={15} /> Вернуться в каталог</Link>
      <section className="detail-hero" style={heroArt ? { backgroundImage: "linear-gradient(90deg, #090914 0%, rgba(9,9,20,.93) 43%, rgba(9,9,20,.34) 100%), linear-gradient(0deg,#090914,transparent 50%), url(" + heroArt + ")" } : undefined}>
        <div className="detail-poster" style={anime.image ? { backgroundImage: "url(" + anime.image + ")" } : undefined}><span>K.</span></div>
        <div className="detail-copy">
          <div className="eyebrow"><span className="eyebrow-line" /> KIRAMEKI TITLE ARCHIVE</div>
          <h1>{anime.titleEnglish || anime.title}</h1>
          {anime.title !== (anime.titleEnglish || anime.title) && <p className="detail-japanese">{anime.title}</p>}
          <div className="detail-meta">
            {anime.score !== null && <span className="hero-rating"><Star size={15} fill="currentColor" /> {anime.score.toFixed(1)}</span>}
            <span>{anime.year ?? "Год не указан"}</span><i /><span>{anime.type ?? "Тип не указан"}</span><i /><span>{anime.episodes ? anime.episodes + " эпизодов" : "Эпизоды не указаны"}</span>
          </div>
          {hasSynopsis && <p className="detail-synopsis">{anime.synopsis}</p>}
          <div className="hero-genres">{anime.genres.slice(0, 5).map((genre) => <span key={genre}>{genre}</span>)}</div>
          <div className="detail-actions">
            <button className="button button-primary" type="button" onClick={() => toggleSaved(anime)}>{saved ? <Check size={16} /> : <Bookmark size={16} />}{saved ? "В коллекции" : "Добавить в коллекцию"}</button>
            <label className="status-select"><Clock3 size={15} /><select value={current?.status ?? ""} onChange={(event) => { if (event.target.value) setStatus(anime, event.target.value as LibraryStatus); }} aria-label="Статус просмотра"><option value="" disabled>Статус просмотра</option>{statusOptions.map((option) => <option value={option.value} key={option.value}>{option.label}</option>)}</select></label>
          </div>
        </div>
      </section>
      <section className="detail-content">
        <div className="detail-tabs" role="tablist" aria-label="Информация об аниме">
          <button type="button" role="tab" aria-selected={tab === "overview"} className={tab === "overview" ? "active" : ""} onClick={() => setTab("overview")}>Обзор</button>
          <button type="button" role="tab" aria-selected={tab === "episodes"} className={tab === "episodes" ? "active" : ""} onClick={() => setTab("episodes")}>Эпизоды</button>
        </div>
        {tab === "overview" ? (
          <div className="detail-overview">
            <div><h2>Об этой истории</h2>{hasSynopsis ? <p>{anime.synopsis}</p> : <p className="detail-note">Подробный синопсис для этой записи пока недоступен. Здесь показаны проверяемые сведения, рейтинг, формат и жанры.</p>}<p className="detail-note">Сведения о произведении могут обновляться из внешнего каталога.</p></div>
            <aside><h3>Информация</h3><dl>
              <div><dt>Оригинальное название</dt><dd>{anime.titleJapanese || "Не указано"}</dd></div>
              <div><dt>Год</dt><dd>{anime.year ?? "Не указан"}</dd></div>
              <div><dt>Формат</dt><dd>{anime.type ?? "Не указан"}</dd></div>
              <div><dt>Эпизоды</dt><dd>{anime.episodes ?? "Не указано"}</dd></div>
              <div><dt>Статус</dt><dd>{anime.status ?? "Не указан"}</dd></div>
            </dl></aside>
          </div>
        ) : (
          <div className="episodes-unavailable">
            <Info size={25} /><h2>Эпизодный раздел пока не подключён</h2>
            <p>На этой странице доступны сведения о произведении и личный статус просмотра. Список серий и видеоплеер появятся отдельным этапом.</p>
            <p className="detail-note">KIRAMEKI не размещает нелицензионные серии и не выдаёт внешние ссылки за встроенный просмотр.</p>
          </div>
        )}
      </section>
    </main>
  );
}
