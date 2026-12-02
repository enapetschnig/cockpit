-- Haus und Umbau: Amazon-Bestellungen aus Christophs Bildschirmfotos (02.12.2026) nachgetragen.
insert into crm.haus_posten (datum, firma, wofuer, betrag, bereich, quelle, konto_am, notiz, zaehlt)
select * from (values
  ('2026-02-02'::date, 'Amazon', 'Nachttisch', 24.19, 'einrichtung', 'beleg', '2026-02-04'::date, 'Amazon-Bestellübersicht (Bildschirmfoto vom 02.12.2026)', true),
  ('2026-02-02'::date, 'Amazon', 'LED-Feuchtraumleuchte 120 cm', 27.43, 'umbau', 'beleg', '2026-02-04'::date, 'Amazon-Bestellübersicht (Bildschirmfoto vom 02.12.2026)', true),
  ('2026-01-15'::date, 'Amazon', 'Mini-Farbroller', 4.97, 'umbau', 'beleg', '2026-01-19'::date, 'Amazon-Bestellübersicht (Bildschirmfoto vom 02.12.2026)', true),
  ('2026-01-14'::date, 'Amazon', 'Garderobenhaken für Akustikpaneele', 13.40, 'umbau', 'beleg', '2026-01-16'::date, 'Amazon-Bestellübersicht (Bildschirmfoto vom 02.12.2026)', true),
  ('2026-01-20'::date, 'Amazon', 'Transparente Klebefolie (Küchenrückwand)', 12.10, 'umbau', 'beleg', '2026-01-22'::date, 'Amazon-Bestellübersicht (Bildschirmfoto vom 02.12.2026)', true),
  ('2026-01-15'::date, 'Amazon', 'PVC-Vinylboden Betonoptik, 2 Zuschnitte', 178.64, 'umbau', 'beleg', '2026-01-16'::date, 'Amazon-Bestellübersicht (Bildschirmfoto vom 02.12.2026)', true),
  ('2026-01-04'::date, 'Amazon', 'Pendelleuchte Esstisch', 92.51, 'einrichtung', 'beleg', '2026-01-07'::date, 'Amazon-Bestellübersicht (Bildschirmfoto vom 02.12.2026)', true),
  ('2026-01-04'::date, 'Amazon', 'LED-Deckenlampe, 2 Ringe', 51.42, 'einrichtung', 'beleg', '2026-01-07'::date, 'Amazon-Bestellübersicht (Bildschirmfoto vom 02.12.2026)', true),
  ('2026-01-04'::date, 'Amazon', 'Plissees nach Maß', 52.98, 'einrichtung', 'beleg', '2026-01-08'::date, 'Amazon-Bestellübersicht (Bildschirmfoto vom 02.12.2026)', true),
  ('2026-01-04'::date, 'Amazon', 'LED-Deckenleuchte Wohnzimmer', 70.58, 'einrichtung', 'beleg', '2026-01-07'::date, 'Amazon-Bestellübersicht (Bildschirmfoto vom 02.12.2026)', true),
  ('2025-12-06'::date, 'Amazon', 'Bewegungsmelder Decke', 17.99, 'umbau', 'beleg', null::date, 'Amazon-Bestellübersicht (Bildschirmfoto vom 02.12.2026)', true),
  ('2025-12-03'::date, 'Amazon', 'LED-Einbaustrahler', 30.24, 'umbau', 'beleg', null::date, 'Amazon-Bestellübersicht (Bildschirmfoto vom 02.12.2026)', true),
  ('2025-12-11'::date, 'Amazon', 'Waschbeckenunterschrank Eiche', 292.00, 'umbau', 'beleg', '2025-12-12'::date, 'Amazon-Bestellübersicht (Bildschirmfoto vom 02.12.2026)', true),
  ('2025-12-10'::date, 'Amazon', 'LED-Aluprofile und LED-Streifen', 72.05, 'umbau', 'beleg', '2025-12-15'::date, 'Amazon-Bestellübersicht (Bildschirmfoto vom 02.12.2026)', true),
  ('2025-12-15'::date, 'Amazon', 'Handtuchhalter, 6er-Set', 11.09, 'einrichtung', 'beleg', '2025-12-17'::date, 'Amazon-Bestellübersicht (Bildschirmfoto vom 02.12.2026)', true),
  ('2025-12-15'::date, 'Amazon', 'Unterputz-Bewegungsmelder', 31.98, 'umbau', 'beleg', '2025-12-17'::date, 'Amazon-Bestellübersicht (Bildschirmfoto vom 02.12.2026)', true),
  ('2025-12-11'::date, 'Amazon', 'Waschtischarmatur und Aufsatzwaschbecken', 167.07, 'umbau', 'beleg', '2025-12-12'::date, 'Amazon-Bestellübersicht (Bildschirmfoto vom 02.12.2026)', true),
  ('2025-11-19'::date, 'Amazon', 'CO-Melder', 15.76, 'umbau', 'beleg', null::date, 'Amazon-Bestellübersicht (Bildschirmfoto vom 02.12.2026)', true),
  ('2025-11-19'::date, 'Amazon', 'Frostwächter', 30.24, 'umbau', 'beleg', null::date, 'Amazon-Bestellübersicht (Bildschirmfoto vom 02.12.2026)', true),
  ('2025-11-18'::date, 'Amazon', 'Bewegungsmelder Decke', 30.24, 'umbau', 'beleg', null::date, 'Amazon-Bestellübersicht (Bildschirmfoto vom 02.12.2026)', true),
  ('2025-11-25'::date, 'Amazon', 'Unterputz-Bewegungsmelder', 31.98, 'umbau', 'beleg', null::date, 'Amazon-Bestellübersicht (Bildschirmfoto vom 02.12.2026)', true),
  ('2025-11-25'::date, 'Amazon', 'Bewegungsmelder mit Steckdose', 27.00, 'umbau', 'beleg', null::date, 'Amazon-Bestellübersicht (Bildschirmfoto vom 02.12.2026)', true),
  ('2025-11-24'::date, 'Amazon', 'LED-Aluprofile und LED-Streifen', 72.05, 'umbau', 'beleg', null::date, 'Amazon-Bestellübersicht (Bildschirmfoto vom 02.12.2026)', true),
  ('2025-11-04'::date, 'Amazon', 'Lampenfassungen und LED-Birnen', 24.19, 'umbau', 'beleg', null::date, 'Amazon-Bestellübersicht (Bildschirmfoto vom 02.12.2026)', true),
  ('2025-11-01'::date, 'Amazon', 'Schimmelentferner', 18.95, 'umbau', 'beleg', null::date, 'Amazon-Bestellübersicht (Bildschirmfoto vom 02.12.2026)', true),
  ('2025-10-28'::date, 'Amazon', 'Elektrische Fußbodenheizung (Heizmatte)', 160.24, 'umbau', 'beleg', null::date, 'Amazon-Bestellübersicht (Bildschirmfoto vom 02.12.2026)', true),
  ('2025-11-04'::date, 'Amazon', 'Steckdosen- und Schalter-Set, 95-teilig', 189.44, 'umbau', 'beleg', null::date, 'Amazon-Bestellübersicht (Bildschirmfoto vom 02.12.2026)', true),
  ('2025-11-04'::date, 'Amazon', 'Bewegungsmelder, Steckdosen, Feuchtraumleuchte', 77.67, 'umbau', 'beleg', null::date, 'Amazon-Bestellübersicht (Bildschirmfoto vom 02.12.2026)', true),
  ('2025-11-05'::date, 'Amazon', 'Hänge-Waschbecken', 59.84, 'umbau', 'beleg', null::date, 'Amazon-Bestellübersicht (Bildschirmfoto vom 02.12.2026)', true),
  ('2025-11-04'::date, 'Amazon', 'Steckdosen mit USB', 39.08, 'umbau', 'beleg', null::date, 'Amazon-Bestellübersicht (Bildschirmfoto vom 02.12.2026)', true),
  ('2025-09-22'::date, 'Amazon', 'Smarte LED-Einbaustrahler', 36.70, 'umbau', 'beleg', null::date, 'Amazon-Bestellübersicht (Bildschirmfoto vom 02.12.2026)', true),
  ('2025-12-15'::date, 'Amazon', 'Glasbodenplatte für Kaminofen', 35.00, 'umbau', 'beleg', '2025-12-17'::date, 'Amazon-Bestellübersicht (Bildschirmfoto vom 02.12.2026)', true),
  ('2025-12-15'::date, 'Amazon', 'Ablaufgarnitur Waschbecken', 22.14, 'umbau', 'beleg', '2025-12-17'::date, 'Amazon-Bestellübersicht (Bildschirmfoto vom 02.12.2026)', true),
  ('2025-12-15'::date, 'Amazon', 'Badezimmerspiegel mit Beleuchtung', 141.17, 'umbau', 'beleg', '2025-12-18'::date, 'Amazon-Bestellübersicht (Bildschirmfoto vom 02.12.2026)', true),
  ('2025-10-27'::date, 'Amazon', 'LED-Einbaustrahler', 40.33, 'umbau', 'beleg', null::date, 'Amazon-Bestellübersicht (Bildschirmfoto vom 02.12.2026)', true),
  ('2025-12-01'::date, 'Amazon', 'Waschtisch mit Unterschrank 90 cm', 377.02, 'umbau', 'beleg', '2025-12-11'::date, 'Amazon-Bestellübersicht (Bildschirmfoto vom 02.12.2026). Zurückgeschickt: 377,02 € sind am 11.12.2025 aufs Konto zurückgekommen, zählt deshalb nicht', false)
) as v(datum, firma, wofuer, betrag, bereich, quelle, konto_am, notiz, zaehlt)
where not exists (select 1 from crm.haus_posten where notiz like 'Amazon-Bestellübersicht%');
update crm.haus_posten set firma = 'Amazon' where firma like 'Amazon (%)' or firma = 'Klarstein (Chal-Tec)';
update crm.haus_posten set zaehlt = false, notiz = 'Zurückgeschickt laut Amazon-Bestellübersicht („Rücksendung abgeschlossen“), zählt deshalb nicht' where firma = 'Amazon' and betrag = 36.85 and seite = 60;
