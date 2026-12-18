// Network simulator rules (no DOM): node sarea.test.mjs
import assert from 'node:assert/strict';
import { eszenatokia, ping, ipZuzena, maskaraZuzena, garbitu, loturaMota, dhcp, nslookup } from '../tresnak/sarea.js';

assert.ok(ipZuzena('192.168.1.10') && !ipZuzena('192.168.1.256') && !ipZuzena('192.168.01.1') && !ipZuzena('1.2.3'));
assert.ok(maskaraZuzena('255.255.255.0') && !maskaraZuzena('255.0.255.0'));

const S = eszenatokia('oficina'); // router g1, switch g2, pcs g3..g7, printer g8, server g9
const g = id => S.gailuak.find(d => d.id === id);
const ipJarri = (id, ip, gw = '') => Object.assign(g(id).k, { ip, mask: '255.255.255.0', gw });
assert.match(ping(S, 'g3', 'g4').lerroak[0], /ez du IPrik/);
ipJarri('g3', '192.168.1.10'); ipJarri('g4', '192.168.1.11');
assert.equal(ping(S, 'g3', 'g4').ok, true);
ipJarri('g4', '192.168.1.10');
assert.match(ping(S, 'g3', 'g4').lerroak[0], /bikoiztua/);
ipJarri('g4', '192.168.2.11');
assert.match(ping(S, 'g3', 'g4').lerroak[0], /gatewayrik/);
ipJarri('g3', '192.168.1.10', '192.168.1.1'); ipJarri('g4', '192.168.2.11', '192.168.2.1');
assert.match(ping(S, 'g3', 'g4').lerroak[0], /ez da inongo routerren/);
g('g1').ifak[0].ip = '192.168.1.1'; g('g1').ifak[1].ip = '192.168.2.1';
assert.equal(ping(S, 'g3', 'g4').ok, true);
g('g3').k.vlan = '10'; g('g4').k.vlan = '20';
assert.match(ping(S, 'g3', 'g4').lerroak[0], /VLAN/);
S.loturak = S.loturak.filter(l => l.b !== 'g4');
assert.match(ping(S, 'g3', 'g4').lerroak[0], /konexio fisikorik/);

const C = eszenatokia('casa'); // router g1, ap g2, pc g3, laptop g4
assert.equal(C.loturak.find(l => l.b === 'g4').mota, 'hari-gabea');
Object.assign(C.gailuak[2].k, { ip: '192.168.1.10' }); Object.assign(C.gailuak[3].k, { ip: '192.168.1.11' });
assert.match(ping(C, 'g3', 'g4').lerroak[0], /MiWiFi/);
C.gailuak[3].k.ssid = 'MiWiFi';
assert.equal(ping(C, 'g3', 'g4').ok, true);
assert.equal(loturaMota({ mota: 'pc' }, { mota: 'pc' }), 'gurutzatua');

// Import drops unknown types / dangling links and accepts IGORREDES format.
const j = garbitu({ devices: [{ id: 'dev-1', type: 'pc', name: '<img src=x onerror=alert(1)>', x: 1e9, y: -5, config: { ip: '10.0.0.1', gateway: '10.0.0.254' } },
  { id: 'dev-2', type: 'evil' }, { id: 'dev-3', type: 'ap_unifi', config: { ssid: 'UniFi', wifiPass: 'x' } }],
  connections: [{ from: 'dev-1', to: 'dev-3' }, { from: 'dev-1', to: 'dev-2' }] });
assert.equal(j.gailuak.length, 2); assert.equal(j.loturak.length, 1);
assert.equal(j.gailuak[0].x, 3900); assert.equal(j.gailuak[0].y, 0); assert.equal(j.gailuak[0].k.gw, '10.0.0.254');
assert.equal(j.gailuak[1].k.pass, 'x');
console.log('sarea ok');

// Automatic topology check: every IP pair must ping; ping returns the path for the packet animation.
import { egiaztapena, txantiloia, TXANTILOIAK } from '../tresnak/sarea.js';
const E = eszenatokia('oficina');
assert.match(egiaztapena(E).lerroak[0], /0\/0/);
E.gailuak.filter(d => d.mota === 'pc').forEach((d, i) => Object.assign(d.k, { ip: `192.168.1.${10 + i}` }));
let r = egiaztapena(E);
assert.equal(r.ok, false); assert.ok(r.lerroak.some(l => /Inprimagailua.*IPrik/.test(l)));
E.gailuak.find(d => d.mota === 'printer').k.ip = '192.168.1.50'; E.gailuak.find(d => d.mota === 'server').k.ip = '192.168.1.60';
r = egiaztapena(E);
assert.equal(r.ok, true, r.lerroak.join('\n')); assert.match(r.lerroak[0], /21\/21/);
assert.deepEqual(ping(E, 'g3', 'g4').bidea, ['g3', 'g2', 'g4']);
E.gailuak.find(d => d.mota === 'server').k.ip = '192.168.1.10';
assert.equal(egiaztapena(E).ok, false);

// Floor plan: templates give rooms + furniture; import keeps object types and drops unknown ones to 'gela'.
for (const k of Object.keys(TXANTILOIAK)) assert.ok(txantiloia(k).some(z => z.mota === 'gela') && txantiloia(k).some(z => z.mota !== 'gela'));
const pz = garbitu({ gailuak: [{ mota: 'pc' }], zonak: [{ mota: 'atea', x: 1, y: 2, w: 90, h: 16 }, { mota: '<script>', izena: 'x' }] }).zonak;
assert.deepEqual(pz.map(z => z.mota), ['atea', 'gela']);
console.log('sarea+ ok');

// Imported floor plan: only inline raster images survive the sanitizer.
const png = 'data:image/png;base64,iVBORw0KGgo=';
assert.equal(garbitu({ planoa: { src: png, w: 1200, h: 800 } }).planoa.src, png);
assert.equal(garbitu({ planoa: { src: 'https://gaiztoa.eus/x.png' } }).planoa, undefined);
assert.equal(garbitu({ planoa: { src: 'data:image/svg+xml;base64,PHN2Zz4=' } }).planoa, undefined);
console.log('planoa ok');

// DHCP and DNS: the router leases .100+ of its interface subnet; nslookup asks the DNS server set on the client.
const D = eszenatokia('oficina'); // router g1, switch g2, pcs g3..g7, printer g8, server g9
const dg = id => D.gailuak.find(d => d.id === id);
assert.match(dhcp(D, 'g3').lerroak[0], /ez du erantzunik/);
Object.assign(dg('g1').k, { dhcp: 'bai', dns: '192.168.1.10' }); dg('g1').ifak[0].ip = '192.168.1.1';
const l1 = dhcp(D, 'g3'), l2 = dhcp(D, 'g4');
assert.ok(l1.ok && l2.ok);
assert.deepEqual([dg('g3').k.ip, dg('g3').k.gw, dg('g3').k.dns, dg('g4').k.ip], ['192.168.1.100', '192.168.1.1', '192.168.1.10', '192.168.1.101']);
assert.match(nslookup(D, 'g3', 'web.harrobia.eus').lerroak[0], /ez da aurkitu edo ez du zonarik/);
Object.assign(dg('g9').k, { ip: '192.168.1.10', zona: 'web.harrobia.eus = 192.168.1.20\nzerb.harrobia.eus=192.168.1.10' });
assert.equal(nslookup(D, 'g3', 'WEB.harrobia.eus').lerroak.at(-1), 'Helbidea: 192.168.1.20');
assert.match(nslookup(D, 'g3', 'ez.dago').lerroak[0], /NXDOMAIN/);
D.loturak = D.loturak.filter(l => l.b !== 'g9');
assert.match(nslookup(D, 'g3', 'web.harrobia.eus').lerroak[0], /Ezin da DNS zerbitzarira iritsi/);
assert.equal(garbitu(JSON.parse(JSON.stringify(D))).gailuak[0].k.dhcp, 'bai'); // survives save/load
console.log('dhcp/dns ok');
