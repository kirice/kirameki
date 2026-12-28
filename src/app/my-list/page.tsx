import type { Metadata } from "next";
import { LibraryView } from "@/components/library-view";
export const metadata: Metadata = { title: "Моя коллекция", description: "Личная библиотека аниме в KIRAMEKI." };
export default function MyListPage() { return <LibraryView />; }
