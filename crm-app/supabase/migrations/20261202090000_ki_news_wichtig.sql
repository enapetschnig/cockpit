-- KI-News von mehreren Anbietern: nur Wichtiges anzeigen (KI-Bewertung beim Abholen)
alter table crm.ki_news add column if not exists wichtig boolean not null default true;
