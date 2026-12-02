import { createHash, timingSafeEqual } from "node:crypto";
import { NextResponse } from "next/server";
import OpenAI from "openai";
import { prisma } from "@/lib/db";
import { getConfig } from "@/lib/config";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

/**
 * KI-News für die Heute-Seite der CRM-App (02.12.2026, Christoph: „wichtigste KI-News … nur die offiziellen, ganz wenig
 * anzeigen“, dann „alle anderen relevanten Anbieter auch“). X ist nicht frei abrufbar (API kostet, Nitter gesperrt),
 * daher die offiziellen Newsseiten: Anthropic (HTML), OpenAI, Google DeepMind, Google Gemini (RSS). Mistral/Meta haben
 * keinen Feed, xAI sperrt Abrufe. Vercel-Cron ruft das alle 3 Std. auf. Jede neue Meldung bekommt per OpenAI einen
 * deutschen Satz und eine Bewertung „wichtig“ (neue Modelle, große Funktionen, Preise – keine Kundengeschichten,
 * Webinare, Forschung). Angezeigt wird nur Wichtiges der letzten 14 Tage.
 */
const MONATE: Record<string, number> = { Jan: 0, Feb: 1, Mar: 2, Apr: 3, May: 4, Jun: 5, Jul: 6, Aug: 7, Sep: 8, Oct: 9, Nov: 10, Dec: 11 };
const TAGE = 14;

type Eintrag = { url: string; quelle: string; titel: string; text: string; datum: string };

function ohneTags(s: string): string {
  return s.replace(/<!\[CDATA\[|\]\]>/g, "").replace(/<[^>]+>/g, "").replace(/&lt;[\s\S]*?&gt;/g, "").replace(/&amp;/g, "&")
    .replace(/&#x27;|&#39;|&rsquo;/g, "’").replace(/&quot;/g, "\"").replace(/&nbsp;/g, " ").replace(/\s+/g, " ").trim();
}

/** Anthropic: Titel, Beschreibung und Datum je /news/…-Link aus der Übersicht (Server-HTML). */
function anthropic(html: string): Eintrag[] {
  const out = new Map<string, Eintrag>();
  const re = /<a[^>]*href="\/news\/([a-z0-9-]+)"[^>]*>((?:(?!<\/a>)[\s\S])*?<h[1-6][^>]*>([\s\S]*?)<\/h[1-6]>)/g;
  for (const m of html.matchAll(re)) {
    const slug = m[1];
    if (out.has(slug)) continue;
    const titel = ohneTags(m[3]);
    const danach = html.slice(m.index + m[0].length, m.index + m[0].length + 3000);
    const zeit = danach.match(/<time[^>]*>([^<]+)<\/time>/)?.[1]?.trim();
    const d = zeit?.match(/^([A-Z][a-z]{2})[a-z]*\.? (\d{1,2}), (\d{4})$/);
    if (!titel || !d || MONATE[d[1]] === undefined) continue;
    const datum = `${d[3]}-${String(MONATE[d[1]] + 1).padStart(2, "0")}-${d[2].padStart(2, "0")}`;
    const text = ohneTags(danach.match(/<p[^>]*>([\s\S]*?)<\/p>/)?.[1] ?? "").slice(0, 400);
    out.set(slug, { url: `https://www.anthropic.com/news/${slug}`, quelle: "Anthropic", titel, text, datum });
  }
  return [...out.values()];
}

/** RSS 2.0: item → title/link/description/pubDate. */
function rss(quelle: string) {
  return (xml: string): Eintrag[] => {
    const out: Eintrag[] = [];
    for (const [, x] of xml.matchAll(/<item>([\s\S]*?)<\/item>/g)) {
      const feld = (t: string) => x.match(new RegExp(`<${t}[^>]*>([\\s\\S]*?)</${t}>`))?.[1] ?? "";
      const url = ohneTags(feld("link"));
      const d = new Date(ohneTags(feld("pubDate")));
      const titel = ohneTags(feld("title"));
      if (!url.startsWith("http") || !titel || isNaN(d.getTime())) continue;
      out.push({ url, quelle, titel, text: ohneTags(feld("description")).slice(0, 400), datum: d.toISOString().slice(0, 10) });
    }
    return out;
  };
}

const QUELLEN: { url: string; lesen: (s: string) => Eintrag[] }[] = [
  { url: "https://www.anthropic.com/news", lesen: anthropic },
  { url: "https://openai.com/news/rss.xml", lesen: rss("OpenAI") },
  { url: "https://deepmind.google/blog/rss.xml", lesen: rss("Google") },
  { url: "https://blog.google/products/gemini/rss/", lesen: rss("Google") },
];

async function bewerten(ki: OpenAI | null, modell: string, e: Eintrag): Promise<{ satz: string | null; wichtig: boolean }> {
  if (!ki) return { satz: null, wichtig: e.quelle === "Anthropic" };
  try {
    const r = await ki.chat.completions.create({
      model: modell,
      temperature: 0.1,
      max_tokens: 120,
      response_format: { type: "json_object" },
      messages: [
        { role: "system", content: `Du bekommst eine offizielle Meldung eines KI-Anbieters. Antworte als JSON {"satz": string, "wichtig": boolean}.
satz: EIN kurzer deutscher Satz (max. 110 Zeichen), sachlich, ohne Anführungszeichen, Produktnamen unverändert.
wichtig: true nur bei wirklich großen Neuigkeiten für jemanden, der KI-Werkzeuge täglich nutzt: neues Modell, große neue Funktion/neues Produkt in ChatGPT, Claude, Gemini, Codex, Claude Code o. ä., deutliche Preis-/Tarifänderung, große Firmennachricht (Börsengang, Übernahme). false bei Forschungsergebnissen und Anwendungsbeispielen eines bestehenden Modells (z. B. „GPT-6 hilft beim Protein-Design“), Kundengeschichten, Fallstudien, Webinaren, Veranstaltungen, Forschungsarbeiten, Partnerschaften, Politik, Sicherheitsberichten, Länder-Programmen.` },
        { role: "user", content: `${e.quelle}: ${e.titel}\n${e.text}` },
      ],
    });
    const j = JSON.parse(r.choices[0]?.message?.content || "{}");
    const satz = typeof j.satz === "string" ? j.satz.trim().replace(/^["„]|["“]$/g, "").slice(0, 160) || null : null;
    return { satz, wichtig: j.wichtig === true };
  } catch {
    return { satz: null, wichtig: e.quelle === "Anthropic" };
  }
}

export async function GET(req: Request) {
  const secret = process.env.CRON_SECRET;
  const h = (s: string) => createHash("sha256").update(s).digest();
  if (!secret || !timingSafeEqual(h(req.headers.get("authorization") || ""), h(`Bearer ${secret}`))) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  const grenze = new Date(Date.now() - TAGE * 86_400_000).toISOString().slice(0, 10);
  const fehler: string[] = [];
  const listen = await Promise.all(QUELLEN.map(async (q) => {
    try {
      const res = await fetch(q.url, { headers: { "User-Agent": "Mozilla/5.0 (Cockpit KI-News)" }, cache: "no-store", signal: AbortSignal.timeout(15_000) });
      if (!res.ok) throw new Error(String(res.status));
      return q.lesen(await res.text());
    } catch (e) {
      fehler.push(`${q.url}: ${(e as Error).message}`);
      return [];
    }
  }));
  const frisch = [...new Map(listen.flat().filter((e) => e.datum >= grenze).map((e) => [e.url, e])).values()];
  const urls = frisch.map((e) => e.url);
  const schon = urls.length
    ? new Set((await prisma.$queryRaw<{ url: string }[]>`select url from crm.ki_news where url = any(${urls}::text[])`).map((r) => r.url))
    : new Set<string>();
  const neu = frisch.filter((x) => !schon.has(x.url)).slice(0, 40);

  const apiKey = await getConfig("OPENAI_API_KEY");
  const ki = apiKey ? new OpenAI({ apiKey }) : null;
  const modell = (await getConfig("OPENAI_MODEL")) || "gpt-4o-mini";
  let wichtig = 0;
  for (let i = 0; i < neu.length; i += 8) {
    await Promise.all(neu.slice(i, i + 8).map(async (e) => {
      const b = await bewerten(ki, modell, e);
      if (b.wichtig) wichtig++;
      await prisma.$executeRaw`insert into crm.ki_news (url, quelle, titel, satz, datum, wichtig)
        values (${e.url}, ${e.quelle}, ${e.titel}, ${b.satz}, ${e.datum}::date, ${b.wichtig}) on conflict (url) do nothing`;
    }));
  }
  return NextResponse.json({ ok: true, frisch: frisch.length, neu: neu.length, wichtig, fehler });
}
