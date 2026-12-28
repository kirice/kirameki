"use client";
import { useEffect, useMemo, useState } from "react";
import { Search, SlidersHorizontal, X, ArrowUpDown } from "lucide-react";
import { AnimeCard } from "@/components/anime-card";
import { DEMO_ANIME, type Anime } from "@/lib/anime";

const genres = [
  { label: "Экшен", value: "Action" }, { label: "Приключения", value: "Adventure" },
  { label: "Фэнтези", value: "Fantasy" }, { label: "Романтика", value: "Romance" },
  { label: "Драма", value: "Drama" }, { label: "Комедия", value: "Comedy" },
  { label: "Ужасы", value: "Horror" }, { label: "Триллер", value: "Suspense" },
  { label: "Фантастика", value: "Sci-Fi" }, { label: "Повседневность", value: "Slice of Life" },
  { label: "Спорт", value: "Sports" }, { label: "Детектив", value: "Mystery" },
  { label: "Психология", value: "Psychological" },
];
export function CatalogExplorer() {
  const [anime, setAnime] = useState<Anime[]>(DEMO_ANIME);
  const [query, setQuery] = useState(""); const [genre, setGenre] = useState("Все");
  const [type, setType] = useState("Все"); const [sort, setSort] = useState("popular");
  const [year, setYear] = useState("Все"); const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true); const [loading, setLoading] = useState(true);
  const [fallback, setFallback] = useState(false); const [filtersOpen, setFiltersOpen] = useState(false);
  useEffect(() => {
    const controller = new AbortController();
    const timeout = window.setTimeout(async () => {
      setLoading(true); setFallback(false);
      try {
        const params = new URLSearchParams({ limit: "24", page: String(page) });
        if (query.trim()) params.set("q", query.trim());
        if (type !== "Все") params.set("type", type);
        if (sort === "score") params.set("order_by", "score");
        if (sort === "title") params.set("order_by", "title");
        if (sort === "newest") params.set("order_by", "start_date");
        const response = await fetch("/api/anime?" + params.toString(), { signal: controller.signal });
        if (!response.ok) throw new Error("Не удалось загрузить каталог");
        const payload = await response.json() as { data: Anime[]; pagination?: { has_next_page?: boolean }; fallback?: boolean };
        setAnime((current) => page === 1 ? payload.data : [...current, ...payload.data.filter((item) => !current.some((existing) => existing.id === item.id))]);
        setHasMore(payload.pagination?.has_next_page ?? false); setFallback(Boolean(payload.fallback));
      } catch (error) {
        if (!(error instanceof DOMException && error.name === "AbortError")) {
          setFallback(true); if (page === 1) setAnime(DEMO_ANIME); setHasMore(false);
        }
      } finally { if (!controller.signal.aborted) setLoading(false); }
    }, 250);
    return () => { window.clearTimeout(timeout); controller.abort(); };
  }, [query, type, sort, page]);

  const visible = useMemo(() => anime.filter((item) => {
    const selectedGenre = genres.find((itemGenre) => itemGenre.label === genre);
    const matchesGenre = genre === "Все" || item.genres.some((value) =>
      value.toLowerCase().includes((selectedGenre?.value ?? genre).toLowerCase()) ||
      value.toLowerCase().includes(genre.toLowerCase())
    ) || item.genres.length === 0;
    return matchesGenre && (year === "Все" || String(item.year) === year);
  }), [anime, genre, year]);
  const reset = () => { setQuery(""); setGenre("Все"); setType("Все"); setYear("Все"); setSort("popular"); setPage(1); };

  return <main className="container page-shell">
    <section className="page-intro"><div className="eyebrow"><span className="eyebrow-line" /> БИБЛИОТЕКА ИСТОРИЙ</div><h1>Исследуй <span>аниме.</span></h1><p>От культовой классики до новых открытий. Найди историю, которая останется с тобой.</p>
      <div className="catalog-search"><Search size={19} /><input value={query} onChange={(event) => { setQuery(event.target.value); setPage(1); }} placeholder="Название, оригинальное имя..." aria-label="Поиск по каталогу" />{query && <button type="button" onClick={() => { setQuery(""); setPage(1); }} aria-label="Очистить поиск"><X size={17} /></button>}<kbd>ENTER</kbd></div>
    </section>
    <div className="catalog-toolbar"><div className="catalog-result-count"><span>{visible.length}</span> произведений в подборке</div><div className="catalog-toolbar-actions">
      <button className={"filter-toggle" + (filtersOpen ? " is-active" : "")} type="button" onClick={() => setFiltersOpen((open) => !open)}><SlidersHorizontal size={16} /> Фильтры</button>
      <label className="sort-select"><ArrowUpDown size={15} /><select value={sort} onChange={(event) => { setSort(event.target.value); setPage(1); }} aria-label="Сортировка"><option value="popular">Популярные</option><option value="score">По рейтингу</option><option value="newest">Сначала новые</option><option value="title">По названию</option></select></label>
    </div></div>
    {filtersOpen && <section className="filter-panel"><div className="filter-group"><strong>Жанр</strong><div className="filter-chips">{["Все", ...genres.map((item) => item.label)].map((item) => <button type="button" key={item} onClick={() => setGenre(item)} className={genre === item ? "selected" : ""}>{item}</button>)}</div></div>
      <div className="filter-row"><label>Тип произведения<select value={type} onChange={(event) => { setType(event.target.value); setPage(1); }}><option>Все</option><option>TV</option><option>Movie</option><option>OVA</option><option>ONA</option><option>Special</option></select></label>
        <label>Год выхода<select value={year} onChange={(event) => setYear(event.target.value)}><option>Все</option>{Array.from({ length: 27 }, (_, index) => String(new Date().getFullYear() - index)).map((item) => <option key={item}>{item}</option>)}</select></label><button type="button" className="reset-filters" onClick={reset}>Сбросить фильтры <X size={14} /></button></div>
    </section>}
    {fallback && <div className="source-note">Внешний источник сейчас недоступен. Показана локальная демонстрационная подборка.</div>}
    {loading && <div className="loading-line"><span /> Обновляем подборку...</div>}
    <section className="catalog-grid" aria-live="polite">{visible.map((item, index) => <AnimeCard key={item.id} anime={item} index={index} />)}</section>
    {!loading && visible.length === 0 && <div className="empty-state"><Search size={28} /><h2>Пока ничего не найдено</h2><p>Попробуй изменить поисковый запрос или настройки фильтров.</p><button className="button button-outline" type="button" onClick={reset}>Сбросить поиск</button></div>}
    {hasMore && visible.length > 0 && <div className="load-more"><button className="button button-outline" type="button" disabled={loading} onClick={() => setPage((current) => current + 1)}>{loading ? "Загрузка..." : "Загрузить ещё"}</button></div>}
    <p className="catalog-source">Метаданные предоставляются Jikan API. Рейтинги и сведения могут обновляться с задержкой.</p>
  </main>;
}
