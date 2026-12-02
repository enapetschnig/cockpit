-- KI-News auf der Heute-Seite (02.12.2026, Christoph: „wichtigste KI-News … nur von den offiziellen von Claude, ganz wenig
-- anzeigen, ich will nicht mehr auf X“). X selbst ist nicht frei abrufbar (API kostet, Nitter gesperrt) – dieselben
-- Ankündigungen stehen auf anthropic.com/news. Das Cockpit (/api/ki-news, pg_cron alle 3 Std.) holt neue Einträge und
-- kürzt sie auf einen deutschen Satz.
create table if not exists crm.ki_news (
  url text primary key,
  quelle text not null default 'anthropic',
  titel text not null,
  satz text,                      -- ein deutscher Satz (KI), sonst wird titel gezeigt
  datum date not null,
  erstellt_am timestamptz not null default now()
);
create index if not exists ki_news_datum on crm.ki_news (datum desc);
alter table crm.ki_news enable row level security;
create policy ki_news_inhaber on crm.ki_news for select to authenticated using (crm.ist_inhaber());
grant select on crm.ki_news to authenticated;
