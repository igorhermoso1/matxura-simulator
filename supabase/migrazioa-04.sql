-- Migrazioa 04: run once in Supabase → SQL Editor, after migrazioa-03.sql.
-- 1. The teachers' real-incident panel (Google Form) is discarded: its tables and function go (they were empty).
-- 2. Each group manages its assigned matxurak like a help desk: priority, member in charge; the teacher rates quality (1–4 faces).
-- 3. Prestige (reputation) = Σ over graded assignments of round(nota·10) + quality points (1→0, 2→5, 3→10, 4→20).
-- 4. Each group has a company: name + logo (in the private bucket, <group uid>/enpresa/…).
-- Durations (1–5 days) reuse matxurak.epea_orduak (days × 24): no new column.

-- ---------- 1. Real incidents: removed ----------
drop function if exists intzidentzia_jaso(text, text, text, text, text, text, timestamptz);
drop table if exists intzidentziak;
drop table if exists sekretuak;
drop function if exists intzidentzia_itxiera();

-- ---------- 2. Help-desk fields on each assignment ----------
alter table esleipenak
  add column lehentasuna text not null default 'normala' check (lehentasuna in ('larria','altua','normala','baxua')),
  add column arduraduna  bigint references kideak on delete set null,
  add column kalitatea   int check (kalitatea between 1 and 4);

-- Same guard as before, plus: a group may re-plan (priority, member) without changing state, never touches the
-- quality rating, may only pick its own members, and re-saving a delivery without changes keeps the delivery date.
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
  new.entrega_data := case when new.egoera = 'entregatua' and (old.egoera <> 'entregatua'
      or new.ibilbidea is distinct from old.ibilbidea or new.estekak is distinct from old.estekak) then now() else old.entrega_data end;
  return new;
end $$;
revoke execute on function esleipena_babestu() from public, anon, authenticated;

-- ---------- 3. Group company ----------
create table enpresak (
  taldea uuid primary key default auth.uid() references profilak on delete cascade,
  izena  text not null check (length(izena) between 1 and 60),
  logoa  text check (logoa is null or (split_part(logoa, '/', 1) = taldea::text and split_part(logoa, '/', 2) = 'enpresa'))
);
alter table enpresak enable row level security;
create policy enpresak_ikusi on enpresak for select to authenticated using (taldea = auth.uid() or irakaslea_da());
create policy enpresak_taldea on enpresak for all to authenticated using (taldea = auth.uid()) with check (taldea = auth.uid());
grant select, insert, update, delete on enpresak to authenticated;
revoke all on enpresak from anon;

-- ---------- 4. Ranking with prestige (needs enpresak) ----------
drop function sailkapena();
create function sailkapena() returns table (taldea text, enpresa text, konponduta bigint, batez_bestekoa numeric, prestigioa bigint)
language sql stable security definer set search_path = public as $$
  select p.izena, en.izena, count(e.nota), round(avg(e.nota), 2),
         coalesce(sum(round(e.nota * 10) + case e.kalitatea when 2 then 5 when 3 then 10 when 4 then 20 else 0 end), 0)::bigint
    from profilak p left join esleipenak e on e.taldea = p.id and e.egoera = 'ebaluatua'
         left join enpresak en on en.taldea = p.id
   where p.rola = 'taldea'
     and (irakaslea_da() or coalesce((select balioa = 'true'::jsonb from ezarpenak where gakoa = 'sailkapena'), false))
   group by p.izena, en.izena
   order by 5 desc, count(e.nota) desc, p.izena
$$;

revoke execute on function sailkapena() from public, anon;
grant execute on function sailkapena() to authenticated;
