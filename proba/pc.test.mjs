// PC builder rules (no DOM): node pc.test.mjs
import assert from 'node:assert/strict';
import { PC_CATALOG, PC_CLIENTS } from '../tresnak/pc-datuak.js';
import { abisuak, ebaluatu, txostena } from '../tresnak/pc.js';

const p = (k, id) => PC_CATALOG[k].find(x => x.id === id) ?? assert.fail(`${k}/${id} ez dago`);
const marisa = PC_CLIENTS.find(c => c.id === 'cli-ofi-1');
// Office build: i5-12400 (LGA1700, iGPU) + B660M DDR4 + 16GB DDR4 + no GPU.
const ram16 = PC_CATALOG.ram.find(r => r.type === 'DDR4' && r.size === 16);
const nvme = PC_CATALOG.storage.find(s => s.size >= 500 && s.type !== 'HDD');
const b = { cpu: p('cpu', 'cpu-i5-12400'), mobo: p('mobo', 'mb-b660m-d4'), ram: ram16, storage: nvme, gpu: p('gpu', 'gpu-none'),
  psu: p('psu', 'psu-450b'), cooler: p('cooler', 'cl-stock'), case: p('case', 'ch-h510') };
const e = ebaluatu(marisa, b);
assert.ok(!e.arazoak.some(([m]) => m === 'kritikoa'), JSON.stringify(e.arazoak));
assert.ok(e.puntuak >= 70, `${e.puntuak}`);

// Wrong socket and wrong RAM are flagged both while choosing and at evaluation.
assert.match(abisuak({ mobo: b.mobo }, 'cpu', p('cpu', 'cpu-r5-7600')).w[0], /Socketa/);
assert.ok(abisuak({ mobo: b.mobo }, 'ram', PC_CATALOG.ram.find(r => r.type === 'DDR5')).w.length);
const txarra = ebaluatu(marisa, { ...b, cpu: p('cpu', 'cpu-r5-7600') });
assert.ok(txarra.arazoak.some(([m, t]) => m === 'kritikoa' && /bateragarriak/.test(t)));
assert.ok(ebaluatu(marisa, {}).arazoak[0][1].startsWith('Piezak falta'));
// CPU without iGPU and no GPU → no image.
assert.ok(ebaluatu(marisa, { ...b, cpu: p('cpu', 'cpu-i5-12400f') }).arazoak.some(([, t]) => /iGPU/.test(t)));
// Report has total, prices and shop search links.
const t = txostena(marisa, b);
assert.match(t, /GUZTIRA: \d+ €/); assert.match(t, /pccomponentes\.com\/buscar\/\?query=Intel%20Core%20i5-12400/);
// Catalogue clients mapped from KAT-031..036 must exist.
for (const id of ['cli-ofi-1', 'cli-stud-1', 'cli-edu-1', 'cli-cafe-1', 'cli-abuelo-1', 'cli-dev-1']) assert.ok(PC_CLIENTS.some(c => c.id === id), id);
console.log('pc ok');

// Teacher-made clients are evaluated with the same rules.
import { bezeroBihurtu } from '../tresnak/pc.js';
const miren = bezeroBihurtu({ id: 'irak-1', izena: 'Miren', aurrekontua: 500, beharrak: 'Office', min_ram: 32, gpu_behar: true, pista: '' });
assert.equal(miren.requirements.maxBudget, 550);
const em = ebaluatu(miren, b);
assert.ok(em.arazoak.some(([m, t]) => m === 'kritikoa' && /GPU dedikatua/.test(t)) && em.arazoak.some(([, t]) => /RAMa/.test(t)));
console.log('pc+ ok');

// Invoice: one line per chosen part with date, quantity, supplier and price; totals add up; names escaped.
import { faktura } from '../tresnak/pc.js';
const fb = { cpu: PC_CATALOG.cpu[0], ram: PC_CATALOG.ram[0] };
const fh = faktura(PC_CLIENTS[0], fb, { zenbakia: 'F-1', data: '2026-12-01', hornitzailea: '<b>Denda</b>', enpresa: { izena: 'Bit & Co' } });
assert.equal((fh.match(/<td class="z">1<\/td>/g) ?? []).length, 2);
assert.ok(fh.includes(`${(fb.cpu.price + fb.ram.price).toFixed(2)} €`) && fh.includes('Bit &amp; Co') && fh.includes('&lt;b&gt;Denda'));
assert.ok(!fh.includes('<img')); // no logo uploaded → no broken image
console.log('faktura ok');
