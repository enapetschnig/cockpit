/**
 * Haus & Umbau (privat, 02.12.2026): was Hauskauf, Grundstück, Umbau und Einrichtung gekostet haben.
 * Gegliedert nach Zweck (`kategorie`): oben auf einen Blick, wofür wie viel, darunter aufklappbar die Posten.
 * Posten stammen aus dem abfotografierten Rechnungsordner, den Handzetteln, Christophs Angaben, Amazon und dem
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
import {
  ChevronDown, Eye, EyeOff, Plus, Trash2, StickyNote, Home, MapPin, Sun, Flame, Zap, DoorOpen, Bath, Layers,
  CookingPot, BrickWall, Truck, Fence, Sofa, HandCoins, Fuel, CircleEllipsis, Check, type LucideIcon,
} from 'lucide-react';

const db = supabase as any;

interface Posten {
  id: string; datum: string | null; firma: string; wofuer: string; betrag: number; bereich: string; kategorie: string | null;
  quelle: string; seite: number | null; konto_am: string | null; notiz: string | null; zaehlt: boolean;
}

/** Zweck → Symbol und Farbe. Reihenfolge egal, sortiert wird nach Betrag. */
const KAT: Record<string, { icon: LucideIcon; farbe: string; bereich: string }> = {
  'Hauskauf': { icon: Home, farbe: 'bg-slate-700', bereich: 'kauf' },
  'Grundstück und Vermessung': { icon: MapPin, farbe: 'bg-slate-500', bereich: 'grund' },
  'Fenster und Türen': { icon: DoorOpen, farbe: 'bg-sky-500', bereich: 'umbau' },
  'Heizung und Sanitär': { icon: Flame, farbe: 'bg-orange-500', bereich: 'umbau' },
  'Photovoltaik': { icon: Sun, farbe: 'bg-amber-400', bereich: 'umbau' },
  'Küche': { icon: CookingPot, farbe: 'bg-rose-500', bereich: 'umbau' },
  'Baustoffe und Innenausbau': { icon: BrickWall, farbe: 'bg-stone-500', bereich: 'umbau' },
  'Bad und Fliesen': { icon: Bath, farbe: 'bg-cyan-500', bereich: 'umbau' },
  'Zaun und Außen': { icon: Fence, farbe: 'bg-emerald-500', bereich: 'umbau' },
  'Böden': { icon: Layers, farbe: 'bg-yellow-700', bereich: 'umbau' },
  'Möbel': { icon: Sofa, farbe: 'bg-violet-500', bereich: 'einrichtung' },
  'Elektro und Licht': { icon: Zap, farbe: 'bg-indigo-500', bereich: 'umbau' },
  'Helfer (bar)': { icon: HandCoins, farbe: 'bg-teal-600', bereich: 'umbau' },
  'Abbruch und Deponie': { icon: Truck, farbe: 'bg-zinc-400', bereich: 'umbau' },
  'Heizöl': { icon: Fuel, farbe: 'bg-neutral-400', bereich: 'betrieb' },
  'Sonstiges': { icon: CircleEllipsis, farbe: 'bg-neutral-300', bereich: 'umbau' },
};
const KAUF = ['Hauskauf', 'Grundstück und Vermessung'];
const QUELLE: Record<string, { label: string; farbe: string }> = {
  beleg: { label: 'Rechnung', farbe: 'bg-slate-100 text-slate-700' },
  handzettel: { label: 'Handzettel', farbe: 'bg-amber-100 text-amber-800' },
  angabe: { label: 'deine Angabe', farbe: 'bg-violet-100 text-violet-800' },
  konto: { label: 'nur Konto', farbe: 'bg-sky-100 text-sky-800' },
  hand: { label: 'von Hand', farbe: 'bg-slate-100 text-slate-700' },
};
const zahl = (s: string) => Number(s.replace(/\./g, '').replace(',', '.'));
const rund = (n: number) => `${Math.round(n).toLocaleString('de-AT')} €`;

export default function HausPage() {
  const [posten, setPosten] = useState<Posten[]>([]);
  const [laden, setLaden] = useState(true);
  const [offen, setOffen] = useState<string | null>(null);
  const [neu, setNeu] = useState({ firma: '', wofuer: '', betrag: '', datum: '', kategorie: 'Baustoffe und Innenausbau', notiz: '' });

  const neuLaden = useCallback(async () => {
    const { data, error } = await db.from('haus_posten').select('*').order('betrag', { ascending: false }).limit(2000);
    if (error) toast.error('Laden fehlgeschlagen');
    setPosten((data || []).map((p: any) => ({ ...p, betrag: Number(p.betrag) })));
    setLaden(false);
  }, []);
  useEffect(() => { neuLaden(); }, [neuLaden]);

  const s = useMemo(() => {
    const kosten = posten.filter((p) => p.bereich !== 'zurueck');
    const z = kosten.filter((p) => p.zaehlt);
    const sum = (l: Posten[]) => l.reduce((a, p) => a + p.betrag, 0);
    const kat = new Map<string, Posten[]>();
    for (const p of kosten) { const k = p.kategorie || 'Sonstiges'; kat.set(k, [...(kat.get(k) || []), p]); }
    const gruppen = [...kat.entries()]
      .map(([name, liste]) => ({ name, liste, summe: sum(liste.filter((p) => p.zaehlt)) }))
      .sort((a, b) => b.summe - a.summe);
    const zurueck = posten.filter((p) => p.bereich === 'zurueck');
    return {
      gesamt: sum(z), gruppen, zurueck, zurueckSumme: sum(zurueck.filter((p) => p.zaehlt)),
      kauf: sum(z.filter((p) => KAUF.includes(p.kategorie || ''))),
      ohneRechnung: sum(z.filter((p) => p.quelle === 'handzettel' || p.quelle === 'angabe')),
      ausgenommen: kosten.filter((p) => !p.zaehlt).length,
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
    const zurueck = neu.kategorie === 'Zurückbekommen';
    const { error } = await db.from('haus_posten').insert({
      firma: neu.firma.trim(), wofuer: neu.wofuer.trim() || '–', betrag: Math.abs(b), datum: neu.datum || null,
      kategorie: neu.kategorie, bereich: zurueck ? 'zurueck' : KAT[neu.kategorie]?.bereich || 'umbau', quelle: 'hand',
      notiz: neu.notiz.trim() || null,
    });
    if (error) return toast.error('Speichern fehlgeschlagen');
    setNeu({ ...neu, firma: '', wofuer: '', betrag: '', notiz: '' });
    neuLaden();
  };

  if (laden) return <div className="min-h-screen bg-background"><AppNav /><p className="p-6 text-muted-foreground">Laden …</p></div>;

  const umbau = s.gesamt - s.kauf;
  const kaufGruppen = s.gruppen.filter((g) => KAUF.includes(g.name));
  const umbauGruppen = s.gruppen.filter((g) => !KAUF.includes(g.name));
  const maxUmbau = Math.max(1, ...umbauGruppen.map((g) => g.summe));

  return (
    <div className="min-h-screen bg-background pb-20 sm:pb-0">
      <AppNav />
      <main className="max-w-4xl mx-auto px-4 py-6 space-y-6">
        {/* Auf einen Blick */}
        <Card className="p-5 sm:p-6">
          <div className="text-xs uppercase tracking-wide text-muted-foreground">Haus & Umbau · privat</div>
          <div className="mt-1 text-4xl sm:text-5xl font-bold tabular-nums">{eur(s.gesamt)}</div>
          <div className="mt-1 text-sm text-muted-foreground">
            Zurückbekommen {rund(s.zurueckSumme)} · bleibt <b className="text-foreground">{rund(s.gesamt - s.zurueckSumme)}</b>
          </div>

          {/* Ein Balken: wohin das Geld gegangen ist */}
          <div className="mt-5 flex h-4 w-full overflow-hidden rounded-full bg-muted">
            {s.gruppen.filter((g) => g.summe > 0).map((g) => (
              <div key={g.name} className={`${KAT[g.name]?.farbe || 'bg-neutral-300'} h-full border-r border-background last:border-0`}
                style={{ width: `${(g.summe / s.gesamt) * 100}%` }} title={`${g.name}: ${rund(g.summe)}`} />
            ))}
          </div>
          <div className="mt-4 grid grid-cols-3 gap-3 text-sm">
            <div><div className="text-xs text-muted-foreground">Kauf und Grund</div><div className="font-semibold tabular-nums">{rund(s.kauf)}</div></div>
            <div><div className="text-xs text-muted-foreground">Umbau und Einrichtung</div><div className="font-semibold tabular-nums">{rund(umbau)}</div></div>
            <div><div className="text-xs text-muted-foreground">davon ohne Rechnung</div><div className="font-semibold tabular-nums">{rund(s.ohneRechnung)}</div></div>
          </div>
        </Card>

        <Abschnitt titel="Kauf" summe={s.kauf}>
          {kaufGruppen.map((g) => (
            <Kategorie key={g.name} g={g} anteil={g.summe / s.gesamt} breite={g.summe / Math.max(1, s.kauf)}
              offen={offen === g.name} klick={() => setOffen(offen === g.name ? null : g.name)} aendern={aendern} loeschen={loeschen} />
          ))}
        </Abschnitt>

        <Abschnitt titel="Umbau und Einrichtung – wofür" summe={umbau}>
          {umbauGruppen.map((g) => (
            <Kategorie key={g.name} g={g} anteil={g.summe / Math.max(1, umbau)} breite={g.summe / maxUmbau}
              offen={offen === g.name} klick={() => setOffen(offen === g.name ? null : g.name)} aendern={aendern} loeschen={loeschen} />
          ))}
        </Abschnitt>

        {s.zurueck.length > 0 && (
          <Card className="p-4">
            <div className="flex items-baseline justify-between gap-2 mb-1">
              <h2 className="font-semibold">Zurückbekommen</h2>
              <span className="text-lg font-bold tabular-nums text-emerald-700">+ {eur(s.zurueckSumme)}</span>
            </div>
            <p className="text-xs text-muted-foreground mb-2">Förderung und Anteile, die aufs Privatkonto gekommen sind</p>
            <div className="divide-y">{s.zurueck.map((p) => <Zeile key={p.id} p={p} aendern={aendern} loeschen={loeschen} />)}</div>
          </Card>
        )}

        <p className="text-xs text-muted-foreground flex flex-wrap gap-x-3 gap-y-1 items-center">
          Woher ein Posten kommt:
          {['beleg', 'handzettel', 'angabe', 'konto'].map((q) => (
            <span key={q} className={`rounded px-1.5 py-0.5 ${QUELLE[q].farbe}`}>{QUELLE[q].label}</span>
          ))}
          <span className="flex items-center gap-1 text-emerald-700"><Check className="w-3.5 h-3.5" /> am Privatkonto gefunden</span>
          {s.ausgenommen > 0 && <span>· {s.ausgenommen} Posten stehen da, zählen aber nicht mit (grau)</span>}
        </p>

        <details className="text-sm">
          <summary className="cursor-pointer text-muted-foreground">Posten dazuschreiben</summary>
          <div className="flex flex-wrap gap-2 items-end mt-3">
            <div className="flex-1 min-w-[140px]"><Label className="text-xs text-muted-foreground">Firma</Label><Input value={neu.firma} onChange={(e) => setNeu({ ...neu, firma: e.target.value })} /></div>
            <div className="flex-1 min-w-[140px]"><Label className="text-xs text-muted-foreground">Wofür</Label><Input value={neu.wofuer} onChange={(e) => setNeu({ ...neu, wofuer: e.target.value })} /></div>
            <div className="w-28"><Label className="text-xs text-muted-foreground">Betrag €</Label><Input value={neu.betrag} onChange={(e) => setNeu({ ...neu, betrag: e.target.value })} placeholder="0,00" /></div>
            <div><Label className="text-xs text-muted-foreground">Datum</Label><Input type="date" value={neu.datum} onChange={(e) => setNeu({ ...neu, datum: e.target.value })} /></div>
            <div><Label className="text-xs text-muted-foreground">Zweck</Label>
              <select className="h-10 rounded-md border bg-background px-2 text-sm" value={neu.kategorie} onChange={(e) => setNeu({ ...neu, kategorie: e.target.value })}>
                {Object.keys(KAT).map((k) => <option key={k} value={k}>{k}</option>)}
                <option value="Zurückbekommen">Zurückbekommen</option>
              </select>
            </div>
            <div className="flex-1 min-w-[160px]"><Label className="text-xs text-muted-foreground">Notiz</Label><Input value={neu.notiz} onChange={(e) => setNeu({ ...neu, notiz: e.target.value })} /></div>
            <Button size="sm" onClick={speichern} className="gap-1"><Plus className="w-4 h-4" /> Dazu</Button>
          </div>
        </details>
      </main>
    </div>
  );
}

function Abschnitt({ titel, summe, children }: { titel: string; summe: number; children: React.ReactNode }) {
  return (
    <section>
      <div className="flex items-baseline justify-between gap-2 px-1 mb-2">
        <h2 className="font-semibold">{titel}</h2>
        <span className="font-semibold tabular-nums">{eur(summe)}</span>
      </div>
      <Card className="divide-y overflow-hidden">{children}</Card>
    </section>
  );
}

function Kategorie({ g, anteil, breite, offen, klick, aendern, loeschen }: {
  g: { name: string; liste: Posten[]; summe: number }; anteil: number; breite: number; offen: boolean; klick: () => void;
  aendern: (id: string, patch: Partial<Posten>) => void; loeschen: (p: Posten) => void;
}) {
  const k = KAT[g.name] || KAT.Sonstiges;
  const Icon = k.icon;
  const groesste = g.liste.filter((p) => p.zaehlt).slice(0, 3).map((p) => (p.firma === 'bar' ? p.wofuer : p.firma));
  const kurz = [...new Set(groesste)].join(', ');
  return (
    <div>
      <button className="w-full text-left px-4 py-3 hover:bg-muted/40 transition-colors" onClick={klick}>
        <div className="flex items-center gap-3">
          <span className={`shrink-0 w-9 h-9 rounded-lg ${k.farbe} text-white flex items-center justify-center`}><Icon className="w-5 h-5" /></span>
          <div className="flex-1 min-w-0">
            <div className="flex items-baseline justify-between gap-2">
              <span className="font-medium truncate">{g.name}</span>
              <span className="font-semibold tabular-nums shrink-0">{eur(g.summe)}</span>
            </div>
            <div className="mt-1.5 h-1.5 w-full rounded-full bg-muted overflow-hidden">
              <div className={`h-full rounded-full ${k.farbe}`} style={{ width: `${Math.max(1, breite * 100)}%` }} />
            </div>
            <div className="mt-1 flex justify-between gap-2 text-[11px] text-muted-foreground">
              <span className="truncate">{kurz}{g.liste.length > 3 ? ` und ${g.liste.length - 3} weitere` : ''}</span>
              <span className="shrink-0 tabular-nums">{Math.round(anteil * 100)} %</span>
            </div>
          </div>
          <ChevronDown className={`w-4 h-4 shrink-0 text-muted-foreground transition-transform ${offen ? 'rotate-180' : ''}`} />
        </div>
      </button>
      {offen && (
        <div className="bg-muted/30 px-4 divide-y border-t">
          {g.liste.map((p) => <Zeile key={p.id} p={p} aendern={aendern} loeschen={loeschen} />)}
        </div>
      )}
    </div>
  );
}

function Zeile({ p, aendern, loeschen }: {
  p: Posten; aendern: (id: string, patch: Partial<Posten>) => void; loeschen: (p: Posten) => void;
}) {
  const q = QUELLE[p.quelle] || QUELLE.beleg;
  return (
    <div className={`group py-2.5 text-sm ${p.zaehlt ? '' : 'opacity-50'}`}>
      <div className="flex items-start gap-2">
        <div className="flex-1 min-w-0">
          <div><span className="font-medium">{p.firma === 'bar' ? p.wofuer : p.firma}</span>{p.firma !== 'bar' && <span className="text-muted-foreground"> · {p.wofuer}</span>}</div>
          <div className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] text-muted-foreground">
            {p.datum && <span className="tabular-nums">{fmtDate(p.datum)}</span>}
            <span className={`rounded px-1.5 py-0.5 ${q.farbe}`}>{q.label}{p.seite ? ` · S. ${p.seite}` : ''}</span>
            {p.konto_am && <span className="flex items-center gap-0.5 text-emerald-700"><Check className="w-3 h-3" /> Konto {fmtDate(p.konto_am)}</span>}
            {!p.zaehlt && <span>zählt nicht mit</span>}
          </div>
          {p.notiz && (
            <div className="mt-1 flex gap-1 text-xs text-amber-800"><StickyNote className="w-3.5 h-3.5 shrink-0 mt-0.5" /><span>{p.notiz}</span></div>
          )}
        </div>
        <span className={`tabular-nums font-medium shrink-0 ${p.zaehlt ? '' : 'line-through'}`}>{eur(p.betrag)}</span>
        <div className="flex shrink-0 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity">
          <Button size="icon" variant="ghost" className="h-7 w-7" title={p.zaehlt ? 'nicht mitzählen' : 'wieder mitzählen'}
            onClick={() => aendern(p.id, { zaehlt: !p.zaehlt })}>
            {p.zaehlt ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
          </Button>
          <Button size="icon" variant="ghost" className="h-7 w-7" title="löschen" onClick={() => loeschen(p)}><Trash2 className="w-4 h-4" /></Button>
        </div>
      </div>
    </div>
  );
}
