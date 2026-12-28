import type { Metadata, Viewport } from "next";
import { SiteHeader } from "@/components/site-header";
import { LibraryProvider } from "@/components/library-provider";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "KIRAMEKI — Твой мир аниме", template: "%s — KIRAMEKI" },
  description: "Открой новые истории, исследуй каталог аниме и собирай собственную коллекцию в KIRAMEKI.",
  applicationName: "KIRAMEKI",
  openGraph: { title: "KIRAMEKI — Anime Universe", description: "Твой мир. Твои истории. Твоё аниме.", type: "website", locale: "ru_RU" },
  twitter: { card: "summary_large_image", title: "KIRAMEKI — Anime Universe", description: "Твой мир. Твои истории. Твоё аниме." },
};
export const viewport: Viewport = { themeColor: "#090914", colorScheme: "dark" };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="ru"><body><LibraryProvider><SiteHeader />{children}
    <footer className="site-footer"><div className="container footer-inner">
      <div className="footer-brand"><span className="brand-mark">✦</span><span>KIRAMEKI<span className="brand-dot">.</span></span></div>
      <p>Твой мир. Твои истории. Твоё аниме.</p>
      <div className="footer-bottom"><span>© {new Date().getFullYear()} KIRAMEKI Anime Universe</span><span>Создано для тех, кто чувствует истории.</span></div>
    </div></footer>
  </LibraryProvider></body></html>;
}
