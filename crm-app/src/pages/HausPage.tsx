/**
 * Haus & Umbau (privat, 02.12.2026): was Hauskauf, Grundstück, Umbau und Einrichtung gekostet haben.
 * Posten stammen aus dem abfotografierten Rechnungsordner, den Handzetteln, Christophs Angaben und dem
 * Privatkonto. Jede Zeile zeigt, woher sie kommt; Handschriftliches steht als Notiz dabei.
 */
import { useCallback, useEffect, useMemo, useState } from 'react';
import { AppNav } from '@/components/AppNav';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { eur, fmtDate } from '@/types/billing';
import { ChevronDown, ChevronRight, Eye, EyeOff, Plus, Trash2, StickyNote } from 'lucide-react';

const db = supabase as any;

interface Posten {
  id: string; datum: string | null; firma: string; wofuer: string; betrag: number; bereich: string;
  quelle: string; seite: number | null; konto_am: string | null; notiz: string | null; zaehlt: boolean;
}

const BEREICHE: [string, string, string][] = [
  ['kauf', 'Hauskauf', 'Kaufpreis, Steuer, Notar'],
  ['grund', 'Grundstück dazu', 'Zukauf, Vermessung, Eintragung'],
  ['umbau', 'Umbau', 'Handwerker, Baustoffe, Photovoltaik, Zaun'],
  ['einrichtung', 'Möbel und Geräte', 'Küchengeräte, Möbel'],
  ['betrieb', 'Heizöl und Laufendes', 'kein Umbau, aber im Ordner'],
];
const QUELLE: Record<string, { label: string; farbe: string }> = {
  beleg: { label: 'Rechnung', farbe: 'bg-slate-100 text-slate-700' },
  handzettel: { label: 'Handzettel', farbe: 'bg-amber-100 text-amber-800' },
  angabe: { label: 'deine Angabe', farbe: 'bg-violet-100 text-violet-800' },
  konto: { label: 'nur Konto', farbe: 'bg-sky-100 text-sky-800' },
  hand: { label: 'von Hand', farbe: 'bg-slate-100 text-slate-700' },
};
const zahl = (s: string) => Number(s.replace(/\./g, '').replace(',', '.'));

export default function HausPage() {
  const [posten, setPosten] = useState<Posten[]>([]);
  const [laden, setLaden] = useState(true);
  const [offen, setOffen] = useState<Record<string, boolean>>({});
  const [neu, setNeu] = useState({ firma: '', wofuer: '', betrag: '', datum: '', bereich: 'umbau', notiz: '' });

  const neuLaden = useCallback(async () => {
    const { data, error } = await db.from('haus_posten').select('*').order('datum', { nullsFirst: false }).limit(2000);
    if (error) toast.error('Laden fehlgeschlagen');
    setPosten((data || []).map((p: any) => ({ ...p, betrag: Number(p.betrag) })));
    setLaden(false);
  }, []);
  useEffect(() => { neuLaden(); }, [neuLaden]);

  const s = useMemo(() => {
    const z = posten.filter((p) => p.zaehlt);
    const sum = (f: (p: Posten) => boolean) => z.filter(f).reduce((a, p) => a + p.betrag, 0);
    const kosten = (p: Posten) => p.bereich !== 'zurueck';
    return {
      gesamt: sum(kosten),
      zurueck: sum((p) => p.bereich === 'zurueck'),
      beleg: sum((p) => kosten(p) && (p.quelle === 'beleg' || p.quelle === 'hand')),
      handzettel: sum((p) => kosten(p) && p.quelle === 'handzettel'),
      angabe: sum((p) => kosten(p) && p.quelle === 'angabe'),
      konto: sum((p) => kosten(p) && p.quelle === 'konto'),
      jeBereich: (b: string) => sum((p) => p.bereich === b),
    };
  }, [posten]);

  const aendern = async (id: string, patch: Partial<Posten>) => { await db.from('haus_posten').update(patch).eq('id', id); neuLaden(); };
  const loeschen = async (p: Posten) => {
    if (!window.confirm(`„${p.firma} – ${p.wofuer}“ löschen?`)) return;
    await db.from('haus_posten').delete().eq('id', p.id); neuLaden();
  };
  const speichern = async () => {
    const b = zahl(neu.betrag);
    if (!neu.firma.trim() || !Number.isFinite(b) || !b) return toast.error('Firma und Betrag eintragen');
    const { error } = await db.from('haus_posten').insert({
      firma: neu.firma.trim(), wofuer: neu.wofuer.trim() || '–', betrag: Math.abs(b), datum: neu.datum || null,
      bereich: neu.bereich, quelle: 'hand', notiz: neu.notiz.trim() || null,
    });
    if (error) return toast.error('Speichern fehlgeschlagen');
    setNeu({ ...neu, firma: '', wofuer: '', betrag: '', notiz: '' });
    neuLaden();
  };

  if (laden) return <div className="min-h-screen bg-background"><AppNav /><p className="p-6 text-muted-foreground">Laden …</p></div>;

  const zurueck = posten.filter((p) => p.bereich === 'zurueck');

  return (
    <div className="min-h-screen bg-background pb-20 sm:pb-0">
      <AppNav />
      <main className="max-w-5xl mx-auto px-4 py-6 space-y-5">
        <div>
          <h1 className="text-2xl font-bold mb-1">Haus & Umbau</h1>
          <p className="text-sm text-muted-foreground">
            Privat. Alles, was Haus, Grundstück, Umbau und Einrichtung gekostet haben – aus deinem Rechnungsordner,
            den Handzetteln, deinen Angaben und dem Privatkonto.
          </p>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          <Card className="p-4 bg-primary/5 border-primary/30 col-span-2">
            <div className="text-xs text-muted-foreground">Gesamt</div>
            <div className="text-3xl font-bold tabular-nums">{eur(s.gesamt)}</div>
            <div className="text-[11px] text-muted-foreground">
              zurückbekommen {eur(s.zurueck)} · bleibt {eur(s.gesamt - s.zurueck)}
            </div>
          </Card>
          <Card className="p-4">
            <div className="text-xs text-muted-foreground">Mit Rechnung</div>
            <div className="text-xl font-bold tabular-nums">{eur(s.beleg)}</div>
            <div className="text-[11px] text-muted-foreground">nur am Konto: {eur(s.konto)}</div>
          </Card>
          <Card className="p-4">
            <div className="text-xs text-muted-foreground">Ohne Rechnung</div>
            <div className="text-xl font-bold tabular-nums">{eur(s.handzettel + s.angabe)}</div>
            <div className="text-[11px] text-muted-foreground">Handzettel {eur(s.handzettel)} · Angaben {eur(s.angabe)}</div>
          </Card>
        </div>

        {BEREICHE.map(([key, titel, unter]) => {
          const liste = posten.filter((p) => p.bereich === key);
          if (!liste.length) return null;
          const firmen = new Map<string, Posten[]>();
          for (const p of liste) firmen.set(p.firma, [...(firmen.get(p.firma) || []), p]);
          const gruppen = [...firmen.entries()]
            .map(([firma, zeilen]) => ({ firma, zeilen, summe: zeilen.filter((p) => p.zaehlt).reduce((a, p) => a + p.betrag, 0) }))
            .sort((a, b) => b.summe - a.summe);
          return (
            <Card key={key} className="p-4">
              <div className="flex flex-wrap items-baseline justify-between gap-2 mb-2">
                <div>
                  <h2 className="font-semibold">{titel}</h2>
                  <p className="text-xs text-muted-foreground">{unter}</p>
                </div>
                <span className="text-lg font-bold tabular-nums">{eur(s.jeBereich(key))}</span>
              </div>
              <div className="divide-y">
                {gruppen.map((g) => {
                  const k = `${key}|${g.firma}`;
                  const einzeln = g.zeilen.length === 1;
                  const auf = einzeln || offen[k];
                  return (
                    <div key={k}>
                      {!einzeln && (
                        <button className="w-full flex items-center gap-2 py-2 text-sm text-left hover:bg-muted/40"
                          onClick={() => setOffen({ ...offen, [k]: !offen[k] })}>
                          {auf ? <ChevronDown className="w-4 h-4 shrink-0" /> : <ChevronRight className="w-4 h-4 shrink-0" />}
                          <span className="flex-1 font-medium">{g.firma}</span>
                          <span className="text-[11px] text-muted-foreground">{g.zeilen.length} Posten</span>
                          <span className="tabular-nums font-medium w-28 text-right">{eur(g.summe)}</span>
                        </button>
                      )}
                      {auf && g.zeilen.map((p) => <Zeile key={p.id} p={p} mitFirma={einzeln} aendern={aendern} loeschen={loeschen} />)}
                    </div>
                  );
                })}
              </div>
            </Card>
          );
        })}

        {zurueck.length > 0 && (
          <Card className="p-4">
            <div className="flex flex-wrap items-baseline justify-between gap-2 mb-2">
              <div>
                <h2 className="font-semibold">Zurückbekommen</h2>
                <p className="text-xs text-muted-foreground">Förderung und Anteile, die aufs Privatkonto gekommen sind</p>
              </div>
              <span className="text-lg font-bold tabular-nums text-emerald-700">+ {eur(s.zurueck)}</span>
            </div>
            <div className="divide-y">{zurueck.map((p) => <Zeile key={p.id} p={p} mitFirma aendern={aendern} loeschen={loeschen} />)}</div>
          </Card>
        )}

        <Card className="p-4">
          <h2 className="font-semibold mb-2">Posten dazu</h2>
          <div className="flex flex-wrap gap-2 items-end">
            <div className="flex-1 min-w-[140px]"><Label className="text-xs text-muted-foreground">Firma</Label><Input value={neu.firma} onChange={(e) => setNeu({ ...neu, firma: e.target.value })} /></div>
            <div className="flex-1 min-w-[140px]"><Label className="text-xs text-muted-foreground">Wofür</Label><Input value={neu.wofuer} onChange={(e) => setNeu({ ...neu, wofuer: e.target.value })} /></div>
            <div className="w-28"><Label className="text-xs text-muted-foreground">Betrag €</Label><Input value={neu.betrag} onChange={(e) => setNeu({ ...neu, betrag: e.target.value })} placeholder="0,00" /></div>
            <div><Label className="text-xs text-muted-foreground">Datum</Label><Input type="date" value={neu.datum} onChange={(e) => setNeu({ ...neu, datum: e.target.value })} /></div>
            <div><Label className="text-xs text-muted-foreground">Bereich</Label>
              <select className="h-10 rounded-md border bg-background px-2 text-sm" value={neu.bereich} onChange={(e) => setNeu({ ...neu, bereich: e.target.value })}>
                {BEREICHE.map(([k, t]) => <option key={k} value={k}>{t}</option>)}
                <option value="zurueck">Zurückbekommen</option>
              </select>
            </div>
            <div className="flex-1 min-w-[160px]"><Label className="text-xs text-muted-foreground">Notiz</Label><Input value={neu.notiz} onChange={(e) => setNeu({ ...neu, notiz: e.target.value })} /></div>
            <Button size="sm" onClick={speichern} className="gap-1"><Plus className="w-4 h-4" /> Dazu</Button>
          </div>
        </Card>
      </main>
    </div>
  );
}

function Zeile({ p, mitFirma, aendern, loeschen }: {
  p: Posten; mitFirma: boolean; aendern: (id: string, patch: Partial<Posten>) => void; loeschen: (p: Posten) => void;
}) {
  const q = QUELLE[p.quelle] || QUELLE.beleg;
  return (
    <div className={`py-2 text-sm ${p.zaehlt ? '' : 'opacity-50'} ${mitFirma ? '' : 'pl-6'}`}>
      <div className="flex items-center gap-2">
        <span className="w-16 shrink-0 text-muted-foreground tabular-nums text-xs">{p.datum ? fmtDate(p.datum).slice(0, 8) : '–'}</span>
        <span className="flex-1 min-w-0">
          {mitFirma && <span className="font-medium">{p.firma} · </span>}{p.wofuer}
        </span>
        <span className={`hidden sm:inline shrink-0 text-[10px] rounded px-1.5 py-0.5 ${q.farbe}`}>
          {q.label}{p.seite ? ` · S. ${p.seite}` : ''}
        </span>
        <span className="tabular-nums font-medium w-24 text-right shrink-0">{eur(p.betrag)}</span>
        <Button size="icon" variant="ghost" className="h-7 w-7 shrink-0" title={p.zaehlt ? 'nicht mitzählen' : 'wieder mitzählen'}
          onClick={() => aendern(p.id, { zaehlt: !p.zaehlt })}>
          {p.zaehlt ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
        </Button>
        <Button size="icon" variant="ghost" className="h-7 w-7 shrink-0" title="löschen" onClick={() => loeschen(p)}><Trash2 className="w-4 h-4" /></Button>
      </div>
      {(p.notiz || p.konto_am || !p.zaehlt) && (
        <div className="ml-[4.5rem] mt-0.5 space-y-0.5 text-xs">
          {p.konto_am && <div className="text-emerald-700">Am Privatkonto gefunden: {fmtDate(p.konto_am)}</div>}
          {p.notiz && <div className="flex gap-1 text-amber-800"><StickyNote className="w-3.5 h-3.5 shrink-0 mt-0.5" /><span>{p.notiz}</span></div>}
          {!p.zaehlt && <div className="text-muted-foreground">zählt nicht mit</div>}
        </div>
      )}
    </div>
  );
}
