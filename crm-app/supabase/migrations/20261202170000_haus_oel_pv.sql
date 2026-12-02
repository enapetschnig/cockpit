-- Haus und Umbau: Heizöl zählt nicht zu den Hauskosten, PV-Förderung von 3.000 € wird noch erwartet (Christoph 02.12.2026).
update crm.haus_posten set zaehlt = false, notiz = coalesce(notiz || '. ', '') || 'Heizöl zählt laut Christoph (02.12.2026) nicht zu den Hauskosten' where kategorie = 'Heizöl' and zaehlt;
insert into crm.haus_posten (firma, wofuer, betrag, bereich, kategorie, quelle, notiz)
select 'Förderung Photovoltaik', 'Förderung für die PV-Anlage (erwartet)', 3000, 'zurueck', 'Zurückbekommen', 'angabe', 'Deine Angabe vom 02.12.2026: kommt noch, ist noch nicht am Konto'
where not exists (select 1 from crm.haus_posten where firma = 'Förderung Photovoltaik');
