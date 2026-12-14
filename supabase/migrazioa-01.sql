-- Migration 01 (hobekuntzak): run once in Supabase → SQL Editor, after schema.sql and baimenak.sql.
-- Adds: timeline dates, deadline + bonus, escape-room chains, teacher PC clients, tool work in the cloud,
-- group members and an opt-in ranking. Nothing existing is dropped except the matxurak read policy (recreated).

-- ---------- Timeline: when each assignment started and was graded ----------
alter table esleipenak add column lanean_data timestamptz, add column ebaluazio_data timestamptz;
-- Runs after esleipena_babestu (alphabetical), so nobody can forge the dates: they are always derived from the status change.
create function esleipena_datak() returns trigger
language plpgsql set search_path = public as $$
begin
  new.lanean_data := coalesce(old.lanean_data, case when new.egoera <> 'esleitua' then now() end);
  new.ebaluazio_data := case when new.egoera = 'ebaluatua' and old.egoera <> 'ebaluatua' then now()
                             when new.egoera = 'ebaluatua' then old.ebaluazio_data end;
  return new;
end $$;
create trigger esleipena_datak before update on esleipenak for each row execute function esleipena_datak();

-- ---------- Matxura options: deadline (hours from assignment), on-time bonus, escape-room predecessor, PC client ----------
alter table matxurak
  add column epea_orduak int check (epea_orduak > 0),
  add column bonusa numeric(4,2) not null default 1 check (bonusa between 0 and 5),
  add column aurrekoa text references matxurak on delete set null check (aurrekoa <> id),
  add column pc_bezeroa text;

-- Escape room: a group only sees a chained matxura once it passed the previous one (graded ≥ 5).
-- Its assignment row stays visible, so the app can show it as locked.
drop policy matxurak_ikusi on matxurak;
create policy matxurak_ikusi on matxurak for select to authenticated
  using (irakaslea_da() or sortzailea = auth.uid()
         or (exists (select 1 from esleipenak e where e.matxura_id = matxurak.id and e.taldea = auth.uid())
             and (matxurak.aurrekoa is null or exists (select 1 from esleipenak a where a.matxura_id = matxurak.aurrekoa
                  and a.taldea = auth.uid() and a.egoera = 'ebaluatua' and a.nota >= 5))));

-- ---------- PC clients created by the teacher (everyone can read them in the PC builder) ----------
create table pc_bezeroak (
  id           text primary key default 'irak-' || substr(md5(random()::text), 1, 8),
  izena        text not null check (length(izena) between 1 and 60),
  avatarra     text not null default '🧑' check (length(avatarra) <= 8),
  testuingurua text not null default '' check (length(testuingurua) <= 80),
  aurrekontua  int  not null check (aurrekontua between 100 and 20000),
  gehienez     int  check (gehienez >= aurrekontua),
  beharrak     text not null check (length(beharrak) between 1 and 1000),
  min_ram      int  check (min_ram between 4 and 512),
  min_biltegia int  check (min_biltegia between 64 and 100000),
  gpu_behar    boolean not null default false,
  pista        text not null default '' check (length(pista) <= 500)
);

-- ---------- Tool work (network diagram, PC build) saved per account, so a group continues on any PC ----------
create table lanak (
  jabea      uuid not null default auth.uid() references profilak on delete cascade,
  gakoa      text not null check (length(gakoa) <= 80),
  datuak     jsonb not null check (octet_length(datuak::text) < 500000),
  eguneratua timestamptz not null default now(),
  primary key (jabea, gakoa)
);

-- ---------- Group members (name + description), managed by the group itself ----------
create table kideak (
  id           bigint generated always as identity primary key,
  taldea       uuid not null default auth.uid() references profilak on delete cascade,
  izena        text not null check (length(izena) between 1 and 60),
  deskribapena text not null default '' check (length(deskribapena) <= 500)
);

-- ---------- Settings (teacher writes, everyone reads) and the opt-in friendly ranking ----------
create table ezarpenak (gakoa text primary key, balioa jsonb not null);

-- Only aggregates leave this function: groups never read each other's rows. Empty unless enabled (teachers always see it).
create function sailkapena() returns table (taldea text, konponduta bigint, batez_bestekoa numeric)
language sql stable security definer set search_path = public as $$
  select p.izena, count(e.nota), round(avg(e.nota), 2)
    from profilak p left join esleipenak e on e.taldea = p.id and e.egoera = 'ebaluatua'
   where p.rola = 'taldea'
     and (irakaslea_da() or coalesce((select balioa = 'true'::jsonb from ezarpenak where gakoa = 'sailkapena'), false))
   group by p.izena
   order by count(e.nota) desc, avg(e.nota) desc nulls last, p.izena
$$;
revoke execute on function sailkapena(), esleipena_datak() from public, anon;
grant execute on function sailkapena() to authenticated;

alter table pc_bezeroak enable row level security;
alter table lanak       enable row level security;
alter table kideak      enable row level security;
alter table ezarpenak   enable row level security;

create policy pc_bezeroak_ikusi on pc_bezeroak for select to authenticated using (true);
create policy pc_bezeroak_irakaslea on pc_bezeroak for all to authenticated using (irakaslea_da()) with check (irakaslea_da());
create policy lanak_nireak on lanak for all to authenticated using (jabea = auth.uid()) with check (jabea = auth.uid());
create policy lanak_irakaslea on lanak for select to authenticated using (irakaslea_da());
create policy kideak_ikusi on kideak for select to authenticated using (taldea = auth.uid() or irakaslea_da());
create policy kideak_taldea on kideak for all to authenticated using (taldea = auth.uid()) with check (taldea = auth.uid());
create policy ezarpenak_ikusi on ezarpenak for select to authenticated using (true);
create policy ezarpenak_irakaslea on ezarpenak for all to authenticated using (irakaslea_da()) with check (irakaslea_da());

grant select, insert, update, delete on pc_bezeroak, lanak, kideak, ezarpenak to authenticated;
revoke all on pc_bezeroak, lanak, kideak, ezarpenak from anon;
