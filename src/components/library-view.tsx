"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Bookmark, Compass, Trash2 } from "lucide-react";
import { useLibrary } from "@/components/library-provider";
import { AnimeCard } from "@/components/anime-card";
import type { LibraryStatus } from "@/lib/anime";

const tabs: Array<{ id: "all" | LibraryStatus; label: string }> = [
  { id: "all", label: "Всё" }, { id: "watching", label: "Смотрю" }, { id: "planned", label: "В планах" },
  { id: "completed", label: "Просмотрено" }, { id: "paused", label: "Отложено" }, { id: "dropped", label: "Брошено" },
];

export function LibraryView() {
  const { entries, setStatus, remove, isReady } = useLibrary();
  const [activeTab, setActiveTab] = useState<"all" | LibraryStatus>("all");
  const [query, setQuery] = useState("");
  const filtered = useMemo(() => entries.filter((entry) => {
    const tabMatch = activeTab === "all" || entry.status === activeTab;
    const queryMatch = entry.anime.title.toLowerCase().includes(query.toLowerCase()) || (entry.anime.titleEnglish ?? "").toLowerCase().includes(query.toLowerCase());
    return tabMatch && queryMatch;
  }), [activeTab, entries, query]);

  return (
    <main className="container page-shell">
      <section className="page-intro"><div className="eyebrow"><span className="eyebrow-line" /> ТВОЁ ЛИЧНОЕ ПРОСТРАНСТВО</div><h1>Моя <span>коллекция.</span></h1><p>Место для историй, к которым хочется вернуться. Изменения сохраняются в этом браузере.</p></section>
      <div className="library-summary">
        <div><span>{entries.length.toString().padStart(2, "0")}</span><small>ВСЕГО ТАЙТЛОВ</small></div>
        <div><span>{entries.filter((entry) => entry.status === "completed").length.toString().padStart(2, "0")}</span><small>ПРОСМОТРЕНО</small></div>
        <div><span>{entries.filter((entry) => entry.status === "watching").length.toString().padStart(2, "0")}</span><small>СМОТРЮ СЕЙЧАС</small></div>
      </div>
      <div className="library-toolbar">
        <div className="library-tabs" role="tablist" aria-label="Статус произведения">{tabs.map((tab) => <button type="button" role="tab" aria-selected={activeTab === tab.id} className={activeTab === tab.id ? "active" : ""} key={tab.id} onClick={() => setActiveTab(tab.id)}>{tab.label}</button>)}</div>
        <input className="library-filter" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Найти в коллекции..." aria-label="Поиск в коллекции" />
      </div>
      {!isReady ? <div className="loading-line"><span /> Загружаем твою коллекцию...</div> : filtered.length > 0 ? (
        <div className="library-list-grid">{filtered.map((entry, index) => <div className="library-item" key={entry.anime.id}>
          <AnimeCard anime={entry.anime} index={index} />
          <div className="library-item-bottom"><label>Статус<select value={entry.status} onChange={(event) => setStatus(entry.anime, event.target.value as LibraryStatus)}>
            <option value="watching">Смотрю</option><option value="planned">В планах</option><option value="completed">Просмотрено</option><option value="paused">Отложено</option><option value="dropped">Брошено</option>
          </select></label><button type="button" onClick={() => remove(entry.anime.id)} aria-label={"Удалить " + entry.anime.title} title="Удалить из коллекции"><Trash2 size={15} /></button></div>
        </div>)}</div>
      ) : <div className="empty-state"><Bookmark size={30} /><h2>{entries.length === 0 ? "Твоя история начинается здесь" : "В этой части коллекции пока пусто"}</h2><p>{entries.length === 0 ? "Добавляй аниме в коллекцию с помощью значка закладки на карточке." : "Попробуй выбрать другой статус или найти произведение в каталоге."}</p><Link className="button button-primary" href="/catalog"><Compass size={16} /> Перейти в каталог</Link></div>}
    </main>
  );
}
