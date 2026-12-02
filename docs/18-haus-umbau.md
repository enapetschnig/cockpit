# Haus & Umbau (crm-app `/haus`, seit 02.12.2026)

Wo: Mehr → Privat → „Haus & Umbau“. Privat, hat mit der Firma nichts zu tun; nur der Inhaber sieht es.
Code: `crm-app/src/pages/HausPage.tsx` (gegliedert nach Zweck = Spalte `kategorie`), Tabelle `crm.haus_posten`
(`crm-app/supabase/migrations/20261202120000_haus_posten.sql`, enthält auch die Startdaten).

## Woher die Posten kommen (`quelle`)
- `beleg`: Rechnung aus dem abfotografierten Ordner (77 Seiten, `seite` = Seite im PDF) oder nachgereicht.
- `handzettel`: Christophs handschriftliche Listen (Seiten 25 und 72). Zählen mit, Notiz sagt, woher.
- `angabe`: von Christoph genannt, ohne Beleg (Fenster 10.000 €, Küche ca. 8.000 €).
- `konto`: nur am Privatkonto gefunden (Auszüge 12/2025–12/2026), keine Rechnung im Ordner.
- `hand`: auf der Seite selbst dazugeschrieben.

## Regeln
- Betrag = was bezahlt wurde, wenn die Zahlung am Konto steht (Skonto, Mahnspesen), sonst der Rechnungsbetrag.
- `konto_am` = Tag der Abbuchung am Privatkonto. Rechnungen vor dem 11.12.2025 lassen sich nicht abgleichen.
- Alles Handschriftliche auf den Belegen steht wörtlich in `notiz`.
- `zaehlt = false`: steht da, zählt aber nicht (z. B. die handschriftliche Zwischensumme „ca. 34.600 €“).
- Bereich `zurueck` (Handwerkerbonus, Anteile von Sarah) wird nicht abgezogen, sondern daneben gezeigt.
- Kreditraten, Versicherung und Strom sind bewusst nicht drin.
