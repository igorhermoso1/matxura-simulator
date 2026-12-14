// Network simulator rules (no DOM): node sarea.test.mjs
import assert from 'node:assert/strict';
import { eszenatokia, ping, ipZuzena, maskaraZuzena, garbitu, loturaMota } from '../tresnak/sarea.js';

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
