/**
 * Die angebundenen Handwerker-Apps.
 *
 * ACHTUNG: Bei einer neuen App auch `src/lib/apps.ts` ergänzen — das ist die
 * Liste für die Oberfläche (Auswahlfeld beim Kunden, Namen im Wünsche-Bereich). Jede App schickt ihre Meldungen selbst
 * hierher (Datenbank-Trigger) – wir brauchen daher KEINE Supabase-Schlüssel
 * der Apps, nur die projectRef für den Datei-Abruf und das gemeinsame
 * Geheimnis FEEDBACK_SHARED_SECRET.
 */
export interface AppInfo { key: string; label: string; projectRef: string }

export const APPS: AppInfo[] = [
  // Das Cockpit selbst (02.11.2026) – Dateien liegen im CRM-Supabase, Ablagebereich `cockpit-wuensche`.
  { key: 'cockpit', label: 'Mein Cockpit', projectRef: 'xyhgckqxowqnzjtoblfs' },
  { key: 'lengauer-stockner', label: 'Holzbau Lengauer-Stockner', projectRef: 'icmxtnqjtflmrpwztxmn' },
  { key: 'steron', label: 'Steron Poolbau', projectRef: 'keqnrzispxnvdzephcfv' },
  { key: 'willroider', label: 'Holzbau Willroider', projectRef: 'ylqbxnsxksbtsqrcwtuq' },
  { key: 'groismaier', label: 'Groismaier', projectRef: 'tdehljzmqwmfgfoyyoee' },
  { key: 'cspowermetall', label: 'CS Powermetall', projectRef: 'jtdkilylwpgwqumzkdne' },
  { key: 'schrettl', label: 'Schrettl', projectRef: 'pwzfplzwmufvfjaubfcp' },
  // Ordner heißt monti.pro, die App selbst heißt BKS BauKomplettService.
  // projectRef = die LAUFZEIT-Ref aus der .env der App (nicht die aus config.toml!).
  { key: 'monti.pro', label: 'BKS BauKomplettService', projectRef: 'zbxizeirecoipqvxymdx' },
  { key: 'schafferhoferbau', label: 'Schafferhofer Bau', projectRef: 'fxsjhdsitwtjasxbmksr' },
  { key: 'fasching', label: 'Fasching Gebäudetechnik', projectRef: 'tomvlelicqsfkxzppgrc' },
  { key: 'trippl', label: 'Mechanische Instandhaltung Trippl', projectRef: 'mnjtoblukckuifceqsds' },
  { key: 'ruffmichael', label: 'Ruff Michael', projectRef: 'xaugcspfgtuozlijdfqu' },
  { key: 'holzbaulutz', label: 'Holzbau Lutz', projectRef: 'rjrknonzqwttmcpgjamw' },
  // Repo heißt fliesentilger. projectRef aus dem LIVE-Bundle von tilger.app
  // geprüft – die config.toml des Repos zeigt auf ein fremdes Projekt.
  { key: 'fliesentilger', label: 'Fliesen Tilger', projectRef: 'qrmzuxwjcxrmdhvtpryf' },
  { key: 'holzbaugasser', label: 'Holzbau Gasser', projectRef: 'htmpybiittuagaveqwqi' },
  // Ordner heißt tischlerei_birgmann. projectRef aus dem Live-Bundle von
  // birgmann.app – die config.toml des Repos enthält nur "DEIN-PROJEKT-ID".
  { key: 'birgmann', label: 'Tischlerei Birgmann', projectRef: 'irfhbetcnxhuvoxgjeym' },
  { key: 'hofermontageteam', label: 'HT Montageteam Hofer Thomas', projectRef: 'luxnyybspuvzhjcfohbp' },
  { key: 'doerflinger', label: 'Dörflinger Wasser- und Heizungstechnik', projectRef: 'xsflcdvorwaufiagvilw' },
  { key: 'holzbau-demo', label: 'Holzbau-Demo', projectRef: 'yernlanmcepfhazzfucj' },
  { key: 'steinbrecher', label: 'Holzbau Steinbrecher & Köberl', projectRef: 'prdyutjcarsdzdnvlznu' },
  { key: '3dscanimholzbau', label: '3D-SCAN im Holzbau (Netzker)', projectRef: 'zmpjhstslooexuxmkqlg' },
  // Ordner heißt metalldemo (Kopie der CS-Powermetall-App); Repo, Vercel und Supabase heißen gaggl.
  { key: 'gaggl', label: 'Thomas Gaggl Metallbau', projectRef: 'versolkykdvtnhbatrcx' },
  { key: 'unterberger', label: 'Holzbau Unterberger', projectRef: 'rzusgmhfrpcvqfrhkmvy' },
  { key: 'sonnenoase', label: 'Sonnenoase Wintergarten', projectRef: 'ykzaiauumeasvbdlryja' },
  // Composite Solutions CSG GmbH (02.11.2026), Leichtbau/Verbundwerkstoffe – Repo/Vercel compositesolutions.
  { key: 'compositesolutions', label: 'Composite Solutions', projectRef: 'tfkhiofspqmbbwqtvjxi' },
  // HTP Kellner GmbH (06.11.2026), Ein-Mann-Holzbaubetrieb – Repo/Vercel htpkellner.
  { key: 'htpkellner', label: 'HTP Kellner', projectRef: 'mxjmztvdctiegkeirgra' },
  // SETEC GmbH (Elektrik + PV, Kindberg) – bis 16.11.2026 Elektriker-Demo „mayr“; Repo/Vercel/Supabase-Name setec.
  { key: 'setec', label: 'SETEC GmbH', projectRef: 'xcsbbaiwzdivmaodltxm' },
  // GT-Holzbau - Geisselbacher GmbH / Kärntner Holzhaus (16.11.2026), Kopie der Steinbrecher-App – Repo/Vercel gtholzbau.
  { key: 'gtholzbau', label: 'GT-Holzbau (Kärntner Holzhaus)', projectRef: 'axppqktkhhlpcsezobko' },
  // massenermittlung.at (12.11.2026) – eigenes Produkt (Architektenplan → Aufmaß), Repo/Vercel massenermittlung. Meldungen ohne Bild und Ton.
  // Mit Absicht nicht beim Roboter: Änderungen an der Erkennung brauchen die Messläufe des Projekts (Feldtest).
  { key: 'massenermittlung', label: 'massenermittlung.at', projectRef: 'kozjixaelotjjhdrztjx' },
  // ATTL – Automationstechnik Thomas Lederer GmbH + Einzelfirma, Saalfelden (20.11.2026), ERP aus der SETEC-Vorlage – Repo/Vercel attl.
  { key: 'attl', label: 'ATTL Automationstechnik Lederer', projectRef: 'obbmbczosyqlaszclnen' },
  // ET-König GmbH (Elektro + PV, Projektdokumentation/Erstaufnahme, 24.11.2026) – Repo/Vercel et-koenig.
  { key: 'et-koenig', label: 'ET-König', projectRef: 'nvwtnibmhswqinimmpqc' },
  // Hannes Neumann GmbH / Neumann Metall, Schlosserei, Mariapfarr (03.12.2026) – Repo/Vercel/Supabase-Name neumann.
  // Nicht verwechseln: „neumannmetall“ ist die neutrale Vorführ-Demo (Ordner vorzeigedemo) und nicht angebunden.
  { key: 'neumann', label: 'Neumann Metall', projectRef: 'sbtqkrkpayigduzecoyd' },
];

const BY_KEY = new Map(APPS.map((a) => [a.key, a]));
export const appInfo = (key: string): AppInfo | undefined => BY_KEY.get(key);
export const appLabel = (key: string): string => BY_KEY.get(key)?.label ?? key;

/** Zeitsicherer Vergleich – verhindert, dass man das Secret über die Antwortzeit errät. */
export function secretGleich(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

/**
 * Wer über die Endpunkte mit Dienst-Schlüssel (service role) an Kundendaten darf:
 * nur der Inhaber. Ein gültiger Supabase-Login allein reicht nicht – sonst sähe
 * jedes Konto im Projekt die Dateien aller Kunden-Apps. Mehrere IDs mit Komma trennen.
 */
export const INHABER_IDS = (process.env.INHABER_USER_IDS || '83edc9c7-26a7-4f56-8806-cdfe253b9751')
  .split(',').map((s) => s.trim().toLowerCase()).filter(Boolean);
export const istInhaber = (userId: string | undefined): boolean => !!userId && INHABER_IDS.includes(userId.toLowerCase());

/** Telegram-Push. Ohne Konfiguration wird nur geloggt – der Eingang darf daran nie scheitern. */
export async function sendTelegram(text: string): Promise<void> {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  const chatId = process.env.TELEGRAM_CHAT_ID;
  if (!token || !chatId) { console.warn('[telegram] nicht konfiguriert:', text); return; }
  try {
    await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ chat_id: chatId, text, disable_web_page_preview: true }),
    });
  } catch (e) {
    console.error('[telegram] Senden fehlgeschlagen:', e);
  }
}
