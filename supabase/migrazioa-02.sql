-- Migrazioa 02: group members get a job title (kargua) and a photo. Run after migrazioa-01.sql.
-- deskribapena stays and is shown as «Bestelakoak» (anything else about the member).
-- The photo lives in the private bucket «entregak» under <group uid>/kideak/, so the existing storage policy already covers it.
alter table kideak
  add column kargua   text not null default '' check (length(kargua) <= 60),
  add column argazkia text check (argazkia is null or (split_part(argazkia, '/', 1) = taldea::text and split_part(argazkia, '/', 2) = 'kideak'));
