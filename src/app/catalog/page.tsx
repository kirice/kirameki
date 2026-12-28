import type { Metadata } from "next";
import { CatalogExplorer } from "@/components/catalog-explorer";
export const metadata: Metadata = { title: "Каталог аниме", description: "Ищи аниме по названию, жанру, формату и году выхода в каталоге KIRAMEKI." };
export default function CatalogPage() { return <CatalogExplorer />; }
