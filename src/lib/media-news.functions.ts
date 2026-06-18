import { createServerFn } from "@tanstack/react-start";

export type MediaHeadline = {
  source: string;
  title: string;
  link: string;
  pubDate: string;
};

const SOURCES: { name: string; domain: string }[] = [
  { name: "Bild", domain: "bild.de" },
  { name: "Sky", domain: "skysport.de" },
  { name: "Kicker", domain: "kicker.de" },
  { name: "Sport1", domain: "sport1.de" },
  { name: "Transfermarkt", domain: "transfermarkt.de" },
];

function parseRss(xml: string, source: string, max: number): MediaHeadline[] {
  const items: MediaHeadline[] = [];
  const itemRegex = /<item>([\s\S]*?)<\/item>/g;
  let m: RegExpExecArray | null;
  while ((m = itemRegex.exec(xml)) && items.length < max) {
    const block = m[1];
    const title = /<title>(?:<!\[CDATA\[)?([\s\S]*?)(?:\]\]>)?<\/title>/.exec(block)?.[1]?.trim() ?? "";
    const link = /<link>([\s\S]*?)<\/link>/.exec(block)?.[1]?.trim() ?? "";
    const pubDate = /<pubDate>([\s\S]*?)<\/pubDate>/.exec(block)?.[1]?.trim() ?? "";
    if (title) items.push({ source, title: title.replace(/&#39;/g, "'").replace(/&amp;/g, "&").replace(/&quot;/g, '"'), link, pubDate });
  }
  return items;
}

export const fetchBayernHeadlines = createServerFn({ method: "GET" }).handler(async () => {
  const results = await Promise.all(
    SOURCES.map(async (s) => {
      const url = `https://news.google.com/rss/search?q=${encodeURIComponent(`FC Bayern site:${s.domain}`)}&hl=de&gl=DE&ceid=DE:de`;
      try {
        const res = await fetch(url, { headers: { "user-agent": "Mozilla/5.0" } });
        if (!res.ok) return { source: s.name, items: [] as MediaHeadline[] };
        const xml = await res.text();
        return { source: s.name, items: parseRss(xml, s.name, 5) };
      } catch {
        return { source: s.name, items: [] as MediaHeadline[] };
      }
    }),
  );
  return { fetchedAt: new Date().toISOString(), groups: results };
});
