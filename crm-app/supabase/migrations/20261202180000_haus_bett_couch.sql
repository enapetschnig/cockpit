-- Haus und Umbau: Bett (1.479 €) und Couch (ca. 1.800 €) hat Sarah bezahlt (Christoph 02.12.2026). Kosten und Sarahs Anteil in voller Höhe.
update crm.haus_posten set firma = 'Couch', wofuer = 'Couch (ca.)', betrag = 1800, quelle = 'angabe', notiz = 'Deine Angabe vom 02.12.2026: ca. 1.800 €, von Sarah bezahlt. Davon liefen 814,09 € am 15.01.2026 über dein Konto (Möbelix), der Rest nicht' where firma = 'Möbelix' and betrag = 814.09;
insert into crm.haus_posten (firma, wofuer, betrag, bereich, kategorie, quelle, konto_am, notiz)
select 'Bett', 'Bett', 1479, 'einrichtung', 'Möbel', 'angabe', '2026-01-12'::date, 'Deine Angabe vom 02.12.2026: insgesamt 1.479 €, von Sarah bezahlt. Davon liefen 640,72 € am 12.01.2026 über dein Konto (PayPal), der Rest nicht'
where not exists (select 1 from crm.haus_posten where firma = 'Bett');
update crm.haus_posten set betrag = 1479, quelle = 'angabe', notiz = 'Sarah hat das Bett laut deiner Angabe ganz bezahlt. Davon 641 € am 08.01.2026 auf dein Konto überwiesen, den Rest direkt' where bereich = 'zurueck' and wofuer = 'Bett';
update crm.haus_posten set betrag = 1800, wofuer = 'Couch (ca.)', quelle = 'angabe', notiz = 'Sarah hat die Couch laut deiner Angabe bezahlt (ca. 1.800 €). Davon 759 € am 15.01.2026 auf dein Konto überwiesen, den Rest direkt' where bereich = 'zurueck' and wofuer = 'Couch';
