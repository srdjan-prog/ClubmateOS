import { useCallback, useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { SectionCard } from "@/components/shared/Primitives";
import { RefreshCw, Newspaper, ExternalLink } from "lucide-react";
import { fetchBayernHeadlines, type MediaHeadline } from "@/lib/media-news.functions";

const REFRESH_MS = 2 * 60 * 60 * 1000;
const STORAGE_KEY = "media_headlines_v1";

type Cache = { fetchedAt: string; groups: { source: string; items: MediaHeadline[] }[] };

function load(): Cache | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as Cache) : null;
  } catch {
    return null;
  }
}

function relTime(iso: string) {
  const diff = Date.now() - new Date(iso).getTime();
  const m = Math.floor(diff / 60000);
  if (m < 1) return "gerade eben";
  if (m < 60) return `vor ${m} Min.`;
  const h = Math.floor(m / 60);
  if (h < 24) return `vor ${h} Std.`;
  return `vor ${Math.floor(h / 24)} Tg.`;
}

export function MediaHeadlines() {
  const fetchFn = useServerFn(fetchBayernHeadlines);
  const [cache, setCache] = useState<Cache | null>(() => (typeof window !== "undefined" ? load() : null));
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [, setTick] = useState(0);

  const refresh = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchFn();
      setCache(data);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch (e) {
      setError(e instanceof Error ? e.message : "Fehler beim Laden");
    } finally {
      setLoading(false);
    }
  }, [fetchFn]);

  useEffect(() => {
    const last = cache ? new Date(cache.fetchedAt).getTime() : 0;
    const age = Date.now() - last;
    if (!cache || age > REFRESH_MS) refresh();
    const initial = Math.max(0, REFRESH_MS - age);
    const t1 = setTimeout(() => {
      refresh();
      const i = setInterval(refresh, REFRESH_MS);
      (window as unknown as { __mh?: number }).__mh = i as unknown as number;
    }, initial);
    const tick = setInterval(() => setTick((x) => x + 1), 60000);
    return () => {
      clearTimeout(t1);
      clearInterval(tick);
      const i = (window as unknown as { __mh?: number }).__mh;
      if (i) clearInterval(i);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <SectionCard
      title="FC Bayern in den Medien"
      description={cache ? `Aktualisiert ${relTime(cache.fetchedAt)} · alle 2 Std.` : "Bild · Sky · Kicker · Sport1 · Transfermarkt"}
      actions={
        <button
          onClick={refresh}
          disabled={loading}
          className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs font-medium border border-border hover:bg-accent disabled:opacity-50"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
          Aktualisieren
        </button>
      }
    >
      {error && <div className="text-xs text-rose-600 mb-2">{error}</div>}
      {!cache && loading && <div className="text-xs text-muted-foreground py-4">Lade Schlagzeilen…</div>}
      {cache && (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-5 gap-3">
          {cache.groups.map((g) => (
            <div key={g.source} className="rounded-lg border border-border bg-surface-muted/30 p-3">
              <div className="flex items-center gap-1.5 mb-2 text-xs font-semibold text-primary">
                <Newspaper className="h-3.5 w-3.5" />
                {g.source}
              </div>
              {g.items.length === 0 ? (
                <div className="text-[11px] text-muted-foreground">Keine aktuellen Treffer.</div>
              ) : (
                <ul className="space-y-2">
                  {g.items.slice(0, 4).map((it, i) => (
                    <li key={i}>
                      <a
                        href={it.link}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="group block text-xs leading-snug hover:text-primary"
                      >
                        <span className="line-clamp-3">{it.title}</span>
                        <span className="mt-1 flex items-center gap-1 text-[10px] text-muted-foreground">
                          {it.pubDate && new Date(it.pubDate).toLocaleDateString("de-DE", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" })}
                          <ExternalLink className="h-2.5 w-2.5 opacity-0 group-hover:opacity-100" />
                        </span>
                      </a>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          ))}
        </div>
      )}
    </SectionCard>
  );
}
