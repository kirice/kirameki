import type { Metadata } from "next";
import { ScheduleView } from "@/components/schedule-view";
export const metadata: Metadata = { title: "Расписание релизов", description: "Расписание выхода новых эпизодов аниме." };
export default function SchedulePage() { return <ScheduleView />; }
