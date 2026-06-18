import { createFileRoute } from "@tanstack/react-router";

type Item = { source: string; title: string; url: string; pubDate?: string; keyword: string };

const QUERIES: { keyword: string; q: string }[] = [
  { keyword: "Verletzung", q: "FC Bayern Verletzung" },
  { keyword: "Ausfall", q: "FC Bayern Ausfall Spieler" },
  { keyword: "Reha", q: "FC Bayern Reha" },
  { keyword: "Operation", q: "FC Bayern Operation Spieler" },
  { keyword: "Muskelverletzung", q: "Bundesliga Muskelverletzung" },
  { keyword: "Kreuzband", q: "Bundesliga Kreuzbandriss" },
];

function parseRss(xml: string, keyword: string): Item[] {
  const out: Item[] = [];
  const re = /<item>([\s\S]*?)<\/item>/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(xml))) {
    const block = m[1];
    const title = /<title>(?:<!\[CDATA\[)?([\s\S]*?)(?:\]\]>)?<\/title>/.exec(block)?.[1]?.trim() ?? "";
    const link = /<link>([\s\S]*?)<\/link>/.exec(block)?.[1]?.trim() ?? "";
    const pubDate = /<pubDate>([\s\S]*?)<\/pubDate>/.exec(block)?.[1]?.trim();
    const src = /<source[^>]*>([\s\S]*?)<\/source>/.exec(block)?.[1]?.trim() ?? "Google News";
    if (title && link) {
      out.push({
        source: src,
        title: title.replace(/&#39;/g, "'").replace(/&amp;/g, "&").replace(/&quot;/g, '"'),
        url: link,
        pubDate,
        keyword,
      });
    }
  }
  return out;
}

async function handler(): Promise<Response> {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const all: Item[] = [];
  for (const q of QUERIES) {
    try {
      const url = `https://news.google.com/rss/search?q=${encodeURIComponent(q.q)}&hl=de&gl=DE&ceid=DE:de`;
      const res = await fetch(url, { headers: { "user-agent": "Mozilla/5.0 ClubOS-Bot" } });
      if (!res.ok) continue;
      const xml = await res.text();
      all.push(...parseRss(xml, q.keyword).slice(0, 12));
    } catch {
      // ignore single source
    }
  }

  const seen = new Set<string>();
  const unique = all.filter((i) => (seen.has(i.url) ? false : (seen.add(i.url), true)));

  let inserted = 0;
  if (unique.length) {
    const rows = unique.map((i) => ({
      source: i.source,
      title: i.title,
      url: i.url,
      published_at: i.pubDate ? new Date(i.pubDate).toISOString() : null,
      keyword: i.keyword,
    }));
    const { data, error } = await supabaseAdmin
      .from("medical_news")
      .upsert(rows, { onConflict: "url", ignoreDuplicates: true })
      .select("id");
    if (error) {
      await supabaseAdmin.from("medical_sync_log").insert({
        source: "google-news-rss",
        status: "error",
        items_found: all.length,
        items_new: 0,
        error: error.message,
      });
      return new Response(JSON.stringify({ ok: false, error: error.message }), {
        status: 500,
        headers: { "content-type": "application/json" },
      });
    }
    inserted = data?.length ?? 0;
  }

  await supabaseAdmin.from("medical_sync_log").insert({
    source: "google-news-rss",
    status: "ok",
    items_found: all.length,
    items_new: inserted,
  });

  return new Response(
    JSON.stringify({ ok: true, found: all.length, inserted, queries: QUERIES.length }),
    { status: 200, headers: { "content-type": "application/json" } },
  );
}

export const Route = createFileRoute("/api/public/hooks/sync-medical-news")({
  server: { handlers: { GET: handler, POST: handler } },
});
