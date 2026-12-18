// RLS self-check: runs supabase/schema.sql on PGlite (real Postgres in WASM) with a minimal mock of
// Supabase's auth/storage schemas, then acts as each role. Run: cd proba && npm install && npm test
import { PGlite } from '@electric-sql/pglite';
import { pgcrypto } from '@electric-sql/pglite/contrib/pgcrypto';
import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';

const db = new PGlite({ extensions: { pgcrypto } });
await db.exec(`
  create role authenticated; create role anon; create schema extensions;
  create schema auth;
  create table auth.users (id uuid primary key default gen_random_uuid(), email text);
  create function auth.uid() returns uuid language sql stable
    as $$ select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;
  create schema storage;
  create table storage.buckets (id text primary key, name text, public boolean, file_size_limit bigint);
  create table storage.objects (id uuid primary key default gen_random_uuid(), bucket_id text, name text);
  alter table storage.objects enable row level security;
  create function storage.foldername(name text) returns text[] language sql immutable
    as $$ select (string_to_array(name, '/'))[1:array_length(string_to_array(name, '/'), 1) - 1] $$;
`);
await db.exec(readFileSync(new URL('../supabase/schema.sql', import.meta.url), 'utf8'));
await db.exec(readFileSync(new URL('../supabase/migrazioa-01.sql', import.meta.url), 'utf8'));
await db.exec(readFileSync(new URL('../supabase/migrazioa-02.sql', import.meta.url), 'utf8'));
await db.exec(readFileSync(new URL('../supabase/migrazioa-03.sql', import.meta.url), 'utf8'));
await db.exec(`
  grant usage on schema public, auth, storage to authenticated;
  grant all on all tables in schema public, storage to authenticated;
  grant all on all sequences in schema public to authenticated;
`);

const erab = async email => (await db.query(`insert into auth.users (email) values ($1) returning id`, [email])).rows[0].id;
const ira = await erab('igor@ikastola.eus'), t1 = await erab('t1@matxura.test'),
      t2 = await erab('t2@matxura.test'), bez = await erab('ane@matxura.test');
await db.query(`update profilak set rola = 'irakaslea' where id = $1`, [ira]);

const rolak = (await db.query(`select izena, rola from profilak order by izena`)).rows;
assert.deepEqual(rolak.map(r => `${r.izena}:${r.rola}`), ['T1:taldea', 'T2:taldea', 'ane:bezeroa', 'igor:irakaslea']);

// Runs fn's SQL as the given user, the way PostgREST does (role authenticated + jwt sub).
async function gisa(uid, sql, params = []) {
  await db.exec(`reset role; select set_config('request.jwt.claim.sub', '${uid}', false); set role authenticated;`);
  try { return (await db.query(sql, params)).rows; } finally { await db.exec('reset role'); }
}
const huts = async (uid, sql, params) => assert.rejects(() => gisa(uid, sql, params));

// Teacher creates a catalogue matxura with its solution and assigns it to T1.
await gisa(ira, `insert into matxurak (id, jatorria, izenburua, deskribapena) values ('KAT-001','katalogoa','PCa ez da pizten','Ez du ezer egiten')`);
await gisa(ira, `insert into ebazpenak values ('KAT-001','Kablea → PSU → CMOS')`);
await gisa(ira, `insert into esleipenak (matxura_id, taldea) values ('KAT-001', $1)`, [t1]);
assert.equal((await gisa(ira, `select egoera from matxurak where id='KAT-001'`))[0].egoera, 'esleitua');

// T1 sees its matxura but never the solution; can deliver but not grade itself.
assert.equal((await gisa(t1, `select * from matxurak`)).length, 1);
assert.equal((await gisa(t1, `select * from ebazpenak`)).length, 0);
const [e] = await gisa(t1, `update esleipenak set ibilbidea='1. Kablea', egoera='entregatua', nota=10 returning *`);
assert.equal(e.nota, null); assert.equal(e.egoera, 'entregatua'); assert.ok(e.entrega_data);
await huts(t1, `update esleipenak set egoera='ebaluatua'`);
assert.equal((await gisa(t1, `select * from profilak`)).length, 1);
assert.equal((await gisa(t1, `update profilak set rola='irakaslea' returning *`)).length, 0);

// T2 sees nothing of T1.
assert.equal((await gisa(t2, `select * from esleipenak`)).length, 0);
assert.equal((await gisa(t2, `select * from matxurak`)).length, 0);
assert.equal((await gisa(t2, `update esleipenak set ibilbidea='x' returning *`)).length, 0);

// A customer can open a ticket, only as 'bezeroa', and sees only its own.
const [m] = await gisa(bez, `insert into matxurak (izenburua, deskribapena) values ('Wifirik ez','Ez dago internetik') returning id`);
assert.equal(m.id, 'M-0001');
await huts(bez, `insert into matxurak (jatorria, izenburua, deskribapena) values ('katalogoa','x','y')`);
assert.deepEqual((await gisa(bez, `select id from matxurak`)).map(r => r.id), ['M-0001']);
await huts(bez, `insert into esleipenak (matxura_id, taldea) values ('M-0001', $1)`, [bez]);

// Storage: each group only in its own folder; the teacher sees all.
await gisa(t1, `insert into storage.objects (bucket_id, name) values ('entregak', $1)`, [`${t1}/1/a.png`]);
await huts(t1, `insert into storage.objects (bucket_id, name) values ('entregak', $1)`, [`${t2}/1/a.png`]);
assert.equal((await gisa(t2, `select * from storage.objects`)).length, 0);
assert.equal((await gisa(ira, `select * from storage.objects`)).length, 1);

// Teacher grades → matxura resolved; group can no longer edit.
await gisa(ira, `update esleipenak set nota=8.5, iruzkina='Ondo', egoera='ebaluatua'`);
assert.equal((await gisa(ira, `select egoera from matxurak where id='KAT-001'`))[0].egoera, 'konponduta');
await huts(t1, `update esleipenak set ibilbidea='berria', egoera='lanean'`);
assert.equal((await gisa(t1, `select nota from esleipenak`))[0].nota, '8.50');

// ---------- migrazioa-01 ----------
// Timeline dates come from the status change only (a group can't forge them).
const [d] = await gisa(ira, `select lanean_data, ebaluazio_data, entrega_data from esleipenak`);
assert.ok(d.lanean_data && d.ebaluazio_data && d.entrega_data);
await gisa(ira, `insert into matxurak (id, jatorria, izenburua, deskribapena) values ('KAT-002','katalogoa','2','2')`);
await gisa(ira, `insert into esleipenak (matxura_id, taldea) values ('KAT-002', $1)`, [t1]);
const [d2] = await gisa(t1, `update esleipenak set egoera='lanean', lanean_data='2000-01-01', ebaluazio_data=now() where matxura_id='KAT-002' returning *`);
assert.ok(new Date(d2.lanean_data).getFullYear() > 2000); assert.equal(d2.ebaluazio_data, null);

// Escape room: KAT-003 follows KAT-002; T1 sees its assignment but not the matxura until KAT-002 is passed (≥ 5).
await gisa(ira, `insert into matxurak (id, jatorria, izenburua, deskribapena, aurrekoa) values ('KAT-003','katalogoa','3','sekretua','KAT-002')`);
await gisa(ira, `insert into esleipenak (matxura_id, taldea) values ('KAT-003', $1)`, [t1]);
assert.equal((await gisa(t1, `select * from esleipenak where matxura_id='KAT-003'`)).length, 1);
assert.equal((await gisa(t1, `select * from matxurak where id='KAT-003'`)).length, 0);
await gisa(ira, `update esleipenak set nota=4, egoera='ebaluatua' where matxura_id='KAT-002'`);
assert.equal((await gisa(t1, `select * from matxurak where id='KAT-003'`)).length, 0);
await gisa(ira, `update esleipenak set nota=6 where matxura_id='KAT-002'`);
assert.equal((await gisa(t1, `select * from matxurak where id='KAT-003'`)).length, 1);
assert.equal((await gisa(t1, `update matxurak set aurrekoa=null returning *`)).length, 0);

// Tool work: own rows only; the teacher can read them.
await gisa(t1, `insert into lanak (gakoa, datuak) values ('sarea-1', '{"n":1}')`);
await huts(t1, `insert into lanak (jabea, gakoa, datuak) values ($1, 'sarea-1', '{}')`, [t2]);
assert.equal((await gisa(t2, `select * from lanak`)).length, 0);
assert.equal((await gisa(ira, `select * from lanak`)).length, 1);

// Members: a group manages its own; others can't see them.
await gisa(t1, `insert into kideak (izena, deskribapena) values ('Ane', 'Sareak')`);
await huts(t1, `insert into kideak (taldea, izena) values ($1, 'Hacker')`, [t2]);
assert.equal((await gisa(t2, `select * from kideak`)).length, 0);
assert.equal((await gisa(ira, `select * from kideak`)).length, 1);
// migrazioa-02: job title and photo; the photo path must sit in the group's own kideak/ folder.
await gisa(t1, `update kideak set kargua = 'Sare-arduraduna', argazkia = $1 || '/kideak/1.webp'`, [t1]);
await huts(t1, `update kideak set argazkia = $1 || '/kideak/1.webp'`, [t2]);
await huts(t1, `update kideak set argazkia = $1 || '/5/ebazpena.pdf'`, [t1]);

// PC clients: only the teacher creates them; everyone reads them.
await huts(t1, `insert into pc_bezeroak (izena, aurrekontua, beharrak) values ('x', 500, 'y')`);
await gisa(ira, `insert into pc_bezeroak (izena, aurrekontua, beharrak) values ('Miren', 500, 'Office')`);
assert.equal((await gisa(t2, `select * from pc_bezeroak`)).length, 1);

// Ranking: empty for groups until the teacher enables it; teacher always sees it. Never row data.
assert.equal((await gisa(t2, `select * from sailkapena()`)).length, 0);
assert.equal((await gisa(ira, `select * from sailkapena()`)).length, 2);
await huts(t1, `insert into ezarpenak values ('sailkapena', 'true')`);
await gisa(ira, `insert into ezarpenak values ('sailkapena', 'true')`);
const sk = await gisa(t2, `select * from sailkapena()`);
assert.deepEqual(sk.map(r => [r.taldea, +r.konponduta, r.batez_bestekoa]), [['T1', 2, '7.25'], ['T2', 0, null]]);

// migrazioa-03: real incidents. The Form's Apps Script calls the function as anon with the secret token; only teachers read.
await db.exec('grant usage on schema public to anon');
const tokena = (await db.query(`select balioa from sekretuak`)).rows[0].balioa;
async function anonGisa(sql, params = []) {
  await db.exec(`reset role; select set_config('request.jwt.claim.sub', '', false); set role anon;`);
  try { return (await db.query(sql, params)).rows; } finally { await db.exec('reset role'); }
}
const jaso = `select intzidentzia_jaso($1, 'irakaslea@harrobia.net', '4 SOLAIRUA - GELA 401', 'Proiektoreak ez du irudirik', null, '1800000000|irakaslea@harrobia.net', now())`;
await assert.rejects(() => anonGisa(jaso, ['okerra']));
await anonGisa(jaso, [tokena]);
await anonGisa(jaso, [tokena]); // same answer twice (retry or CSV import): still one row
await assert.rejects(() => anonGisa(`select * from intzidentziak`));
await assert.rejects(() => anonGisa(`select * from sekretuak`));
assert.equal((await gisa(t1, `select * from intzidentziak`)).length, 0);
assert.equal((await gisa(t1, `select * from sekretuak`)).length, 0);
await huts(t1, `insert into intzidentziak (deskribapena) values ('x')`);
assert.equal((await gisa(ira, `select * from intzidentziak`)).length, 1);
await gisa(ira, `update intzidentziak set egoera = 'konponduta', txostena = 'Lanpara aldatuta'`);
assert.ok((await gisa(ira, `select itxiera_data from intzidentziak`))[0].itxiera_data);
await gisa(ira, `update intzidentziak set egoera = 'irekita'`);
assert.equal((await gisa(ira, `select itxiera_data from intzidentziak`))[0].itxiera_data, null);

// ---------- migrazioa-04: real incidents gone; help desk, quality faces, prestige, company ----------
await db.exec(readFileSync(new URL('../supabase/migrazioa-04.sql', import.meta.url), 'utf8'));
await db.exec('grant all on all tables in schema public to authenticated');
await huts(ira, `select * from intzidentziak`);
// T1 re-plans an untouched assignment (priority, own member) without changing its state.
await gisa(ira, `insert into matxurak (id, jatorria, izenburua, deskribapena, epea_orduak) values ('KAT-004','katalogoa','4','4', 48)`);
await gisa(ira, `insert into esleipenak (matxura_id, taldea) values ('KAT-004', $1)`, [t1]);
const [ane] = await gisa(t1, `select id from kideak`);
const [p4] = await gisa(t1, `update esleipenak set lehentasuna='larria', arduraduna=$1 where matxura_id='KAT-004' returning *`, [ane.id]);
assert.equal(p4.lehentasuna, 'larria'); assert.equal(p4.egoera, 'esleitua'); assert.equal(p4.lanean_data, null);
await huts(t1, `update esleipenak set lehentasuna='mega' where matxura_id='KAT-004'`);
await gisa(t2, `insert into kideak (izena) values ('Jon')`);
const [jon] = await gisa(t2, `select id from kideak`);
await huts(t1, `update esleipenak set arduraduna=$1 where matxura_id='KAT-004'`, [jon.id]);
// Quality faces: teacher only.
const [k4] = await gisa(t1, `update esleipenak set kalitatea=4, egoera='entregatua' where matxura_id='KAT-004' returning *`);
assert.equal(k4.kalitatea, null);
const ent = k4.entrega_data;
const [k5] = await gisa(t1, `update esleipenak set lehentasuna='baxua' where matxura_id='KAT-004' returning *`);
assert.equal(+k5.entrega_data, +ent); // re-planning a delivery keeps its date (and the on-time bonus)
await huts(ira, `update esleipenak set kalitatea=5 where matxura_id='KAT-004'`);
await gisa(ira, `update esleipenak set nota=9, kalitatea=4, egoera='ebaluatua' where matxura_id='KAT-004'`);
// Company: own row only, logo in the group's own enpresa/ folder; the teacher reads all.
await gisa(t1, `insert into enpresak (izena, logoa) values ('Bit Konponketak', $1 || '/enpresa/logo.webp')`, [t1]);
await huts(t1, `insert into enpresak (taldea, izena) values ($1, 'Lapurra')`, [t2]);
await huts(t2, `insert into enpresak (izena, logoa) values ('X', $1 || '/enpresa/logo.webp')`, [t1]);
assert.equal((await gisa(t2, `select * from enpresak`)).length, 0);
assert.equal((await gisa(ira, `select * from enpresak`)).length, 1);
// Prestige = Σ round(nota·10) + face points (4 → 20): T1 = 85 + 60 + 90 + 20 = 255.
const sk4 = await gisa(t2, `select * from sailkapena()`);
assert.deepEqual(sk4.map(r => [r.taldea, r.enpresa, +r.konponduta, +r.prestigioa]), [['T1', 'Bit Konponketak', 3, 255], ['T2', null, 0, 0]]);

// Deleting a matxura: teacher only, and its assignments go with it (on delete cascade).
assert.equal((await gisa(t1, `delete from matxurak where id='KAT-004' returning id`)).length, 0);
await gisa(ira, `delete from matxurak where id='KAT-004'`);
assert.equal((await gisa(ira, `select * from esleipenak where matxura_id='KAT-004'`)).length, 0);

// ---------- migrazioa-05: lobby avatar, unique inside a group, free across groups ----------
await db.exec(readFileSync(new URL('../supabase/migrazioa-05.sql', import.meta.url), 'utf8'));
await gisa(t1, `update kideak set avatarra='sharko' where id=$1`, [ane.id]);
await gisa(t1, `insert into kideak (izena, avatarra) values ('Mikel', 'jon')`);
await huts(t1, `insert into kideak (izena, avatarra) values ('Bikoitza', 'sharko')`); // same group: taken
await gisa(t2, `update kideak set avatarra='sharko' where id=$1`, [jon.id]);          // other group: allowed
await huts(t1, `update kideak set avatarra='<script>' where id=$1`, [ane.id]);
await gisa(t1, `insert into kideak (izena) values ('Avatarrik gabe')`);              // several members may have none yet
await gisa(t1, `insert into kideak (izena) values ('Hau ere ez')`);

// Lobby teacher phrases live in ezarpenak: the teacher writes them, groups only read them.
await gisa(ira, `insert into ezarpenak values ('irakasle_esaldiak', '{"igor":["Kaixo!"]}')`);
await gisa(t1, `update ezarpenak set balioa = '{"igor":["hack"]}' where gakoa = 'irakasle_esaldiak'`); // RLS: 0 rows touched
assert.equal((await gisa(t1, `select balioa from ezarpenak where gakoa = 'irakasle_esaldiak'`))[0].balioa.igor[0], 'Kaixo!');

// ---------- migrazioa-06: Nestro's real setback (teacher only, groups can't undo it) ----------
await db.exec(readFileSync(new URL('../supabase/migrazioa-06.sql', import.meta.url), 'utf8'));
await db.exec('grant all on all tables in schema public to authenticated');
await gisa(ira, `insert into matxurak (id, jatorria, izenburua, deskribapena, epea_orduak) values ('KAT-N1','katalogoa','n','n', 48)`);
await gisa(ira, `insert into esleipenak (matxura_id, taldea) values ('KAT-N1', $1)`, [t2]); // T2's only open assignment
await huts(t2, `select nestro_askatu($1)`, [t2]);                                    // a group can't release him
const [n1] = await gisa(ira, `select nestro_askatu($1) as r`, [t2]);
assert.equal(n1.r.matxura_id, 'KAT-N1'); assert.match(n1.r.testua, /12 ordu/);
const [nr] = await gisa(t2, `update esleipenak set nestro_orduak=0, nestro_testua=null, lehentasuna='altua' where matxura_id='KAT-N1' returning *`);
assert.equal(nr.nestro_orduak, 12); assert.match(nr.nestro_testua, /12 ordu/); assert.equal(nr.lehentasuna, 'altua'); // re-plan ok, setback stays
await gisa(t2, `update esleipenak set egoera='entregatua' where matxura_id='KAT-N1'`);
const [n2] = await gisa(ira, `select nestro_askatu($1) as r`, [t2]);                 // nothing open left
assert.equal(n2.r, null);

// ---------- migrazioa-07: member PINs, signed deliveries, phrases per teacher ----------
await db.exec(readFileSync(new URL('../supabase/migrazioa-07.sql', import.meta.url), 'utf8'));
await db.exec('grant all on all tables in schema public to authenticated; grant usage on schema extensions to authenticated');
const rpc = async (uid, sql, params) => Object.values((await gisa(uid, sql, params))[0])[0];
assert.equal((await gisa(t1, 'select * from kide_pinak').catch(() => [])).length, 0); // hashes unreadable (no grant on Supabase; RLS without policies here)
assert.equal(await rpc(t1, `select pin_jarri($1, '12a4')`, [ane.id]), 'PINak 4 zenbaki izan behar ditu');
assert.equal(await rpc(t2, `select pin_jarri($1, '1234')`, [ane.id]), 'Kide hori ez da zuen taldekoa');
assert.equal(await rpc(t1, `select pin_jarri($1, '1234')`, [ane.id]), null);
assert.equal(await rpc(t1, `select pin_jarri($1, '9999', '0000')`, [ane.id]), 'PIN okerra');        // changing needs the old one
assert.deepEqual((await gisa(t1, 'select * from pinak_ditu()')).map(x => +Object.values(x)[0]), [+ane.id]);
// With a PIN, the member can't be edited or removed directly; only through kidea_aldatu with the PIN.
assert.equal((await gisa(t1, `update kideak set avatarra = 'jon' where id = $1 returning id`, [ane.id])).length, 0);
assert.equal((await gisa(t1, `delete from kideak where id = $1 returning id`, [ane.id])).length, 0);
assert.equal(await rpc(t1, `select kidea_aldatu($1, '1234', '{"kargua":"Sare-arduraduna","avatarra":"toochy"}')`, [ane.id]), null);
assert.deepEqual(Object.values((await gisa(t1, 'select kargua, avatarra from kideak where id = $1', [ane.id]))[0]), ['Sare-arduraduna', 'toochy']);
// 5 wrong tries lock the member for 5 minutes, even for the right PIN.
for (let i = 0; i < 5; i++) assert.equal(await rpc(t1, `select pin_egiaztatu($1, '0000')`, [ane.id]), 'PIN okerra');
assert.match(await rpc(t1, `select pin_egiaztatu($1, '1234')`, [ane.id]), /itxaron/);
await db.query(`update kide_pinak set blokeoa = null`);
assert.equal(await rpc(t1, `select pin_egiaztatu($1, '1234')`, [ane.id]), null);
await gisa(ira, `select pin_jarri($1, '4321')`, [ane.id]);                                          // teacher reset
assert.equal(await rpc(t1, `select pin_egiaztatu($1, '4321')`, [ane.id]), null);
// A delivery is signed: the plain update is refused; entregatu() with the PIN records who delivered.
await gisa(ira, `insert into matxurak (id, jatorria, izenburua, deskribapena) values ('KAT-P1','katalogoa','p','p')`);
const [ep] = await gisa(ira, `insert into esleipenak (matxura_id, taldea) values ('KAT-P1', $1) returning id`, [t1]);
await huts(t1, `update esleipenak set egoera = 'entregatua' where id = $1`, [ep.id]);
assert.equal(await rpc(t1, `select entregatu($1, $2, '0000', 'ib', '')`, [ep.id, ane.id]), 'PIN okerra');
assert.equal(await rpc(t2, `select entregatu($1, $2, '4321', 'ib', '')`, [ep.id, ane.id]), 'Esleipen hori ez da zuena');
assert.equal(await rpc(t1, `select entregatu($1, $2, '4321', 'Ibilbidea', '')`, [ep.id, ane.id]), null);
const [sin] = await gisa(t1, `select egoera, entregatzailea, ibilbidea from esleipenak where id = $1`, [ep.id]);
assert.deepEqual([sin.egoera, +sin.entregatzailea, sin.ibilbidea], ['entregatua', +ane.id, 'Ibilbidea']);
await gisa(t1, `update esleipenak set ibilbidea = 'zuzenduta' where id = $1`, [ep.id]);           // re-saving a delivery stays free
// Phrases: each teacher edits only their own row; groups read all.
await gisa(ira, `insert into irakasle_esaldiak (avatarra, esaldiak) values ('igor', '{"Kaixo!"}')`);
const ira2 = await erab('jonathan@ikastola.eus'); await db.query(`update profilak set rola = 'irakaslea' where id = $1`, [ira2]);
await huts(ira2, `insert into irakasle_esaldiak (avatarra, esaldiak) values ('igor', '{"Lapurra"}')`);  // avatar already claimed
assert.equal((await gisa(ira2, `update irakasle_esaldiak set esaldiak = '{"hack"}' returning 1`)).length, 0);
await gisa(ira2, `insert into irakasle_esaldiak (avatarra, esaldiak) values ('jonathan', '{"Aupa!"}')`);
await huts(t1, `insert into irakasle_esaldiak (avatarra) values ('igor')`);
assert.deepEqual((await gisa(t1, `select avatarra, esaldiak from irakasle_esaldiak order by 1`)).map(x => [x.avatarra, x.esaldiak[0]]), [['igor', 'Kaixo!'], ['jonathan', 'Aupa!']]);

console.log('RLS ok');
