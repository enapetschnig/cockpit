/**
 * Die angebundenen Handwerker-Apps (Anzeige-Namen für Oberfläche und
 * Kunden-Zuordnung).
 *
 * ACHTUNG: Muss mit `api/_apps.ts` übereinstimmen — dort stehen zusätzlich die
 * Supabase-projectRefs, die der Datei-Proxy zum Abrufen der Bildschirmfotos
 * braucht. Eine App, die nur hier steht, kann keine Bilder anzeigen.
 */
export interface AppInfo { key: string; label: string }

export const APPS: AppInfo[] = [
  // Das Cockpit selbst (02.11.2026): Melden direkt hier, Dateien im eigenen Ablagebereich `cockpit-wuensche`.
  { key: 'cockpit', label: 'Mein Cockpit' },
  { key: 'lengauer-stockner', label: 'Holzbau Lengauer-Stockner' },
  { key: 'steron', label: 'Steron Poolbau' },
  { key: 'willroider', label: 'Holzbau Willroider' },
  { key: 'groismaier', label: 'Groismaier' },
  { key: 'cspowermetall', label: 'CS Powermetall' },
  { key: 'schrettl', label: 'Schrettl' },
  { key: 'monti.pro', label: 'BKS BauKomplettService' },
  { key: 'schafferhoferbau', label: 'Schafferhofer Bau' },
  { key: 'fasching', label: 'Fasching Gebäudetechnik' },
  { key: 'trippl', label: 'Mechanische Instandhaltung Trippl' },
  { key: 'ruffmichael', label: 'Ruff Michael' },
  { key: 'holzbaulutz', label: 'Holzbau Lutz' },
  { key: 'fliesentilger', label: 'Fliesen Tilger' },
  { key: 'holzbaugasser', label: 'Holzbau Gasser' },
  { key: 'birgmann', label: 'Tischlerei Birgmann' },
  { key: 'hofermontageteam', label: 'HT Montageteam Hofer Thomas' },
  { key: 'doerflinger', label: 'Dörflinger Wasser- und Heizungstechnik' },
  { key: 'holzbau-demo', label: 'Holzbau-Demo' },
  { key: 'steinbrecher', label: 'Holzbau Steinbrecher & Köberl' },
  { key: '3dscanimholzbau', label: '3D-SCAN im Holzbau (Netzker)' },
  { key: 'gaggl', label: 'Thomas Gaggl Metallbau' },
  { key: 'unterberger', label: 'Holzbau Unterberger' },
  { key: 'sonnenoase', label: 'Sonnenoase Wintergarten' },
  { key: 'compositesolutions', label: 'Composite Solutions' },
  { key: 'htpkellner', label: 'HTP Kellner' },
  { key: 'setec', label: 'SETEC GmbH' },
  { key: 'gtholzbau', label: 'GT-Holzbau (Kärntner Holzhaus)' },
  // massenermittlung.at (12.11.2026) – eigenes Produkt, nicht beim Roboter (siehe api/_apps.ts).
  { key: 'massenermittlung', label: 'massenermittlung.at' },
  { key: 'attl', label: 'ATTL Automationstechnik Lederer' },
  { key: 'et-koenig', label: 'ET-König' },
  { key: 'neumann', label: 'Neumann Metall' },
];

export const APP_LABEL: Record<string, string> =
  Object.fromEntries(APPS.map((a) => [a.key, a.label]));
