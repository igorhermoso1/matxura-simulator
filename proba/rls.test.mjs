// RLS self-check: runs supabase/schema.sql on PGlite (real Postgres in WASM) with a minimal mock of
// Supabase's auth/storage schemas, then acts as each role. Run: cd proba && npm install && npm test
import { PGlite } from '@electric-sql/pglite';
import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';

const db = new PGlite();
await db.exec(`
  create role authenticated; create role anon;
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

console.log('RLS ok');
