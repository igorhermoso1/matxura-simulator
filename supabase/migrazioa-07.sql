-- Migrazioa 07: run once in Supabase → SQL Editor, after migrazioa-06.sql.
-- 1. A 4-digit PIN per group member. Everyone in a group logs in as the same account (t1…), so the PIN says WHICH member acts:
--    - a member with a PIN can only be changed or removed with that PIN (name, job, photo, avatar);
--    - a delivery is signed by a member with a PIN (esleipenak.entregatzailea);
--    - the workshop lets each PC move only the avatar of the member who unlocked it.
--    PINs are stored as bcrypt hashes in a table nobody can read; 5 wrong tries lock that member for 5 minutes.
-- 2. Lobby phrases per teacher: each teacher claims one avatar (igor / jonathan) and edits only their own phrases.

create extension if not exists pgcrypto with schema extensions;

-- ---------- 1. Member PINs ----------
create table kide_pinak (
  kidea    bigint primary key references kideak on delete cascade,
  hash     text not null,
  huts     int not null default 0,
  blokeoa  timestamptz
);
alter table kide_pinak enable row level security; -- no policies: only the functions below touch it
revoke all on kide_pinak from anon, authenticated;

alter table esleipenak add column entregatzailea bigint references kideak on delete set null;

create or replace function pin_du(p_kidea bigint) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from kide_pinak where kidea = p_kidea)
$$;

-- Checks a member's PIN for the caller's own group. Returns an error text, or null when the PIN is right.
-- It never raises on a wrong PIN, so the failure counter is kept even when the caller reports the error.
create or replace function pin_egiaztatu(p_kidea bigint, p_pin text) returns text
language plpgsql security definer set search_path = public, extensions as $$
declare p kide_pinak;
begin
  if not exists (select 1 from kideak where id = p_kidea and taldea = auth.uid()) then return 'Kide hori ez da zuen taldekoa'; end if;
  select * into p from kide_pinak where kidea = p_kidea;
  if p.kidea is null then return 'Kide honek ez du PINik: jarri lehenengo «Taldekideak» atalean'; end if;
  if p.blokeoa > now() then return 'PIN oker gehiegi: itxaron ' || ceil(extract(epoch from p.blokeoa - now()) / 60) || ' minutu'; end if;
  if p.hash = crypt(coalesce(p_pin, ''), p.hash) then
    update kide_pinak set huts = 0, blokeoa = null where kidea = p_kidea;
    return null;
  end if;
  update kide_pinak set huts = case when huts >= 4 then 0 else huts + 1 end,
                        blokeoa = case when huts >= 4 then now() + interval '5 minutes' end where kidea = p_kidea;
  return 'PIN okerra';
end $$;

-- Sets or changes a member's PIN. Changing needs the old one; a teacher may reset any PIN (p_zaharra ignored).
create or replace function pin_jarri(p_kidea bigint, p_pin text, p_zaharra text default null) returns text
language plpgsql security definer set search_path = public, extensions as $$
declare errorea text;
begin
  if coalesce(p_pin, '') !~ '^\d{4}$' then return 'PINak 4 zenbaki izan behar ditu'; end if;
  if not irakaslea_da() then
    if not exists (select 1 from kideak where id = p_kidea and taldea = auth.uid()) then return 'Kide hori ez da zuen taldekoa'; end if;
    if pin_du(p_kidea) then
      errorea := pin_egiaztatu(p_kidea, p_zaharra);
      if errorea is not null then return errorea; end if;
    end if;
  end if;
  insert into kide_pinak (kidea, hash) values (p_kidea, crypt(p_pin, gen_salt('bf')))
    on conflict (kidea) do update set hash = excluded.hash, huts = 0, blokeoa = null;
  return null;
end $$;

-- Changes (or removes) a member that has a PIN. Only these columns; the photo path rule of migrazioa-02 still applies.
create or replace function kidea_aldatu(p_kidea bigint, p_pin text, p_aldaketak jsonb default '{}', p_kendu boolean default false) returns text
language plpgsql security definer set search_path = public as $$
declare errorea text := pin_egiaztatu(p_kidea, p_pin);
begin
  if errorea is not null then return errorea; end if;
  if p_kendu then delete from kideak where id = p_kidea; return null; end if;
  update kideak set
    izena        = coalesce(p_aldaketak->>'izena', izena),
    kargua       = coalesce(p_aldaketak->>'kargua', kargua),
    deskribapena = coalesce(p_aldaketak->>'deskribapena', deskribapena),
    argazkia     = case when p_aldaketak ? 'argazkia' then p_aldaketak->>'argazkia' else argazkia end,
    avatarra     = case when p_aldaketak ? 'avatarra' then p_aldaketak->>'avatarra' else avatarra end
  where id = p_kidea;
  return null;
end $$;

-- Which of the caller's members already have a PIN (the hashes stay hidden).
create or replace function pinak_ditu() returns setof bigint
language sql stable security definer set search_path = public as $$
  select p.kidea from kide_pinak p join kideak k on k.id = p.kidea where k.taldea = auth.uid() or irakaslea_da()
$$;

-- A group edits a member freely only while it has no PIN; after that, through kidea_aldatu.
drop policy kideak_taldea on kideak;
create policy kideak_gehitu on kideak for insert to authenticated with check (taldea = auth.uid());
create policy kideak_aldatu on kideak for update to authenticated using (taldea = auth.uid() and not pin_du(id)) with check (taldea = auth.uid());
create policy kideak_kendu  on kideak for delete to authenticated using (taldea = auth.uid() and not pin_du(id));

-- Delivery signed with a member's PIN. Saving work (lanean) stays free.
create or replace function entregatu(p_esleipena bigint, p_kidea bigint, p_pin text, p_ibilbidea text, p_estekak text) returns text
language plpgsql security definer set search_path = public as $$
declare errorea text;
begin
  if not exists (select 1 from esleipenak where id = p_esleipena and taldea = auth.uid()) then return 'Esleipen hori ez da zuena'; end if;
  errorea := pin_egiaztatu(p_kidea, p_pin);
  if errorea is not null then return errorea; end if;
  perform set_config('matxura.sinatua', p_kidea::text, true); -- read by esleipena_babestu in this same transaction
  update esleipenak set ibilbidea = p_ibilbidea, estekak = p_estekak, egoera = 'entregatua' where id = p_esleipena;
  return null;
end $$;

-- Same guard as migrazioa-06, plus: a first delivery needs a member's signature (entregatu()), which also records who.
create or replace function esleipena_babestu() returns trigger
language plpgsql security definer set search_path = public as $$
declare sinatua text := nullif(current_setting('matxura.sinatua', true), '');
begin
  if irakaslea_da() then return new; end if;
  if old.egoera = 'ebaluatua' then raise exception 'Matxura hau ebaluatuta dago'; end if;
  if new.egoera is distinct from old.egoera and new.egoera not in ('lanean','entregatua') then raise exception 'Egoera ez da baimendua'; end if;
  if new.egoera = 'entregatua' and old.egoera <> 'entregatua' and sinatua is null then
    raise exception 'Entregatzeko, kide batek bere PINarekin sinatu behar du';
  end if;
  if new.arduraduna is not null and not exists (select 1 from kideak k where k.id = new.arduraduna and k.taldea = old.taldea) then
    raise exception 'Kide hori ez da zuen taldekoa';
  end if;
  new.id := old.id; new.matxura_id := old.matxura_id; new.taldea := old.taldea;
  new.esleipen_data := old.esleipen_data; new.nota := old.nota; new.iruzkina := old.iruzkina; new.kalitatea := old.kalitatea;
  new.nestro_orduak := old.nestro_orduak; new.nestro_testua := old.nestro_testua; new.nestro_data := old.nestro_data;
  new.entregatzailea := coalesce(sinatua::bigint, old.entregatzailea);
  new.entrega_data := case when new.egoera = 'entregatua' and (old.egoera <> 'entregatua'
      or new.ibilbidea is distinct from old.ibilbidea or new.estekak is distinct from old.estekak) then now() else old.entrega_data end;
  return new;
end $$;
revoke execute on function esleipena_babestu() from public, anon, authenticated;

revoke execute on function pin_du(bigint), pin_egiaztatu(bigint, text), pin_jarri(bigint, text, text),
  kidea_aldatu(bigint, text, jsonb, boolean), pinak_ditu(), entregatu(bigint, bigint, text, text, text) from public, anon;
grant execute on function pin_du(bigint), pin_egiaztatu(bigint, text), pin_jarri(bigint, text, text),
  kidea_aldatu(bigint, text, jsonb, boolean), pinak_ditu(), entregatu(bigint, bigint, text, text, text) to authenticated;

-- ---------- 2. Lobby phrases per teacher ----------
-- Each teacher claims one avatar once; the unique avatar stops the other teacher from taking it. Everyone reads (the lobby needs them).
create table irakasle_esaldiak (
  irakaslea uuid primary key default auth.uid() references profilak on delete cascade,
  avatarra  text not null unique check (avatarra in ('igor', 'jonathan')),
  esaldiak  text[] not null default '{}' check (cardinality(esaldiak) <= 40)
);
alter table irakasle_esaldiak enable row level security;
create policy esaldiak_ikusi on irakasle_esaldiak for select to authenticated using (true);
create policy esaldiak_nireak on irakasle_esaldiak for all to authenticated
  using (irakaslea = auth.uid() and irakaslea_da()) with check (irakaslea = auth.uid() and irakaslea_da());
grant select, insert, update on irakasle_esaldiak to authenticated;
revoke all on irakasle_esaldiak from anon;
delete from ezarpenak where gakoa = 'irakasle_esaldiak'; -- the shared placeholder list is replaced by each teacher's own
