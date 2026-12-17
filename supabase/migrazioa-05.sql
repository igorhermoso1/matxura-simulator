-- Migrazioa 05: each group member picks a lobby avatar. Run after migrazioa-04.sql.
-- The catalogue (10 code names) lives in app.js; here only the rule: one avatar per member, never twice inside the same group.
-- Other groups may pick the same avatar. RLS on kideak already limits writes to the group's own rows.
alter table kideak add column avatarra text check (avatarra ~ '^[a-z]{2,20}$');
create unique index kideak_avatarra_bakarra on kideak (taldea, avatarra);
