import Link from "next/link";
import { Compass, Sparkles } from "lucide-react";

export default function NotFound() {
  return (
    <main className="container not-found">
      <Sparkles size={30} />
      <span>404 · LOST IN THE UNIVERSE</span>
      <h1>Эта история<br /><em>ещё не написана.</em></h1>
      <p>Похоже, такой страницы нет. Но впереди ещё много миров.</p>
      <Link href="/catalog" className="button button-primary"><Compass size={16} /> Вернуться в каталог</Link>
    </main>
  );
}
