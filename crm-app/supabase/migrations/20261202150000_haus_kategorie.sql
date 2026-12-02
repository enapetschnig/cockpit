-- Haus und Umbau: jeder Posten bekommt einen Zweck (wofür das Geld ausgegeben wurde), damit die Seite danach gliedern kann.
alter table crm.haus_posten add column if not exists kategorie text;
update crm.haus_posten set kategorie = case
  when bereich = 'zurueck' then 'Zurückbekommen'
  when bereich = 'kauf' then 'Hauskauf'
  when bereich = 'grund' then 'Grundstück und Vermessung'
  when bereich = 'betrieb' then 'Heizöl'
  when firma = 'Zwischensumme' then 'Sonstiges'
  when wofuer ~* 'photovoltaik' then 'Photovoltaik'
  when firma = 'Küche' or wofuer ~* 'backofen|kochfeld|geschirrsp|küchenrückwand' then 'Küche'
  when firma in ('Fenster', 'Sagmeister') or wofuer ~* 'fenster' then 'Fenster und Türen'
  when firma = 'Fliesen Kaiser' or wofuer ~* 'kaiser tom|wasch|armatur|badezimmer|ablaufgarnitur|handtuch' then 'Bad und Fliesen'
  when wofuer ~* 'estrich|boden|laminat|vinyl' and wofuer !~* 'fußbodenheizung|glasbodenplatte' then 'Böden'
  when firma = 'Dörflinger' or wofuer ~* 'ofen|fußbodenheizung|frostwächter' then 'Heizung und Sanitär'
  when wofuer ~* 'elektro|schalter|steckdose|schuko|bewegungsmelder|strahler|led|leuchte|lampe|co-melder' then 'Elektro und Licht'
  when firma = 'Brem Bau' then 'Abbruch und Deponie'
  when firma in ('Schmidt''s', 'Steinbruch Katsch', 'Tennova Sportgrün') then 'Zaun und Außen'
  when bereich = 'einrichtung' then 'Möbel'
  when firma = 'bar' then 'Helfer (bar)'
  else 'Baustoffe und Innenausbau' end
where kategorie is null;
