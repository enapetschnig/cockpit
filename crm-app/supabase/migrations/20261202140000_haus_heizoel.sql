-- Haus und Umbau: Landforst 4.478,05 vom 02.12.2026 ist Heizöl und zählt nicht (Christoph 02.12.2026).
update crm.haus_posten set zaehlt = false, wofuer = 'Heizöl, Rechnung 012038', notiz = 'Heizöl laut Christoph (02.12.2026), zählt nicht zu den Hauskosten. Nur am Konto gefunden' where firma = 'Landforst Lagerhaus' and betrag = 4478.05;
