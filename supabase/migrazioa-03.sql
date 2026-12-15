-- Migrazioa 03: real IT incidents of the ikastola (Google Form «Intzidentzia INFORMATIKOA»). Run after migrazioa-02.sql.
-- Only teachers see or edit them. The Form's Apps Script sends each answer through intzidentzia_jaso(), guarded by a secret token.
-- The Google Sheet keeps every answer too, so nothing is lost if this side fails (CSV import in the panel).

create table intzidentziak (
  id              bigint generated always as identity primary key,
  form_id         text unique,                                 -- '<unix seconds>|<email>': same key from Apps Script and CSV import, so no duplicates
  jasota          timestamptz not null default now(),
  posta           text not null default '' check (length(posta) <= 200),
  kokapena        text not null default '' check (length(kokapena) <= 120),
  deskribapena    text not null check (length(deskribapena) between 1 and 5000),
  eranskina       text check (length(eranskina) <= 1000),        -- Drive links of the uploaded photo/document
  egoera          text not null default 'berria' check (egoera in ('berria', 'irekita', 'zain', 'konponduta', 'itxita')),
  lehentasuna     text not null default 'normala' check (lehentasuna in ('baxua', 'normala', 'altua', 'larria')),
  arduraduna      uuid references profilak on delete set null,
  ohar_teknikoak  text not null default '' check (length(ohar_teknikoak) <= 5000),
  txostena        text not null default '' check (length(txostena) <= 5000),
  itxiera_data    timestamptz
);

-- Closing date set by the database: when it becomes konponduta/itxita, cleared if reopened.
create function intzidentzia_itxiera() returns trigger language plpgsql set search_path = public as $$
begin
  new.itxiera_data := case when new.egoera in ('konponduta', 'itxita') then coalesce(old.itxiera_data, now()) end;
  return new;
end $$;
create trigger intzidentzia_itxiera before update on intzidentziak for each row execute function intzidentzia_itxiera();

alter table intzidentziak enable row level security;
create policy intzidentziak_irakaslea on intzidentziak for all to authenticated using (irakaslea_da()) with check (irakaslea_da());
grant select, insert, update, delete on intzidentziak to authenticated;
revoke all on intzidentziak from anon;

-- Secrets: RLS on and no policy, so only security definer functions (and the SQL Editor) read them.
create table sekretuak (gakoa text primary key, balioa text not null);
alter table sekretuak enable row level security;
revoke all on sekretuak from anon, authenticated;
insert into sekretuak values ('intzidentziak', replace(gen_random_uuid()::text || gen_random_uuid()::text, '-', ''));

-- Entry point for the Form's Apps Script (called with the public key, as anon). Insert only: it can never read or change anything.
create function intzidentzia_jaso(gakoa text, posta text, kokapena text, deskribapena text, eranskina text, form_id text, jasota timestamptz)
returns void language plpgsql security definer set search_path = public as $$
begin
  if gakoa is null or gakoa <> (select balioa from sekretuak where sekretuak.gakoa = 'intzidentziak') then
    raise exception 'tokena okerra' using errcode = '42501';
  end if;
  insert into intzidentziak (form_id, jasota, posta, kokapena, deskribapena, eranskina)
  values (form_id, coalesce(jasota, now()), coalesce(posta, ''), coalesce(kokapena, ''), coalesce(nullif(deskribapena, ''), '(hutsik)'), nullif(eranskina, ''))
  on conflict on constraint intzidentziak_form_id_key do nothing;
end $$;
revoke all on function intzidentzia_jaso from public;
grant execute on function intzidentzia_jaso to anon, authenticated;

-- Copy this value into the Apps Script (TOKENA). To rotate it: update sekretuak set balioa = … where gakoa = 'intzidentziak';
select balioa as apps_script_tokena from sekretuak where gakoa = 'intzidentziak';
