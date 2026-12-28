"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { CalendarDays, Clock3, Info, Radio } from "lucide-react";
import Link from "next/link";
import { AnimeCard } from "@/components/anime-card";
import { CATALOG_SEED } from "@/lib/catalog-seed";
import { getAnimeHref, type Anime } from "@/lib/anime";
import type { WeekdayId } from "@/lib/schedule";

const days: Array<{ id: WeekdayId; label: string }> = [
  { id: "monday", label: "Пн" }, { id: "tuesday", label: "Вт" }, { id: "wednesday", label: "Ср" },
  { id: "thursday", label: "Чт" }, { id: "friday", label: "Пт" }, { id: "saturday", label: "Сб" },
  { id: "sunday", label: "Вс" },
];

function subscribeTimezone() {
  return () => undefined;
}

function getBrowserTimezone() {
  return Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC";
}

function getServerTimezone() {
  return "UTC";
}

interface ScheduleItem {
  anime: Anime;
  episode: number;
  airingAt: number;
  time: string;
  timezone: string;
  broadcastDay: string;
}

export function ScheduleView() {
  const timezone = useSyncExternalStore(subscribeTimezone, getBrowserTimezone, getServerTimezone);
  const today = new Intl.DateTimeFormat("en", { weekday: "long", timeZone: timezone })
    .format(new Date()).toLowerCase() as WeekdayId;
  const [selectedDay, setSelectedDay] = useState<WeekdayId | null>(null);
  const day = selectedDay ?? today;
  const [items, setItems] = useState<ScheduleItem[]>([]);
  const [scheduleDate, setScheduleDate] = useState<string | null>(null);
  const [loadedKey, setLoadedKey] = useState<string | null>(null);
  const [fallback, setFallback] = useState(false);
  const requestKey = timezone + ":" + day;
  const loading = loadedKey !== requestKey;

  useEffect(() => {
    const controller = new AbortController();
    const params = new URLSearchParams({ day, timezone });

    fetch("/api/schedule?" + params.toString(), { signal: controller.signal })
      .then((response) => response.ok ? response.json() : Promise.reject(new Error("Schedule unavailable")))
      .then((payload: { data?: ScheduleItem[]; date?: string; fallback?: boolean }) => {
        setItems(payload.data ?? []);
        setScheduleDate(payload.date ?? null);
        setFallback(Boolean(payload.fallback));
      })
      .catch((error) => {
        if (!(error instanceof DOMException && error.name === "AbortError")) {
          setItems([]);
          setScheduleDate(null);
          setFallback(true);
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoadedKey(requestKey);
      });

    return () => controller.abort();
  }, [day, requestKey, timezone]);

  const formattedDate = scheduleDate
    ? new Intl.DateTimeFormat("ru-RU", { day: "numeric", month: "long" }).format(new Date(scheduleDate + "T12:00:00"))
    : null;

  return (
    <main className="container page-shell">
      <section className="page-intro">
        <div className="eyebrow"><span className="eyebrow-line" /> РИТМ НОВЫХ ИСТОРИЙ</div>
        <h1>Расписание <span>релизов.</span></h1>
        <p>Следи за выходом новых эпизодов и планируй, что посмотреть дальше.</p>
      </section>

      <div className="schedule-day-picker" aria-label="Выбор дня недели">
        {days.map((item) => (
          <button type="button" className={day === item.id ? "active" : ""} key={item.id} onClick={() => setSelectedDay(item.id)}>
            <span>{item.label}</span><small>{item.id === today ? "Сегодня" : " "}</small>
          </button>
        ))}
      </div>

      {!loading && formattedDate && <p className="schedule-date">Расписание на {formattedDate} · время вашего часового пояса ({timezone})</p>}
      {fallback && !loading && <div className="source-note"><Info size={15} /> AniList временно недоступен. Мы не подставляем выдуманные даты и время выхода.</div>}

      {loading ? <div className="loading-line"><span /> Получаем расписание AniList...</div> : items.length === 0 ? (
        <>
          <div className="empty-state">
            <CalendarDays size={30} /><h2>На этот день пока нет подтверждённых серий</h2>
            <p>{fallback ? "Внешний источник временно не отвечает. Попробуйте открыть расписание немного позже." : "В AniList пока нет опубликованных эпизодов на выбранный день."}</p>
            <Link className="button button-outline" href="/catalog">Открыть каталог</Link>
          </div>
          <section className="schedule-recommendations">
            <div className="section-heading"><div><div className="eyebrow"><span className="eyebrow-line" /> ПОКА ЖДЁШЬ НОВЫЕ СЕРИИ</div><h2>Что посмотреть <span>сейчас.</span></h2><p>Подборка с постерами и рейтингами из сохранённого каталога.</p></div></div>
            <div className="catalog-grid">{CATALOG_SEED.slice(0, 6).map((anime, index) => <AnimeCard key={anime.id} anime={anime} index={index} />)}</div>
          </section>
        </>
      ) : (
        <div className="schedule-list">
          {items.map((item) => (
            <Link href={getAnimeHref(item.anime)} className="schedule-item" key={item.anime.id + "-" + item.airingAt}>
              <div className="schedule-time">
                <Clock3 size={15} /><strong>{item.time}</strong>
                <small>Эпизод {item.episode}</small>
              </div>
              <div className="schedule-art" style={item.anime.image ? { backgroundImage: "url(" + item.anime.image + ")" } : undefined} />
              <div className="schedule-copy">
                <h3>{item.anime.titleEnglish || item.anime.title}</h3>
                <p>{[item.anime.type, item.anime.genres[0], item.anime.status].filter(Boolean).join(" · ")}</p>
              </div>
              <span className="schedule-live"><Radio size={14} /> По расписанию</span>
            </Link>
          ))}
        </div>
      )}
    </main>
  );
}
