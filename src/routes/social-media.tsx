import { createFileRoute } from "@tanstack/react-router";
import { useCallback, useEffect, useMemo, useState } from "react";
import { PageHeader, SectionCard, MetricCard } from "@/components/shared/Primitives";
import { Avatar } from "@/components/shared/Primitives";
import { useStore } from "@/lib/store";
import type { Player } from "@/lib/types";
import { RefreshCw, Instagram, Facebook, Twitter, Heart, MessageCircle, AlertTriangle, TrendingUp, ShieldCheck } from "lucide-react";

export const Route = createFileRoute("/social-media")({
  head: () => ({ meta: [{ title: "Social Media der Profis — FC Bayern OS" }, { name: "description", content: "Daily overview of player social media activity across Instagram, Facebook and Twitter." }] }),
  component: SocialMediaPage,
});

type Platform = "instagram" | "facebook" | "twitter";
type Sentiment = "positive" | "neutral" | "risk";

type Post = {
  id: string;
  playerId: string;
  playerName: string;
  platform: Platform;
  text: string;
  postedAt: string;
  likes: number;
  comments: number;
  sentiment: Sentiment;
  flagReason?: string;
};

type Feed = { generatedAt: string; dayKey: string; posts: Post[] };

const STORAGE_KEY = "social_media_feed_v1";

// deterministic pseudo-random per (playerId + dayKey)
function hash(s: string) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}
function rng(seed: number) {
  let s = seed || 1;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 0xffffffff;
  };
}

const POSITIVE_TEMPLATES = [
  "Großartiger Sieg mit dem Team! 🔴⚪ #MiaSanMia",
  "Hartes Training heute. Danke an alle Fans für die Unterstützung!",
  "Stolz auf die Mannschaft. Weiter so!",
  "Recovery-Tag im Performance Center. Ready für das nächste Spiel.",
  "Danke an die Fans für die unglaubliche Stimmung in der Allianz Arena!",
];
const NEUTRAL_TEMPLATES = [
  "Trainingseinheit abgeschlossen.",
  "Auf dem Weg ins Stadion.",
  "Pressekonferenz heute Nachmittag.",
  "Schöne Aktion mit unseren Sponsoren.",
  "Throwback an die Champions-League-Nacht.",
];
const RISK_TEMPLATES = [
  { text: "Schiedsrichter-Leistung war heute fragwürdig…", reason: "Möglicher DFB-Verstoß: Schiedsrichterkritik" },
  { text: "Nicht zufrieden mit der Aufstellung.", reason: "Interner Konflikt öffentlich geäußert" },
  { text: "Feierlaune nach langer Nacht in der Stadt 🍻", reason: "Image-Risiko: Alkohol/Partyszene" },
  { text: "Mein Berater meldet sich bald zu Wort.", reason: "Transfer-Spekulation" },
];

function dayKey(d = new Date()) {
  return d.toISOString().slice(0, 10);
}

function nextEightAM(now = new Date()) {
  const next = new Date(now);
  next.setHours(8, 0, 0, 0);
  if (next <= now) next.setDate(next.getDate() + 1);
  return next;
}

function generateFeed(players: Player[]): Feed {
  const dk = dayKey();
  const firstTeam = players.filter((p) => p.teamId === "t-1").slice(0, 22);
  const posts: Post[] = [];
  firstTeam.forEach((p) => {
    const r = rng(hash(p.id + dk));
    const count = Math.floor(r() * 3); // 0–2 posts
    for (let i = 0; i < count; i++) {
      const platforms: Platform[] = ["instagram", "facebook", "twitter"];
      const platform = platforms[Math.floor(r() * 3)];
      const sentRoll = r();
      let sentiment: Sentiment;
      let text: string;
      let flagReason: string | undefined;
      if (sentRoll < 0.08) {
        const risk = RISK_TEMPLATES[Math.floor(r() * RISK_TEMPLATES.length)];
        sentiment = "risk";
        text = risk.text;
        flagReason = risk.reason;
      } else if (sentRoll < 0.65) {
        sentiment = "positive";
        text = POSITIVE_TEMPLATES[Math.floor(r() * POSITIVE_TEMPLATES.length)];
      } else {
        sentiment = "neutral";
        text = NEUTRAL_TEMPLATES[Math.floor(r() * NEUTRAL_TEMPLATES.length)];
      }
      const hour = Math.floor(r() * 14) + 7;
      const minute = Math.floor(r() * 60);
      const postedAt = new Date();
      postedAt.setHours(hour, minute, 0, 0);
      posts.push({
        id: `${p.id}-${i}-${dk}`,
        playerId: p.id,
        playerName: `${p.firstName} ${p.lastName}`,
        platform,
        text,
        postedAt: postedAt.toISOString(),
        likes: Math.floor(r() * 280000) + 1500,
        comments: Math.floor(r() * 9000) + 80,
        sentiment,
        flagReason,
      });
    }
  });
  posts.sort((a, b) => new Date(b.postedAt).getTime() - new Date(a.postedAt).getTime());
  return { generatedAt: new Date().toISOString(), dayKey: dk, posts };
}

function loadFeed(): Feed | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as Feed) : null;
  } catch {
    return null;
  }
}
function saveFeed(f: Feed) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(f));
  } catch {
    /* ignore */
  }
}

const PLATFORM_META: Record<Platform, { Icon: typeof Instagram; color: string; label: string }> = {
  instagram: { Icon: Instagram, color: "text-pink-600", label: "Instagram" },
  facebook: { Icon: Facebook, color: "text-blue-600", label: "Facebook" },
  twitter: { Icon: Twitter, color: "text-sky-500", label: "X / Twitter" },
};

const SENTIMENT_META: Record<Sentiment, { label: string; cls: string }> = {
  positive: { label: "Positiv", cls: "bg-emerald-50 text-emerald-700 border-emerald-200" },
  neutral: { label: "Neutral", cls: "bg-muted text-muted-foreground border-border" },
  risk: { label: "Risiko", cls: "bg-rose-50 text-rose-700 border-rose-200" },
};

function fmtTime(iso: string) {
  return new Date(iso).toLocaleTimeString("de-DE", { hour: "2-digit", minute: "2-digit" });
}
function fmtNum(n: number) {
  if (n >= 1000) return `${(n / 1000).toFixed(1)}k`;
  return String(n);
}

function SocialMediaPage() {
  const { players } = useStore();
  const [feed, setFeed] = useState<Feed | null>(() => (typeof window !== "undefined" ? loadFeed() : null));
  const [loading, setLoading] = useState(false);
  const [filter, setFilter] = useState<"all" | Platform | Sentiment>("all");

  const refresh = useCallback(() => {
    setLoading(true);
    setTimeout(() => {
      const f = generateFeed(players);
      setFeed(f);
      saveFeed(f);
      setLoading(false);
    }, 500);
  }, [players]);

  // Auto-refresh: on mount if stale, plus schedule for next 08:00.
  useEffect(() => {
    const today = dayKey();
    if (!feed || feed.dayKey !== today) refresh();
    const ms = nextEightAM().getTime() - Date.now();
    const t = setTimeout(() => refresh(), ms);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const metrics = useMemo(() => {
    if (!feed) return { total: 0, risk: 0, positive: 0, players: 0, top: null as Post | null };
    const risk = feed.posts.filter((p) => p.sentiment === "risk").length;
    const positive = feed.posts.filter((p) => p.sentiment === "positive").length;
    const unique = new Set(feed.posts.map((p) => p.playerId)).size;
    const top = feed.posts.slice().sort((a, b) => b.likes + b.comments - (a.likes + a.comments))[0] ?? null;
    return { total: feed.posts.length, risk, positive, players: unique, top };
  }, [feed]);

  const filtered = useMemo(() => {
    if (!feed) return [];
    if (filter === "all") return feed.posts;
    if (filter === "instagram" || filter === "facebook" || filter === "twitter") {
      return feed.posts.filter((p) => p.platform === filter);
    }
    return feed.posts.filter((p) => p.sentiment === filter);
  }, [feed, filter]);

  const flagged = useMemo(() => (feed?.posts ?? []).filter((p) => p.sentiment === "risk"), [feed]);

  return (
    <>
      <PageHeader
        eyebrow="Engagement"
        title="Social Media der Profis"
        description="Täglicher Überblick um 08:00 Uhr über Instagram-, Facebook- und Twitter-Aktivität der Erstmannschaft."
        actions={
          <button
            onClick={refresh}
            disabled={loading}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium border border-border hover:bg-accent disabled:opacity-50"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
            Aktualisieren
          </button>
        }
      />

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard label="Posts heute" value={metrics.total} hint={`${metrics.players} Spieler aktiv`} icon={<Instagram className="h-4 w-4" />} />
        <MetricCard label="Positive Stimmung" value={metrics.positive} hint="Image-stärkend" icon={<ShieldCheck className="h-4 w-4 text-emerald-600" />} />
        <MetricCard label="Risiko-Posts" value={metrics.risk} hint="Bedarf an Klärung" icon={<AlertTriangle className="h-4 w-4 text-rose-600" />} />
        <MetricCard
          label="Top Engagement"
          value={metrics.top ? fmtNum(metrics.top.likes + metrics.top.comments) : "–"}
          hint={metrics.top ? metrics.top.playerName : "Keine Posts"}
          icon={<TrendingUp className="h-4 w-4" />}
        />
      </div>

      {flagged.length > 0 && (
        <SectionCard title="Achtung — Risiko-Posts" description="Beiträge mit potenziellen Image-, Compliance- oder Konfliktthemen.">
          <ul className="space-y-2">
            {flagged.map((p) => {
              const { Icon, color } = PLATFORM_META[p.platform];
              return (
                <li key={p.id} className="rounded-lg border border-rose-200 bg-rose-50/60 px-3 py-2.5 flex gap-3">
                  <AlertTriangle className="h-4 w-4 text-rose-600 mt-0.5 shrink-0" />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 text-xs">
                      <span className="font-medium text-foreground">{p.playerName}</span>
                      <Icon className={`h-3.5 w-3.5 ${color}`} />
                      <span className="text-muted-foreground">· {fmtTime(p.postedAt)}</span>
                    </div>
                    <div className="text-sm mt-0.5 text-foreground">{p.text}</div>
                    {p.flagReason && <div className="text-[11px] text-rose-700 mt-1">⚠ {p.flagReason}</div>}
                  </div>
                </li>
              );
            })}
          </ul>
        </SectionCard>
      )}

      <SectionCard
        title="Feed"
        description={feed ? `Stand ${new Date(feed.generatedAt).toLocaleString("de-DE")}` : "Wird geladen…"}
        actions={
          <div className="flex flex-wrap gap-1">
            {([
              ["all", "Alle"],
              ["instagram", "Instagram"],
              ["facebook", "Facebook"],
              ["twitter", "Twitter"],
              ["positive", "Positiv"],
              ["risk", "Risiko"],
            ] as const).map(([k, label]) => (
              <button
                key={k}
                onClick={() => setFilter(k)}
                className={`text-[11px] px-2 py-1 rounded-md border ${filter === k ? "bg-primary/15 text-primary border-primary/40" : "border-border text-muted-foreground hover:bg-surface-muted/50"}`}
              >
                {label}
              </button>
            ))}
          </div>
        }
      >
        {filtered.length === 0 ? (
          <div className="text-xs text-muted-foreground py-6 text-center">Keine Beiträge.</div>
        ) : (
          <ul className="divide-y divide-border -mx-5">
            {filtered.map((p) => {
              const meta = PLATFORM_META[p.platform];
              const sent = SENTIMENT_META[p.sentiment];
              return (
                <li key={p.id} className="px-5 py-3 flex gap-3">
                  <Avatar name={p.playerName} size={36} />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 text-xs">
                      <span className="font-medium text-foreground">{p.playerName}</span>
                      <meta.Icon className={`h-3.5 w-3.5 ${meta.color}`} />
                      <span className="text-muted-foreground">{meta.label}</span>
                      <span className="text-muted-foreground">· {fmtTime(p.postedAt)}</span>
                      <span className={`ml-auto text-[10px] px-1.5 py-0.5 rounded border ${sent.cls}`}>{sent.label}</span>
                    </div>
                    <div className="text-sm text-foreground mt-1">{p.text}</div>
                    {p.flagReason && <div className="text-[11px] text-rose-700 mt-0.5">⚠ {p.flagReason}</div>}
                    <div className="flex items-center gap-4 text-[11px] text-muted-foreground mt-1.5 tabular-nums">
                      <span className="inline-flex items-center gap-1"><Heart className="h-3 w-3" />{fmtNum(p.likes)}</span>
                      <span className="inline-flex items-center gap-1"><MessageCircle className="h-3 w-3" />{fmtNum(p.comments)}</span>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </SectionCard>
    </>
  );
}
