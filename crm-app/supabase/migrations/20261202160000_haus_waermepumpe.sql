-- Haus und Umbau: Brauchwasser-Wärmepumpe (Rechnung am 02.12.2026 nachgereicht), per PayPal vom Privatkonto bezahlt.
insert into crm.haus_posten (datum, firma, wofuer, betrag, bereich, kategorie, quelle, konto_am, notiz)
select '2026-06-26'::date, 'Elektroshop Wagner', 'Warmwasser-Wärmepumpe LG Therma V, 200 Liter, mit Lieferung', 1707.63, 'umbau', 'Heizung und Sanitär', 'beleg', '2026-06-25'::date, 'Rechnung K10006-R4704568 über 1.707,62 €, per PayPal bezahlt. Rechnung am 02.12.2026 nachgereicht, nicht im Ordner'
where not exists (select 1 from crm.haus_posten where firma = 'Elektroshop Wagner');
