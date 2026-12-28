"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Bookmark, Command, Menu, Search, Sparkles, X } from "lucide-react";
import { useLibrary } from "@/components/library-provider";
import { getAnimeHref, type Anime } from "@/lib/anime";

const navigation = [
  { href: "/", label: "Главная" },
  { href: "/catalog", label: "Каталог" },
  { href: "/schedule", label: "Расписание" },
  { href: "/my-list", label: "Моя коллекция" },
];

export function SiteHeader() {
  const pathname = usePathname();
  const { entries } = useLibrary();
  const [searchOpen, setSearchOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<Anime[]>([]);
  const [searching, setSearching] = useState(false);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setSearchOpen(true);
      }
      if (event.key === "Escape") setSearchOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  useEffect(() => {
    if (!searchOpen || query.trim().length < 2) return;
    const controller = new AbortController();
    const timeout = window.setTimeout(async () => {
      try {
        const response = await fetch("/api/anime?q=" + encodeURIComponent(query.trim()) + "&limit=6", { signal: controller.signal });
        if (!response.ok) throw new Error("Search failed");
        const payload = await response.json() as { data: Anime[] };
        setResults(payload.data);
      } catch (error) {
        if (!(error instanceof DOMException && error.name === "AbortError")) setResults([]);
      } finally {
        if (!controller.signal.aborted) setSearching(false);
      }
    }, 280);
    return () => { window.clearTimeout(timeout); controller.abort(); };
  }, [query, searchOpen]);

  const closeSearch = () => { setSearchOpen(false); setQuery(""); setResults([]); setSearching(false); };

  return (
    <>
      <header className="site-header">
        <div className="header-inner">
          <Link className="brand" href="/" aria-label="KIRAMEKI — на главную">
            <span className="brand-mark"><Sparkles size={19} strokeWidth={1.8} /></span>
            <span className="brand-word">KIRAMEKI<span className="brand-dot">.</span></span>
          </Link>
          <nav className="desktop-nav" aria-label="Основная навигация">
            {navigation.map((item) => <Link key={item.href} href={item.href} className={"nav-link" + (pathname === item.href ? " is-active" : "")}>{item.label}</Link>)}
          </nav>
          <div className="header-actions">
            <button className="icon-button search-trigger" type="button" onClick={() => setSearchOpen(true)} aria-label="Поиск">
              <Search size={18} /><span className="search-trigger-label">Поиск</span><kbd><Command size={11} /> K</kbd>
            </button>
            <Link className="icon-button collection-trigger" href="/my-list" aria-label={"Моя коллекция, " + entries.length + " произведений"}>
              <Bookmark size={18} />{entries.length > 0 && <span className="count-dot">{entries.length > 9 ? "9+" : entries.length}</span>}
            </Link>
            <button className="icon-button mobile-menu-trigger" type="button" onClick={() => setMobileOpen((open) => !open)} aria-label={mobileOpen ? "Закрыть меню" : "Открыть меню"}>
              {mobileOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>
        {mobileOpen && <nav className="mobile-nav" aria-label="Мобильная навигация">{navigation.map((item) => <Link key={item.href} href={item.href} onClick={() => setMobileOpen(false)} className={pathname === item.href ? "is-active" : ""}>{item.label}</Link>)}</nav>}
      </header>
      {searchOpen && (
        <div className="search-overlay" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) closeSearch(); }}>
          <section className="search-dialog" role="dialog" aria-modal="true" aria-label="Поиск аниме">
            <div className="search-dialog-top">
              <Search size={20} />
              <input autoFocus value={query} onChange={(event) => {
                const value = event.target.value;
                setQuery(value);
                setSearching(value.trim().length >= 2);
                if (value.trim().length < 2) setResults([]);
              }} placeholder="Название аниме, жанр или персонаж..." aria-label="Поисковый запрос" />
              <button className="icon-button" type="button" onClick={closeSearch} aria-label="Закрыть поиск"><X size={18} /></button>
            </div>
            <div className="search-dialog-body">
              {query.trim().length < 2 ? <div className="search-hint"><Sparkles size={17} /> Начните вводить название. Поиск по каталогу AniList.</div>
                : searching ? <div className="search-hint">Ищем подходящие истории...</div>
                : results.length === 0 ? <div className="search-hint">Ничего не найдено. Попробуйте другое название.</div>
                : <div className="search-results">{results.map((anime) => <Link href={getAnimeHref(anime)} className="search-result" key={anime.id} onClick={closeSearch}>
                    <span className="search-result-art" style={anime.image ? { backgroundImage: "url(" + anime.image + ")" } : undefined} />
                    <span className="search-result-copy"><strong>{anime.title}</strong><small>{[anime.year, anime.type, anime.score ? "★ " + anime.score.toFixed(1) : null].filter(Boolean).join(" · ")}</small></span>
                  </Link>)}</div>}
            </div>
            <div className="search-dialog-footer"><span>ESC — закрыть</span><span>Данные: AniList</span></div>
          </section>
        </div>
      )}
    </>
  );
}
