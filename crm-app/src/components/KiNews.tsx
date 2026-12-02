/**
 * KI-News (02.12.2026, Christoph: „wichtigste KI-News … nur die offiziellen von Claude, ganz wenig anzeigen, weil ich
 * nicht mehr auf X gehen möchte“; danach auch OpenAI/Google). Nur was die KI beim Abholen als wichtig markiert hat. Eine leise Zeile unten auf der Heute-Seite; antippen zeigt die letzten Meldungen.
 * Befüllt wird crm.ki_news alle 3 Std. vom Cockpit (/api/ki-news: Anthropic, OpenAI, Google). Nichts Neues → nichts da.
 */
import { useEffect, useState } from 'react';
import { ChevronDown, Sparkles } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { fmtDate } from '@/types/billing';

type News = { url: string; quelle: string; titel: string; satz: string | null; datum: string };
const db = supabase as any;

export function KiNews() {
  const [news, setNews] = useState<News[]>([]);
  const [offen, setOffen] = useState(false);

  useEffect(() => {
    const ab = new Date(Date.now() - 14 * 86_400_000).toISOString().slice(0, 10);
    db.from('ki_news').select('url,quelle,titel,satz,datum').eq('wichtig', true).gte('datum', ab).order('datum', { ascending: false }).limit(12)
      // Google meldet dasselbe oft auf zwei Blogs → je Anbieter und Tag nur eine Meldung
      .then(({ data }: { data: News[] | null }) => {
        const gesehen = new Set<string>();
        setNews((data || []).filter((n) => { const k = n.quelle + n.datum; if (gesehen.has(k)) return false; gesehen.add(k); return true; }).slice(0, 5));
      });
  }, []);

  if (!news.length) return null;
  const text = (n: News) => `${n.quelle === 'anthropic' ? 'Anthropic' : n.quelle}: ${n.satz || n.titel}`;

  return (
    <section className="px-1 text-xs text-muted-foreground">
      <button type="button" onClick={() => setOffen(!offen)} className="flex w-full items-center gap-1.5 text-left hover:text-foreground">
        <Sparkles className="w-3.5 h-3.5 shrink-0" />
        <span className="min-w-0 flex-1 truncate">KI-News: {text(news[0])}{news.length > 1 && !offen ? ` · ${news.length - 1} weitere` : ''}</span>
        <ChevronDown className={'w-3.5 h-3.5 shrink-0 transition-transform ' + (offen ? 'rotate-180' : '')} />
      </button>
      {offen && (
        <ul className="mt-2 space-y-1.5 pl-5">
          {news.map((n) => (
            <li key={n.url}>
              <a href={n.url} target="_blank" rel="noreferrer" className="hover:text-foreground hover:underline">
                <span className="tabular-nums">{fmtDate(n.datum)}</span> · {text(n)}
              </a>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
