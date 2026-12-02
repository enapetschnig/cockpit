import { createHash, timingSafeEqual } from "node:crypto";
import { NextResponse } from "next/server";
import OpenAI from "openai";
import { prisma } from "@/lib/db";
import { getConfig } from "@/lib/config";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

/**
 * KI-News für die Heute-Seite der CRM-App (02.12.2026, Christoph: „wichtigste KI-News von X, nur die offiziellen von
 * Claude, ganz wenig anzeigen“). X ist nicht frei abrufbar (API kostet, Nitter gesperrt); dieselben Ankündigungen stehen
 * auf anthropic.com/news. Vercel-Cron ruft das alle 3 Std. auf; neue Einträge bekommen einen deutschen Satz (OpenAI wie das
 * Briefing) und landen in crm.ki_news. Gezeigt wird nur, was höchstens 14 Tage alt ist.
 */
const QUELLE = "https://www.anthropic.com/news";
const MONATE: Record<string, number> = { Jan: 0, Feb: 1, Mar: 2, Apr: 3, May: 4, Jun: 5, Jul: 6, Aug: 7, Sep: 8, Oct: 9, Nov: 10, Dec: 11 };

type Eintrag = { url: string; titel: string; text: string; datum: string };

function ohneTags(s: string): string {
  return s.replace(/<[^>]+>/g, "").replace(/&amp;/g, "&").replace(/&#x27;|&#39;|&rsquo;|’/g, "’").replace(/&quot;/g, "\"")
    .replace(/&nbsp;/g, " ").replace(/\s+/g, " ").trim();
}

/** Titel, Beschreibung und Datum je /news/…-Link aus der Übersicht (Server-HTML). */
function eintraegeAus(html: string): Eintrag[] {
  const out = new Map<string, Eintrag>();
  const re = /<a[^>]*href="\/news\/([a-z0-9-]+)"[^>]*>((?:(?!<\/a>)[\s\S])*?<h[1-6][^>]*>([\s\S]*?)<\/h[1-6]>)/g;
  for (const m of html.matchAll(re)) {
    const slug = m[1];
    if (out.has(slug)) continue;
    const titel = ohneTags(m[3]);
    const danach = html.slice(m.index! + m[0].length, m.index! + m[0].length + 3000);
    const zeit = danach.match(/<time[^>]*>([^<]+)<\/time>/)?.[1]?.trim();
    const d = zeit?.match(/^([A-Z][a-z]{2})[a-z]*\.? (\d{1,2}), (\d{4})$/);
    if (!titel || !d || MONATE[d[1]] === undefined) continue;
    const datum = `${d[3]}-${String(MONATE[d[1]] + 1).padStart(2, "0")}-${d[2].padStart(2, "0")}`;
    const text = ohneTags(danach.match(/<p[^>]*>([\s\S]*?)<\/p>/)?.[1] ?? "").slice(0, 400);
    out.set(slug, { url: `${QUELLE}/${slug}`, titel, text, datum });
  }
  return [...out.values()];
}

async function satzAuf(e: Eintrag): Promise<string | null> {
  const apiKey = await getConfig("OPENAI_API_KEY");
  if (!apiKey) return null;
  try {
    const r = await new OpenAI({ apiKey }).chat.completions.create({
      model: (await getConfig("OPENAI_MODEL")) || "gpt-4o-mini",
      temperature: 0.2,
      max_tokens: 80,
      messages: [
        { role: "system", content: "Fasse eine Ankündigung von Anthropic in EINEM kurzen deutschen Satz zusammen (max. 110 Zeichen), sachlich, ohne Anführungszeichen, Produktnamen unverändert." },
        { role: "user", content: `${e.titel}\n${e.text}` },
      ],
    });
    return r.choices[0]?.message?.content?.trim().replace(/^["„]|["“]$/g, "").slice(0, 160) || null;
  } catch {
    return null;
  }
}

export async function GET(req: Request) {
  const secret = process.env.CRON_SECRET;
  const h = (s: string) => createHash("sha256").update(s).digest();
  if (!secret || !timingSafeEqual(h(req.headers.get("authorization") || ""), h(`Bearer ${secret}`))) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  const res = await fetch(QUELLE, { headers: { "User-Agent": "Mozilla/5.0 (Cockpit KI-News)" }, cache: "no-store" });
  if (!res.ok) return NextResponse.json({ ok: false, status: res.status }, { status: 502 });
  const alle = eintraegeAus(await res.text());
  // nur Frisches (30 Tage) – beim ersten Lauf kein Rückstau alter Meldungen
  const grenze = new Date(Date.now() - 30 * 86_400_000).toISOString().slice(0, 10);
  const frisch = alle.filter((e) => e.datum >= grenze);
  const urls = frisch.map((e) => e.url);
  const schon = urls.length
    ? new Set((await prisma.$queryRaw<{ url: string }[]>`select url from crm.ki_news where url = any(${urls}::text[])`).map((r) => r.url))
    : new Set<string>();
  let neu = 0;
  for (const e of frisch.filter((x) => !schon.has(x.url)).slice(0, 10)) {
    const satz = await satzAuf(e);
    await prisma.$executeRaw`insert into crm.ki_news (url, quelle, titel, satz, datum)
      values (${e.url}, 'anthropic', ${e.titel}, ${satz}, ${e.datum}::date) on conflict (url) do nothing`;
    neu++;
  }
  return NextResponse.json({ ok: true, gefunden: alle.length, frisch: frisch.length, neu });
}
