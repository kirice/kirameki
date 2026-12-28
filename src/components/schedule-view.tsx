"use client";

import { useEffect, useState } from "react";
import { CalendarDays, Clock3, Radio } from "lucide-react";
import Link from "next/link";
import type { Anime } from "@/lib/anime";

const days = [
  { id: "monday", label: "Пн" }, { id: "tuesday", label: "Вт" }, { id: "wednesday", label: "Ср" },
  { id: "thursday", label: "Чт" }, { id: "friday", label: "Пт" }, { id: "saturday", label: "Сб" }, { id: "sunday", label: "Вс" },
];
interface ScheduleItem { anime: Anime; time: string | null; timezone: string | null; broadcastDay: string | null }

export function ScheduleView() {
  const today = new Intl.DateTimeFormat("en", { weekday: "long" }).format(new Date()).toLowerCase();
  const [day, setDay] = useState(today);
  const [items, setItems] = useState<ScheduleItem[]>([]);
  const [loadedDay, setLoadedDay] = useState<string | null>(null);
  const [fallback, setFallback] = useState(false);
  const loading = loadedDay !== day;

  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/schedule?day=" + day, { signal: controller.signal })
      .then((response) => response.ok ? response.json() : Promise.reject(new Error("Schedule unavailable")))
      .then((payload: { data: ScheduleItem[]; fallback?: boolean }) => {
        setItems(payload.data ?? []);
        setFallback(Boolean(payload.fallback));
      })
      .catch((error) => {
        if (!(error instanceof DOMException && error.name === "AbortError")) {
          setItems([]);
          setFallback(true);
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoadedDay(day);
      });
    return () => controller.abort();
  }, [day]);

  return (
    <main className="container page-shell">
      <section className="page-intro"><div className="eyebrow"><span className="eyebrow-line" /> РИТМ НОВЫХ ИСТОРИЙ</div><h1>Расписание <span>релизов.</span></h1><p>Следи за выходом новых эпизодов и планируй, что посмотреть дальше.</p></section>
      <div className="schedule-day-picker" aria-label="Выбор дня недели">{days.map((item) => <button type="button" className={day === item.id ? "active" : ""} key={item.id} onClick={() => setDay(item.id)}><span>{item.label}</span><small>{item.id === today ? "Сегодня" : " "}</small></button>)}</div>
      {fallback && !loading && <div className="source-note">Расписание Jikan API временно недоступно. Попробуй обновить страницу позже.</div>}
      {loading ? <div className="loading-line"><span /> Получаем расписание...</div> : items.length === 0 ? <div className="empty-state"><CalendarDays size={30} /><h2>На этот день пока нет данных</h2><p>Это не означает, что новых эпизодов не выходит: источник может не содержать расписание для выбранного дня.</p></div> :
        <div className="schedule-list">{items.map((item) => <Link href={"/anime/" + item.anime.id} className="schedule-item" key={item.anime.id}>
          <div className="schedule-time"><Clock3 size={15} /><strong>{item.time ?? "Время уточняется"}</strong><small>{item.timezone ?? "Часовой пояс источника"}</small></div>
          <div className="schedule-art" style={item.anime.image ? { backgroundImage: "url(" + item.anime.image + ")" } : undefined} />
          <div className="schedule-copy"><h3>{item.anime.titleEnglish || item.anime.title}</h3><p>{[item.anime.type, item.anime.genres[0], item.anime.status].filter(Boolean).join(" · ")}</p></div>
          <span className="schedule-live"><Radio size={14} /> По расписанию</span>
        </Link>)}</div>}
    </main>
  );
}
