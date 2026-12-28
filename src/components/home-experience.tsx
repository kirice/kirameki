"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowDown, ArrowLeft, ArrowRight, BookOpen, BookmarkPlus, Sparkles, Star } from "lucide-react";
import { AnimeCard } from "@/components/anime-card";
import { useLibrary } from "@/components/library-provider";
import { CATALOG_SEED } from "@/lib/catalog-seed";
import { getAnimeHref, type Anime } from "@/lib/anime";

const collections = [
  { eyebrow: "ТИШИНА МЕЖДУ СЛОВ", title: "Истории, которые остаются", copy: "Аниме о памяти, взрослении и маленьких моментах, меняющих всё.", tag: "Драма и повседневность", tone: "lavender" },
  { eyebrow: "ЗА ГРАНЬЮ РЕАЛЬНОГО", title: "Миры без правил", copy: "Необычные вселенные, сильные герои и приключения за пределами привычного.", tag: "Фэнтези и фантастика", tone: "pink" },
  { eyebrow: "ИГРА РАЗУМА", title: "Каждая деталь важна", copy: "Загадки, психологические дуэли и истории, которые хочется обсуждать.", tag: "Триллеры и тайны", tone: "cyan" },
];

export function HomeExperience() {
  const [anime, setAnime] = useState<Anime[]>(CATALOG_SEED.slice(0, 16));
  const [activeSlide, setActiveSlide] = useState(0);
  const [paused, setPaused] = useState(false);
  const railRef = useRef<HTMLDivElement>(null);
  const { entries } = useLibrary();
  const heroSlides = anime.slice(0, 4);
  const hero = heroSlides[activeSlide] ?? CATALOG_SEED[0];

  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/anime?limit=16", { signal: controller.signal })
      .then((response) => response.ok ? response.json() : Promise.reject(new Error("Anime feed unavailable")))
      .then((payload: { data?: Anime[] }) => {
        if (payload.data && payload.data.length > 0) {
          setAnime(payload.data);
          setActiveSlide(0);
        }
      }).catch(() => undefined);
    return () => controller.abort();
  }, []);

  useEffect(() => {
    if (paused || heroSlides.length < 2) return;
    const timer = window.setInterval(() => setActiveSlide((current) => (current + 1) % heroSlides.length), 8000);
    return () => window.clearInterval(timer);
  }, [paused, heroSlides.length]);

  const scrollRail = (direction: "left" | "right") => {
    railRef.current?.scrollBy({ left: direction === "left" ? -560 : 560, behavior: "smooth" });
  };

  return (
    <main>
      <section className="hero-wrap container" onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}>
        <div className="hero-panel" style={(hero.banner || hero.image) ? { backgroundImage: "linear-gradient(90deg, rgba(8,8,19,.98) 0%, rgba(8,8,19,.88) 32%, rgba(8,8,19,.26) 76%, rgba(8,8,19,.12) 100%), linear-gradient(0deg, #090914 0%, transparent 36%), url(" + (hero.banner || hero.image) + ")" } : undefined}>
          <div className="hero-grain" /><div className="hero-orbit hero-orbit-one" /><div className="hero-orbit hero-orbit-two" />
          <div className="hero-content">
            <div className="eyebrow"><span className="eyebrow-line" /><Sparkles size={14} /> ВАША СЛЕДУЮЩАЯ ИСТОРИЯ</div>
            <div className="editor-pick"><span className="editor-dot" /> ВЫБОР KIRAMEKI</div>
            <h1>{hero.titleEnglish || hero.title}<span className="hero-title-dot">.</span></h1>
            <p className="hero-japanese">{hero.title !== hero.titleEnglish ? hero.title : "ANIME · STORIES · DISCOVERY"}</p>
            <p className="hero-description">{hero.synopsis}</p>
            <div className="hero-meta">
              {hero.score !== null && <span className="hero-rating"><Star size={15} fill="currentColor" /> {hero.score.toFixed(1)}</span>}
              <span>{hero.year ?? "—"}</span><i /><span>{hero.type ?? "Аниме"}</span><i /><span>{hero.episodes ? hero.episodes + " серий" : "Количество серий уточняется"}</span>
            </div>
            <div className="hero-genres">{hero.genres.slice(0, 3).map((genre) => <span key={genre}>{genre}</span>)}</div>
            <div className="hero-actions">
              <Link className="button button-primary" href={getAnimeHref(hero)}><BookOpen size={16} /> Об этом аниме</Link>
              <Link className="button button-quiet" href="/catalog">Исследовать каталог <ArrowRight size={16} /></Link>
            </div>
          </div>
          <div className="hero-side-note"><span>01</span><i /> ОТКРОЙ СВОЮ ИСТОРИЮ</div>
          <div className="hero-bottom">
            <span className="hero-scroll"><ArrowDown size={14} /> ЛИСТАЙТЕ, ЧТОБЫ ОТКРЫТЬ БОЛЬШЕ</span>
            <div className="hero-controls">
              <span className="hero-counter">0{activeSlide + 1} <i /> 0{heroSlides.length}</span>
              <button type="button" aria-label="Предыдущая история" onClick={() => setActiveSlide((current) => (current - 1 + heroSlides.length) % heroSlides.length)}><ArrowLeft size={17} /></button>
              <button type="button" aria-label="Следующая история" onClick={() => setActiveSlide((current) => (current + 1) % heroSlides.length)}><ArrowRight size={17} /></button>
            </div>
          </div>
        </div>
      </section>

      <section className="section-block container">
        <div className="section-heading">
          <div><div className="eyebrow"><span className="eyebrow-line" /> НАЧНИ СВОЁ ПУТЕШЕСТВИЕ</div><h2>Выбрано <span>для тебя</span></h2><p>Произведения, с которых приятно начать знакомство с KIRAMEKI.</p></div>
          <Link className="text-link" href="/catalog">Весь каталог <ArrowRight size={16} /></Link>
        </div>
        <div className="anime-rail-wrap">
          <div className="anime-rail" ref={railRef}>{anime.slice(0, 8).map((item, index) => <AnimeCard key={item.id} anime={item} index={index} />)}</div>
          <div className="rail-controls"><button type="button" onClick={() => scrollRail("left")} aria-label="Прокрутить назад"><ArrowLeft size={16} /></button><button type="button" onClick={() => scrollRail("right")} aria-label="Прокрутить вперёд"><ArrowRight size={16} /></button></div>
        </div>
      </section>

      <section className="editorial-section"><div className="container">
        <div className="section-heading section-heading-light"><div><div className="eyebrow"><span className="eyebrow-line" /> РЕДАКЦИОННЫЙ ВЗГЛЯД</div><h2>Не просто <span>смотреть.</span></h2><p>Настроение — тоже способ найти новую историю.</p></div></div>
        <div className="editorial-grid">{collections.map((collection, index) => <Link href="/catalog" className={"editorial-card editorial-" + collection.tone} key={collection.title}>
          <div className="editorial-number">0{index + 1}</div><div className="editorial-art"><span /><span /><span /></div>
          <div className="editorial-copy"><span>{collection.eyebrow}</span><h3>{collection.title}</h3><p>{collection.copy}</p><b>{collection.tag} <ArrowRight size={15} /></b></div>
        </Link>)}</div>
      </div></section>

      <section className="section-block container library-teaser">
        <div className="library-teaser-copy"><div className="eyebrow"><span className="eyebrow-line" /> ТВОЯ ЛИЧНАЯ ВСЕЛЕННАЯ</div><h2>Собери свою <span>коллекцию.</span></h2><p>Сохраняй понравившиеся тайтлы, отмечай просмотренное и возвращайся к историям в удобное время.</p><Link href="/my-list" className="button button-outline">Открыть коллекцию <ArrowRight size={16} /></Link></div>
        <div className="library-stats"><div className="library-stat-orbit"><Sparkles size={24} /><span>{entries.length.toString().padStart(2, "0")}</span><small>В ТВОЕЙ КОЛЛЕКЦИИ</small></div><div className="library-stat-caption"><BookmarkPlus size={16} /> Коллекция хранится в этом браузере</div></div>
      </section>

      <section className="closing-banner container"><div className="closing-star"><Sparkles size={22} /></div><div><span>ТВОЙ МИР. ТВОИ ИСТОРИИ.</span><h2>В каждой истории есть <em>что-то твоё.</em></h2></div><Link href="/catalog" className="button button-primary">Найти своё аниме <ArrowRight size={16} /></Link></section>
    </main>
  );
}
