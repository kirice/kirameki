"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import type { Anime, LibraryEntry, LibraryStatus } from "@/lib/anime";

interface LibraryContextValue {
  entries: LibraryEntry[];
  isReady: boolean;
  isSaved: (id: number) => boolean;
  toggleSaved: (anime: Anime) => void;
  setStatus: (anime: Anime, status: LibraryStatus) => void;
  remove: (id: number) => void;
}

const STORAGE_KEY = "kirameki-library-v1";
const LibraryContext = createContext<LibraryContextValue | null>(null);

export function LibraryProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<Record<number, LibraryEntry>>({});
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    let restored: Record<number, LibraryEntry> = {};
    try {
      const stored = window.localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const parsed: unknown = JSON.parse(stored);
        if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
          restored = parsed as Record<number, LibraryEntry>;
        }
      }
    } catch {
      try { window.localStorage.removeItem(STORAGE_KEY); } catch { /* Storage may be disabled by the browser. */ }
    }
    // Browser storage is read after hydration to keep server and first-client markup identical.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setItems(restored);
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setIsReady(true);
  }, []);

  useEffect(() => {
    if (!isReady) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      // The UI remains usable for this session when storage is unavailable or full.
    }
  }, [isReady, items]);

  const toggleSaved = useCallback((anime: Anime) => {
    setItems((current) => {
      if (current[anime.id]) {
        const next = { ...current };
        delete next[anime.id];
        return next;
      }
      return { ...current, [anime.id]: { anime, status: "planned", addedAt: Date.now() } };
    });
  }, []);

  const setStatus = useCallback((anime: Anime, status: LibraryStatus) => {
    setItems((current) => ({
      ...current,
      [anime.id]: current[anime.id]
        ? { ...current[anime.id], anime, status }
        : { anime, status, addedAt: Date.now() },
    }));
  }, []);

  const remove = useCallback((id: number) => {
    setItems((current) => {
      const next = { ...current };
      delete next[id];
      return next;
    });
  }, []);

  const entries = useMemo(() => Object.values(items).sort((a, b) => b.addedAt - a.addedAt), [items]);
  const value = useMemo<LibraryContextValue>(() => ({
    entries, isReady, isSaved: (id) => Boolean(items[id]), toggleSaved, setStatus, remove,
  }), [entries, isReady, items, toggleSaved, setStatus, remove]);

  return <LibraryContext.Provider value={value}>{children}</LibraryContext.Provider>;
}

export function useLibrary() {
  const context = useContext(LibraryContext);
  if (!context) throw new Error("useLibrary must be used inside LibraryProvider");
  return context;
}
