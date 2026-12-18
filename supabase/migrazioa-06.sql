-- Migrazioa 06: run once in Supabase → SQL Editor, after migrazioa-05.sql.
-- 1. Nestro, the real setback: a teacher releases him on a group; he picks one of its open assignments at random and
--    takes 12 h off its deadline (if it has one) or adds an extra requirement (if it has none). Groups can't undo it.
-- 2. Realtime: esleipenak joins the realtime publication, so the teacher sees new deliveries and the lobby reacts at once.
--    Realtime keeps RLS: a group only receives its own rows.

-- ---------- 1. Nestro ----------
alter table esleipenak
  add column nestro_orduak int not null default 0 check (nestro_orduak >= 0),
  add column nestro_testua text,
  add column nestro_data   timestamptz;

-- Same guard as migrazioa-04, plus: the Nestro columns are teacher-only.
create or replace function esleipena_babestu() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if irakaslea_da() then return new; end if;
  if old.egoera = 'ebaluatua' then raise exception 'Matxura hau ebaluatuta dago'; end if;
  if new.egoera is distinct from old.egoera and new.egoera not in ('lanean','entregatua') then raise exception 'Egoera ez da baimendua'; end if;
  if new.arduraduna is not null and not exists (select 1 from kideak k where k.id = new.arduraduna and k.taldea = old.taldea) then
    raise exception 'Kide hori ez da zuen taldekoa';
  end if;
  new.id := old.id; new.matxura_id := old.matxura_id; new.taldea := old.taldea;
  new.esleipen_data := old.esleipen_data; new.nota := old.nota; new.iruzkina := old.iruzkina; new.kalitatea := old.kalitatea;
  new.nestro_orduak := old.nestro_orduak; new.nestro_testua := old.nestro_testua; new.nestro_data := old.nestro_data;
  new.entrega_data := case when new.egoera = 'entregatua' and (old.egoera <> 'entregatua'
      or new.ibilbidea is distinct from old.ibilbidea or new.estekak is distinct from old.estekak) then now() else old.entrega_data end;
  return new;
end $$;
revoke execute on function esleipena_babestu() from public, anon, authenticated;

-- Teacher only. Returns the hit assignment (matxura, what happened) or null when the group has nothing open.
create or replace function nestro_askatu(p_taldea uuid) returns json
language plpgsql security definer set search_path = public as $$
declare e record; testua text;
begin
  if not irakaslea_da() then raise exception 'Irakasleek bakarrik askatu dezakete Nestro'; end if;
  select es.id, es.matxura_id, m.epea_orduak into e
    from esleipenak es join matxurak m on m.id = es.matxura_id
   where es.taldea = p_taldea and es.egoera in ('esleitua', 'lanean')
   order by random() limit 1;
  if e.id is null then return null; end if;
  if e.epea_orduak is not null then
    testua := 'Nestrok 12 ordu lapurtu dizkizue epetik!';
    update esleipenak set nestro_orduak = nestro_orduak + 12, nestro_testua = testua, nestro_data = now() where id = e.id;
  else
    testua := 'Nestroren baldintza: ' || (array[
      'gehitu pantaila-argazki bat urrats bakoitzeko.',
      'azaldu konponbidea bezeroarentzat, hizkuntza errazean.',
      'idatzi nola saihestu daitekeen matxura berriro.',
      'gehitu babeskopia egiteko pausoak.',
      'egiaztatu konponbidea bigarren ordenagailu batean.'])[1 + floor(random() * 5)::int];
    update esleipenak set nestro_testua = testua, nestro_data = now() where id = e.id;
  end if;
  return json_build_object('matxura_id', e.matxura_id, 'testua', testua);
end $$;
revoke execute on function nestro_askatu(uuid) from public, anon;
grant execute on function nestro_askatu(uuid) to authenticated;

-- ---------- 2. Realtime ----------
do $$ begin
  if exists (select 1 from pg_publication where pubname = 'supabase_realtime')
     and not exists (select 1 from pg_publication_tables where pubname = 'supabase_realtime' and tablename = 'esleipenak') then
    alter publication supabase_realtime add table esleipenak;
  end if;
end $$;
