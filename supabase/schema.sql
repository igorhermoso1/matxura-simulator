-- Matxura Simulator — Supabase schema. Run once in Supabase → SQL Editor.
-- Roles: irakaslea (teacher), taldea (group account t1, t2…), bezeroa (anyone else who can log in).

create table profilak (
  id    uuid primary key references auth.users on delete cascade,
  rola  text not null default 'bezeroa' check (rola in ('irakaslea','taldea','bezeroa')),
  izena text not null
);

-- security definer: lets policies on profilak itself ask "am I a teacher?" without recursion
create function irakaslea_da() returns boolean
language sql stable security definer set search_path = public
as $$ select exists (select 1 from profilak where id = auth.uid() and rola = 'irakaslea') $$;

-- Every new login gets a profile. t<N>@… are group accounts; teachers are promoted by hand (see INSTALAZIOA.md).
create function profila_sortu() returns trigger
language plpgsql security definer set search_path = public as $$
declare taldea boolean := new.email ~ '^t[0-9]+@';
begin
  insert into profilak (id, rola, izena) values (
    new.id,
    case when taldea then 'taldea' else 'bezeroa' end,
    case when taldea then upper(split_part(new.email, '@', 1)) else split_part(new.email, '@', 1) end);
  return new;
end $$;
create trigger profila_sortu after insert on auth.users for each row execute function profila_sortu();

create sequence matxura_seq;
create table matxurak (
  id                    text primary key default 'M-' || lpad(nextval('matxura_seq')::text, 4, '0'),
  jatorria              text not null default 'bezeroa' check (jatorria in ('katalogoa','irakaslea','bezeroa')),
  izenburua             text not null,
  bezeroa               text,
  deskribapena          text not null,
  kategoria             text,
  zailtasuna            int check (zailtasuna between 1 and 3),
  entregagarriak        text[] not null default '{}',
  vm_behar_da           boolean not null default false,
  igorredes_eszenatokia text,
  sortzailea            uuid default auth.uid() references profilak on delete set null,
  sortze_data           timestamptz not null default now(),
  egoera                text not null default 'berria' check (egoera in ('berria','esleitua','konponduta'))
);

-- Reference solution lives apart so no student query can ever select it.
create table ebazpenak (
  matxura_id     text primary key references matxurak on delete cascade,
  ebazpen_eredua text not null
);

-- One row = one matxura assigned to one group, plus that group's resolution and grade.
create table esleipenak (
  id            bigint generated always as identity primary key,
  matxura_id    text not null references matxurak on delete cascade,
  taldea        uuid not null references profilak on delete cascade,
  esleipen_data timestamptz not null default now(),
  egoera        text not null default 'esleitua' check (egoera in ('esleitua','lanean','entregatua','ebaluatua')),
  ibilbidea     text not null default '',
  estekak       text not null default '',
  entrega_data  timestamptz,
  nota          numeric(4,2) check (nota between 0 and 10),
  iruzkina      text,
  unique (matxura_id, taldea)
);

-- Groups may only edit their own itinerary/links and move between lanean/entregatua; grades stay teacher-only.
create function esleipena_babestu() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if irakaslea_da() then return new; end if;
  if old.egoera = 'ebaluatua' then raise exception 'Matxura hau ebaluatuta dago'; end if;
  if new.egoera not in ('lanean','entregatua') then raise exception 'Egoera ez da baimendua'; end if;
  new.id := old.id; new.matxura_id := old.matxura_id; new.taldea := old.taldea;
  new.esleipen_data := old.esleipen_data; new.nota := old.nota; new.iruzkina := old.iruzkina;
  new.entrega_data := case when new.egoera = 'entregatua' then now() else old.entrega_data end;
  return new;
end $$;
create trigger esleipena_babestu before update on esleipenak for each row execute function esleipena_babestu();

-- Keeps the customer-visible status of the matxura in step with its assignments.
create function matxura_egoera() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  update matxurak set egoera = case when new.egoera = 'ebaluatua' then 'konponduta' else 'esleitua' end
   where id = new.matxura_id and egoera <> 'konponduta';
  return null;
end $$;
create trigger matxura_egoera after insert or update on esleipenak for each row execute function matxura_egoera();

revoke execute on function profila_sortu(), esleipena_babestu(), matxura_egoera() from public, anon, authenticated;

-- ---------- Row Level Security ----------
alter table profilak   enable row level security;
alter table matxurak   enable row level security;
alter table ebazpenak  enable row level security;
alter table esleipenak enable row level security;

create policy profilak_ikusi on profilak for select to authenticated
  using (id = auth.uid() or irakaslea_da());

create policy matxurak_ikusi on matxurak for select to authenticated
  using (irakaslea_da() or sortzailea = auth.uid()
         or exists (select 1 from esleipenak e where e.matxura_id = matxurak.id and e.taldea = auth.uid()));
create policy matxurak_sortu on matxurak for insert to authenticated
  with check (irakaslea_da() or (jatorria = 'bezeroa' and sortzailea = auth.uid() and egoera = 'berria'));
create policy matxurak_aldatu on matxurak for update to authenticated using (irakaslea_da()) with check (irakaslea_da());
create policy matxurak_ezabatu on matxurak for delete to authenticated using (irakaslea_da());

create policy ebazpenak_irakaslea on ebazpenak for all to authenticated
  using (irakaslea_da()) with check (irakaslea_da());

create policy esleipenak_ikusi on esleipenak for select to authenticated
  using (irakaslea_da() or taldea = auth.uid());
create policy esleipenak_sortu on esleipenak for insert to authenticated with check (irakaslea_da());
create policy esleipenak_aldatu on esleipenak for update to authenticated
  using (irakaslea_da() or taldea = auth.uid()) with check (irakaslea_da() or taldea = auth.uid());
create policy esleipenak_ezabatu on esleipenak for delete to authenticated using (irakaslea_da());

-- ---------- Storage: private bucket, path <group uid>/<esleipen id>/<file> ----------
insert into storage.buckets (id, name, public, file_size_limit)
values ('entregak', 'entregak', false, 10485760)  -- 10 MB per file; VMs go as links
on conflict (id) do nothing;

create policy entregak_fitxategiak on storage.objects for all to authenticated
  using (bucket_id = 'entregak' and ((storage.foldername(name))[1] = auth.uid()::text or irakaslea_da()))
  with check (bucket_id = 'entregak' and ((storage.foldername(name))[1] = auth.uid()::text or irakaslea_da()));
