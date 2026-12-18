// Sare-simulagailua (diagrama logikoa + fisikoa). Gailu motak, kable motak, eszenatokiak eta ping arauak
// IGORREDES-etik ekarriak (Igor Hermoso, github.com/igorhermoso1/IGORREDES), Matxurara egokituta.
import { esc, deskargatu } from './util.js';

// [etiketa, ikonoa, ezaugarriak]: ip = IP konfiguragarria, hari = haririk gabekoa, ap = WiFi sarea ematen du, r = routerra
export const MOTAK = {
  pc: ['PCa', '🖥️', 'ip'], laptop: ['Eramangarria', '💻', 'ip hari'], server: ['Zerbitzaria', '🗄️', 'ip'],
  printer: ['Inprimagailua', '🖨️', 'ip'], smartphone: ['Mugikorra', '📱', 'ip hari'], tablet: ['Tableta', '📱', 'ip hari'],
  tv: ['Smart TV', '📺', 'ip hari'], camera: ['IP kamera', '📷', 'ip'], iptv: ['IP telefonoa', '☎️', 'ip'],
  iot: ['IoT gailua', '🔆', 'ip hari'], nas: ['NAS', '💾', 'ip'],
  switch: ['Switch', '🔀', ''], hub: ['Hub', '🔘', ''], patchpanel: ['Patch panela', '🔲', ''],
  router: ['Routerra', '🛜', 'r'], firewall: ['Suebakia', '🛡️', 'ip'],
  ap: ['Sarbide-puntua', '📡', 'ap hari'], ap_unifi: ['Ubiquiti UniFi AP', '📶', 'ap hari'], cloud: ['Internet', '☁️', ''],
};
const du = (g, e) => MOTAK[g.mota][2].split(' ').includes(e);
// Device icons as data URLs, so the PNG export (an SVG drawn as an image) includes them.
const ikonoDatua = {};
const ikonoakKargatu = () => Promise.all(Object.keys(MOTAK).filter(k => !ikonoDatua[k]).map(k => fetch(`irudiak/ikonoak/${k}.png`)
  .then(r => r.ok ? r.blob() : null).then(b => b && new Promise(res => { const f = new FileReader(); f.onload = () => res(ikonoDatua[k] = f.result); f.readAsDataURL(b); }))
  .catch(() => {})));

// [izenburua, argibidea, gailuak [mota, x, y], loturak [i, j]]
const ESZENATOKIAK = {
  casa: ['🏠 Etxeko sarea', 'Konfiguratu IPak (192.168.1.x) eta gateway 192.168.1.1 routerrean.',
    [['router', 900, 200], ['ap', 900, 380], ['pc', 600, 580], ['laptop', 850, 620], ['smartphone', 1100, 620], ['tv', 1300, 580]],
    [[0, 1], [1, 2], [1, 3], [1, 4], [1, 5]]],
  oficina: ['🏢 Bulego txikia', 'Azpisarea 192.168.1.0/24, gateway routerrean.',
    [['router', 900, 150], ['switch', 900, 320], ...[0, 1, 2, 3, 4].map(i => ['pc', 400 + i * 220, 580]), ['printer', 1550, 320], ['server', 1550, 580]],
    [[0, 1], [1, 2], [1, 3], [1, 4], [1, 5], [1, 6], [1, 7], [1, 8]]],
  instituto: ['🏫 Institutua', 'A gela VLAN 10 (192.168.10.0/24), B gela VLAN 20 (192.168.20.0/24), irakasleen WiFia VLAN 30.',
    [['cloud', 900, 80], ['router', 900, 240], ['switch', 400, 420], ['switch', 1400, 420], ['pc', 200, 620], ['pc', 400, 620], ['pc', 600, 620],
      ['pc', 1200, 620], ['pc', 1400, 620], ['pc', 1600, 620], ['ap', 900, 420], ['laptop', 900, 600]],
    [[0, 1], [1, 2], [1, 3], [2, 4], [2, 5], [2, 6], [3, 7], [3, 8], [3, 9], [1, 10], [10, 11]]],
  biblioteca: ['📚 Liburutegia', 'Zerbitzaria 192.168.50.10; erabiltzaileen WiFia VLAN 20 (192.168.20.0/24).',
    [['cloud', 900, 60], ['firewall', 900, 200], ['router', 900, 340], ['switch', 900, 480], ['server', 500, 640], ['printer', 300, 640],
      ['ap_unifi', 1300, 640], ['laptop', 1500, 860], ['smartphone', 1300, 860], ['tablet', 1100, 860]],
    [[0, 1], [1, 2], [2, 3], [3, 4], [3, 5], [3, 6], [6, 7], [6, 8], [6, 9]]],
  empresa: ['🏭 Enpresa', 'VLANak: Giza baliabideak 10, Salmentak 20, Zuzendaritza 30, Zerbitzariak 40.',
    [['cloud', 900, 60], ['firewall', 900, 180], ['router', 900, 300], ['switch', 900, 420], ['server', 500, 560], ['server', 700, 560],
      ['switch', 300, 720], ['pc', 150, 880], ['pc', 350, 880], ['switch', 900, 720], ['pc', 800, 880], ['pc', 1000, 880],
      ['switch', 1500, 720], ['pc', 1400, 880], ['pc', 1600, 880]],
    [[0, 1], [1, 2], [2, 3], [3, 4], [3, 5], [3, 6], [6, 7], [6, 8], [3, 9], [9, 10], [9, 11], [3, 12], [12, 13], [12, 14]]],
};
export const ESZENATOKI_IZENAK = Object.fromEntries(Object.entries(ESZENATOKIAK).map(([k, v]) => [k, v[0]]));

// ---------- Sare-logika (DOMik gabe, probatzeko) ----------
export const ipZuzena = ip => typeof ip === 'string' && ip.split('.').length === 4 &&
  ip.split('.').every(p => /^\d{1,3}$/.test(p) && +p <= 255 && String(+p) === p);
const ipZbk = ip => ip.split('.').reduce((a, p) => (a << 8 | +p) >>> 0, 0);
export const maskaraZuzena = m => ipZuzena(m) && /^1*0*$/.test(ipZbk(m).toString(2).padStart(32, '0'));
export const azpisareBera = (ip1, mask, ip2) => ipZuzena(ip1) && ipZuzena(ip2) && maskaraZuzena(mask) &&
  ((ipZbk(ip1) & ipZbk(mask)) >>> 0) === ((ipZbk(ip2) & ipZbk(mask)) >>> 0);
// Device IPs: routers have one per interface.
export const ipak = g => (g.mota === 'router' ? g.ifak.map(i => i.ip) : [g.k.ip]).filter(Boolean);

export function loturaMota(a, b) {
  const apBezero = (x, y) => du(x, 'ap') && du(y, 'hari') && !du(y, 'ap');
  if (apBezero(a, b) || apBezero(b, a)) return 'hari-gabea';
  if (a.mota === b.mota && ['pc', 'switch', 'router'].includes(a.mota)) return 'gurutzatua';
  return 'zuzena';
}

function bidea(S, a, b) { // BFS over links
  const ikusia = new Set([a]), ilara = [[a]];
  while (ilara.length) {
    const p = ilara.shift(), azk = p.at(-1);
    if (azk === b) return p;
    for (const l of S.loturak) {
      const n = l.a === azk ? l.b : l.b === azk ? l.a : null;
      if (n && !ikusia.has(n)) { ikusia.add(n); ilara.push([...p, n]); }
    }
  }
  return null;
}

// Returns { ok, lerroak } in Basque. Rules ported from IGORREDES sendPingBetween, plus gateway/WiFi checks.
export function ping(S, nondikId, noraId) {
  const g = id => S.gailuak.find(d => d.id === id);
  const a = g(nondikId), b = g(noraId), huts = t => ({ ok: false, lerroak: [`❌ ${t}`] });
  if (!a || !b || a === b) return huts('Aukeratu bi gailu desberdin.');
  if (!a.k.ip || !b.k.ip) return huts(`${!a.k.ip ? a.izena : b.izena}: ez du IPrik.`);
  if (!ipZuzena(a.k.ip) || !ipZuzena(b.k.ip)) return huts('IP baten formatua ez da zuzena (adib.: 192.168.1.10).');
  if (!maskaraZuzena(a.k.mask) || !maskaraZuzena(b.k.mask)) return huts('Maskara baten formatua ez da zuzena (adib.: 255.255.255.0).');
  const bai = S.gailuak.flatMap(d => ipak(d).map(ip => [ip, d]));
  const bikoitza = bai.find(([ip, d]) => ip === b.k.ip && d !== b) ?? bai.find(([ip, d]) => ip === a.k.ip && d !== a);
  if (bikoitza) return huts(`IP bikoiztua: ${bikoitza[0]} (${bikoitza[1].izena}).`);
  const p = bidea(S, a.id, b.id);
  if (!p) return huts(`Ez dago konexio fisikorik ${a.izena} eta ${b.izena} artean.`);
  // WiFi: a client must join the SSID (and password) of the AP it hangs from.
  for (let i = 1; i < p.length; i++) {
    const l = S.loturak.find(l => (l.a === p[i - 1] && l.b === p[i]) || (l.b === p[i - 1] && l.a === p[i]));
    if (l?.mota !== 'hari-gabea') continue;
    const [x, y] = [g(p[i - 1]), g(p[i])], [ap, bez] = du(x, 'ap') ? [x, y] : [y, x];
    if (!ap.k.ssid) return huts(`${ap.izena}: ez du SSIDrik konfiguratuta.`);
    if (bez.k.ssid !== ap.k.ssid) return huts(`${bez.izena} ez dago «${ap.k.ssid}» WiFi sarera konektatuta (SSIDa begiratu).`);
    if ((ap.k.pass || '') !== (bez.k.pass || '')) return huts(`${bez.izena}: WiFi pasahitza okerra.`);
  }
  if (!azpisareBera(a.k.ip, a.k.mask, b.k.ip)) {
    // Different subnets: each end must reach its gateway router (request and reply), and the routers each other.
    const routerrak = [];
    for (const x of [a, b]) {
      if (!x.k.gw) return huts(`${x.izena}: azpisare desberdinak dira eta ez du gatewayrik.`);
      if (!azpisareBera(x.k.ip, x.k.mask, x.k.gw)) return huts(`${x.izena}: gatewaya (${x.k.gw}) ez dago bere azpisarean.`);
      const r = S.gailuak.find(d => d.mota === 'router' && ipak(d).includes(x.k.gw));
      if (!r) return huts(`${x.izena}: gatewaya (${x.k.gw}) ez da inongo routerren interfazea.`);
      if (!bidea(S, x.id, r.id)) return huts(`${x.izena}: ez dago kablerik bere gateway routerreraino (${r.izena}).`);
      routerrak.push(r);
    }
    if (!bidea(S, routerrak[0].id, routerrak[1].id)) return huts(`${routerrak[0].izena} eta ${routerrak[1].izena} ez daude lotuta.`);
  }
  if (a.k.vlan && b.k.vlan && a.k.vlan !== b.k.vlan) return huts(`VLAN desberdinak (${a.k.vlan} ≠ ${b.k.vlan}) eta ez dago VLAN arteko bideratzerik.`);
  const ms = 2 + p.length * 3;
  return { ok: true, bidea: p, lerroak: [`📡 ${a.izena} (${a.k.ip}) → ${b.izena} (${b.k.ip}), bidea: ${p.map(id => g(id).izena).join(' → ')}`,
    ...[0, 1, 2, 3].map(i => `✅ ${b.k.ip}-ren erantzuna: bytes=32 denbora=${ms + i}ms TTL=64`), '📊 4 bidalita, 4 jasota, %0 galera'] };
}

// DHCP: the first router with DHCP on that the client reaches by cable leases the lowest free .100–.199 host of its interface subnet.
// shortcut: the pool comes from the router's first configured interface; pick the interface facing the client if scenarios need several pools.
export function dhcp(S, id) {
  const g = S.gailuak.find(d => d.id === id), huts = t => ({ ok: false, lerroak: [`❌ ${t}`] });
  const r = S.gailuak.find(d => d.mota === 'router' && d.k.dhcp === 'bai' && bidea(S, id, d.id));
  if (!r) return huts('DHCPDISCOVER: ez du erantzunik. Ez dago DHCP zerbitzaria duen routerrik kablez lotuta.');
  const f = r.ifak.find(f => ipZuzena(f.ip) && maskaraZuzena(f.mask));
  if (!f) return huts(`${r.izena}: DHCPa aktibo dago baina interfazeak ez du IP/maskara zuzenik.`);
  const sarea = ipZbk(f.ip) & ipZbk(f.mask), hartuak = new Set(S.gailuak.filter(d => d !== g).flatMap(ipak));
  for (let n = 100; n < 200; n++) {
    const ip = [24, 16, 8, 0].map(b => ((sarea + n) >>> b) & 255).join('.');
    if ((n & ~ipZbk(f.mask)) !== n || hartuak.has(ip)) continue;
    Object.assign(g.k, { ip, mask: f.mask, gw: f.ip, dns: r.k.dns || f.ip });
    return { ok: true, lerroak: ['📨 DHCPDISCOVER → 📩 DHCPOFFER → 📨 DHCPREQUEST → ✅ DHCPACK', `IP: ${ip} · Maskara: ${f.mask} · Gateway: ${f.ip} · DNS: ${g.k.dns} (${r.izena})`] };
  }
  return huts(`${r.izena}: DHCP poola beteta (.100–.199).`);
}

// nslookup: the client asks its configured DNS server, which must be reachable (same rules as ping) and hold the name in its zone.
export function nslookup(S, id, izena) {
  const g = S.gailuak.find(d => d.id === id), huts = t => ({ ok: false, lerroak: [`❌ ${t}`] });
  izena = (izena ?? '').trim().toLowerCase();
  if (!izena) return huts('Idatzi izen bat (adib.: zerbitzaria.harrobia.eus).');
  if (!g?.k.dns) return huts(`${g?.izena ?? 'Gailua'}: ez du DNS zerbitzaririk konfiguratuta.`);
  const z = S.gailuak.find(d => ipak(d).includes(g.k.dns) && d.k.zona);
  if (!z) return huts(`DNS zerbitzaria (${g.k.dns}) ez da aurkitu edo ez du zonarik (zerbitzari batean idatzi «izena = IPa»).`);
  const p = ping(S, id, z.id);
  if (!p.ok) return huts(`Ezin da DNS zerbitzarira iritsi: ${p.lerroak[0].replace(/^❌ /, '')}`);
  const lerroa = z.k.zona.split('\n').map(l => l.split('=').map(x => x.trim())).find(([n]) => n.toLowerCase() === izena);
  if (!lerroa || !ipZuzena(lerroa[1])) return huts(`Zerbitzaria: ${z.izena} (${g.k.dns}) · *** ${izena}: ez da aurkitu (NXDOMAIN)`);
  return { ok: true, lerroak: [`Zerbitzaria: ${z.izena}`, `Helbidea: ${g.k.dns}`, '', `Izena: ${izena}`, `Helbidea: ${lerroa[1]}`] };
}

// Automatic check: ping every pair of IP devices. Report in Basque; ok only if every pair answers.
export function egiaztapena(S) {
  const ipdun = S.gailuak.filter(g => du(g, 'ip')), lerroak = [], txarto = [];
  ipdun.filter(g => !g.k.ip).forEach(g => txarto.push(`❌ ${g.izena}: ez du IPrik.`));
  const prest = ipdun.filter(g => g.k.ip);
  let ondo = 0, guztira = 0;
  for (let i = 0; i < prest.length; i++) for (let j = i + 1; j < prest.length; j++) {
    guztira++;
    const r = ping(S, prest[i].id, prest[j].id);
    if (r.ok) ondo++; else txarto.push(`❌ ${prest[i].izena} → ${prest[j].izena}: ${r.lerroak[0].slice(2)}`);
  }
  if (ipdun.length < 2) return { ok: false, lerroak: ['ℹ️ Gutxienez IPdun bi gailu behar dira egiaztatzeko.'] };
  lerroak.push(`🔎 Sarearen egiaztapena: ${ondo}/${guztira} bikotek ping egiten dute · ${ipdun.length} gailu IPdun`, ...txarto);
  if (!txarto.length) lerroak.push('✅ Gailu guztiek elkarri ping egiten diote.');
  return { ok: !txarto.length, lerroak };
}

const MW = 4000, MH = 2500; // world size: devices and rooms live inside it
// Untrusted JSON (own export or IGORREDES export) → clean state. Unknown types and dangling links are dropped.
export function garbitu(j) {
  const s = (v, n = 60) => String(v ?? '').slice(0, n), z = (v, max) => Math.max(0, Math.min(max, +v || 0));
  const gailuak = (j.gailuak ?? j.devices ?? []).filter(d => MOTAK[d.mota ?? d.type]).slice(0, 200);
  const ids = new Map(gailuak.map((d, i) => [String(d.id), 'g' + (i + 1)]));
  const ifak = d => (d.ifak ?? d.interfaces ?? []).slice(0, 4).map((f, i) => ({ id: s(f.id, 10) || `g0/${i}`, ip: s(f.ip, 15), mask: s(f.mask, 15) }));
  return {
    n: gailuak.length,
    gailuak: gailuak.map((d, i) => {
      const k = d.k ?? d.config ?? {}, mota = d.mota ?? d.type;
      return { id: 'g' + (i + 1), mota, izena: s(d.izena ?? d.name, 30) || MOTAK[mota][0] + (i + 1),
        x: z(d.x, MW - 100), y: z(d.y, MH - 100), fx: z(d.fx ?? d.x, MW - 100), fy: z(d.fy ?? d.y, MH - 100),
        k: { ip: s(k.ip, 15), mask: s(k.mask, 15), gw: s(k.gw ?? k.gateway, 15), dns: s(k.dns, 15), vlan: s(k.vlan, 4),
          ssid: s(k.ssid, 32), pass: s(k.pass ?? k.wifiPass, 63), band: k.band === '5' ? '5' : '2.4', dhcp: k.dhcp === 'bai' ? 'bai' : '', zona: s(k.zona, 2000) },
        ifak: mota === 'router' ? (ifak(d).length ? ifak(d) : [{ id: 'g0/0', ip: '', mask: '' }, { id: 'g0/1', ip: '', mask: '' }]) : [] };
    }),
    loturak: (j.loturak ?? j.connections ?? []).map(l => ({ a: ids.get(String(l.a ?? l.from)), b: ids.get(String(l.b ?? l.to)), mota: s(l.mota ?? l.type, 12) }))
      .filter(l => l.a && l.b && l.a !== l.b),
    zonak: (j.zonak ?? []).slice(0, 200).map((r, i) => ({ id: 'z' + (i + 1), mota: OBJEKTUAK[r.mota] ? r.mota : 'gela', izena: s(r.izena, 30),
      x: z(r.x, MW - 50), y: z(r.y, MH - 50), w: z(r.w, MW) || 400, h: z(r.h, MH) || 300 })),
    // Imported floor plan: only an inline raster image (no external URL, no SVG script), capped at ~3 MB.
    ...(/^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/.test(j.planoa?.src ?? '') && j.planoa.src.length < 3e6
      ? { planoa: { src: j.planoa.src, w: z(j.planoa.w, MW) || 1600, h: z(j.planoa.h, MH) || 900 } } : {}),
  };
}

// Physical-plan objects: [button, default w, default h, min size]. Rooms have a name; the rest are furniture/structure.
export const OBJEKTUAK = { gela: ['<img class="ik" src="irudiak/ikonoak/gela.png" alt=""> Gela', 640, 420, 150], horma: ['<img class="ik" src="irudiak/ikonoak/horma.png" alt=""> Horma', 400, 16, 10], atea: ['<img class="ik" src="irudiak/ikonoak/atea.png" alt=""> Atea', 90, 16, 10],
  mahaia: ['<img class="ik" src="irudiak/ikonoak/mahaia-obj.png" alt=""> Mahaia', 160, 80, 30], rack: ['<img class="ik" src="irudiak/ikonoak/rack.png" alt=""> Racka', 80, 120, 30] };
// Floor-plan templates: [mota, x, y, w, h, izena]. Only the plan changes; devices keep their places.
const ilara = (mota, x0, y0, n, dx, w, h, dy = 0) => Array.from({ length: n }, (_, i) => [mota, x0 + i * dx, y0 + i * dy, w, h]);
export const TXANTILOIAK = {
  ikasgela: ['🏫 Ikasgela', [['gela', 100, 100, 1800, 1100, 'Ikasgela'], ['atea', 1650, 1192, 110, 16],
    ...[0, 1, 2].flatMap(r => ilara('mahaia', 250, 450 + r * 230, 4, 380, 260, 90)), ['mahaia', 750, 200, 360, 100], ['rack', 1720, 160, 90, 140]]],
  bulegoa: ['🏢 Bulegoa', [['gela', 100, 100, 1200, 1000, 'Bulegoa'], ['gela', 1300, 100, 700, 500, 'Bilera gela'], ['gela', 1300, 600, 700, 500, 'Zerbitzariak'],
    ['atea', 500, 1092, 110, 16], ['atea', 1292, 300, 16, 110], ['atea', 1292, 800, 16, 110],
    ...ilara('mahaia', 200, 250, 3, 340, 240, 100), ...ilara('mahaia', 200, 700, 3, 340, 240, 100), ['mahaia', 1450, 260, 400, 160], ...ilara('rack', 1500, 750, 3, 140, 90, 140)]],
  cpd: ['🗄️ CPD', [['gela', 100, 100, 1600, 900, 'CPD'], ['atea', 200, 992, 110, 16], ['horma', 300, 520, 1200, 16],
    ...ilara('rack', 320, 330, 8, 150, 90, 150), ...ilara('rack', 320, 600, 8, 150, 90, 150), ['mahaia', 1500, 820, 180, 90]]],
};
export const txantiloia = izena => TXANTILOIAK[izena][1].map(([mota, x, y, w, h, izena = ''], i) => ({ id: 'z' + (i + 1), mota, izena, x, y, w, h }));

function gailuBerria(S, mota, x, y) {
  const id = 'g' + ++S.n;
  const g = { id, mota, izena: MOTAK[mota][0] + S.n, x, y, fx: x, fy: y,
    k: { ip: '', mask: du({ mota }, 'ip') ? '255.255.255.0' : '', gw: '', dns: '', vlan: '', ssid: { ap: 'MiWiFi', ap_unifi: 'UniFi' }[mota] ?? '', pass: '', band: '2.4' },
    ifak: mota === 'router' ? [{ id: 'g0/0', ip: '', mask: '255.255.255.0' }, { id: 'g0/1', ip: '', mask: '255.255.255.0' }] : [] };
  S.gailuak.push(g);
  return g;
}
export function eszenatokia(izena) {
  const [, , gailuak, loturak] = ESZENATOKIAK[izena];
  const S = { n: 0, gailuak: [], loturak: [], zonak: [] };
  gailuak.forEach(([m, x, y]) => gailuBerria(S, m, x, y));
  loturak.forEach(([i, j]) => S.loturak.push({ a: S.gailuak[i].id, b: S.gailuak[j].id, mota: loturaMota(S.gailuak[i], S.gailuak[j]) }));
  return S;
}


// ---------- Interfazea: draw.io-style workspace (full screen, pan & zoom) ----------
const KABLEA = { zuzena: ['#003082', '', 'Kable zuzena'], gurutzatua: ['#E8183A', '14 6', 'Kable gurutzatua'], 'hari-gabea': ['#1f9fc0', '4 9', 'WiFi'] };
const TALDEAK = [['Amaierako gailuak', ['pc', 'laptop', 'server', 'printer', 'smartphone', 'tablet', 'tv', 'camera', 'iptv', 'iot', 'nas']],
  ['Interkonexioa', ['router', 'switch', 'hub', 'patchpanel']], ['Haririk gabe', ['ap', 'ap_unifi']], ['Segurtasuna eta kanpoa', ['firewall', 'cloud']]];
const LAG = {
  mugitu: 'Arrastatu paletatik gailuak · Sakatu gailu bat konfiguratzeko · Arrastatu hondoa mugitzeko · Gurpila: zooma',
  fisikoa: 'Ikuspegi fisikoa: txantiloi bat kargatu edo gehitu gelak, hormak, ateak, mahaiak eta rackak; arrastatu edo handitu izkina gorriarekin',
  konektatu: 'Sakatu lehen gailua, gero bigarrena: kable mota automatikoki aukeratzen da',
  ezabatu: 'Sakatu gailu, kable edo gela bat ezabatzeko',
};

/** Renders the simulator into `el`. opts: { eszenatokia, gakoa (localStorage), atxiki(fitxategiak), izenburua, atzera(), aldatu(gakoa, json) on every change } */
export function sarea(el, { eszenatokia: esz, gakoa = 'librea', atxiki, izenburua = 'Sare-simulagailua', atzera, aldatu } = {}) {
  const gorde = `sarea-${gakoa}`;
  let S;
  try { S = garbitu(JSON.parse(localStorage.getItem(gorde))); if (!S.gailuak.length) throw 0; }
  catch { S = esz && ESZENATOKIAK[esz] ? eszenatokia(esz) : { n: 0, gailuak: [], loturak: [], zonak: [] }; }
  let modua = 'mugitu', ikuspegia = 'logikoa', hautatua = null, lotuNondik = null, esportatzen = false;
  let ik = { x: 0, y: 0, w: 1600, h: 900 }; // viewBox

  el.innerHTML = `<div class="sim">
    <div class="sim-goia">
      ${atzera ? '<button data-atzera class="sim-atzera" title="Itzuli">←</button>' : ''}
      <div class="sim-izenburua"><b>🌐 ${esc(izenburua)}</b><small data-argi></small></div>
      <div class="taldeka" role="group" aria-label="Ikuspegia">
        <button data-ik="logikoa" title="IPak, VLANak eta kableak"><img class="ik" src="irudiak/ikonoak/logikoa.png" alt=""> Logikoa</button><button data-ik="fisikoa" title="Gelak eta gailuen kokapena"><img class="ik" src="irudiak/ikonoak/fisikoa.png" alt=""> Fisikoa</button></div>
      <div class="taldeka" role="group" aria-label="Tresna">
        <button data-mo="mugitu" title="Hautatu eta mugitu (V)"><img class="ik" src="irudiak/ikonoak/hautatu.png" alt=""> Hautatu</button>
        <button data-mo="konektatu" title="Kablea jarri bi gailuren artean (C)"><img class="ik" src="irudiak/ikonoak/kableatu.png" alt=""> Kableatu</button>
        <button data-mo="ezabatu" title="Ezabatu (D)"><img class="ik" src="irudiak/ikonoak/ezabatu.png" alt=""> Ezabatu</button></div>
      <span data-fis class="taldeka" role="group" aria-label="Planoa" hidden>${Object.entries(OBJEKTUAK).map(([k, [t]]) => `<button data-obj="${k}">${t}</button>`).join('')}</span>
      <span data-fis-planoa class="taldeka" role="group" aria-label="Plano inportatua" hidden>
        <label class="botoia" title="Plano baten irudia (PNG, JPG): hormen azpian geratzen da">🗺️ Planoa inportatu<input type="file" accept="image/png,image/jpeg,image/webp" data-planoa hidden></label>
        <button data-planoa-kendu title="Kendu inportatutako planoa">✕</button></span>
      <select data-txantiloia aria-label="Plano txantiloia" hidden><option value="">📐 Txantiloia…</option>
        ${Object.entries(TXANTILOIAK).map(([k, v]) => `<option value="${k}">${v[0]}</option>`).join('')}</select>
      <select data-esz aria-label="Eszenatokia kargatu"><option value="">📂 Eszenatokia…</option>
        ${Object.entries(ESZENATOKIAK).map(([k, v]) => `<option value="${k}">${v[0]}</option>`).join('')}</select>
    </div>
    <aside class="sim-paleta" aria-label="Gailuak">${TALDEAK.map(([t, motak]) => `<h4>${t}</h4><div>${motak.map(k =>
      `<button data-gehitu="${k}" draggable="true" title="Arrastatu oihalera edo sakatu: ${MOTAK[k][0]}"><img class="ik" src="irudiak/ikonoak/${k}.png" alt="">${MOTAK[k][0]}</button>`).join('')}</div>`).join('')}</aside>
    <div class="sim-oihala" tabindex="0" aria-label="Oihala. Ezabatu: Supr; utzi: Esc">
      <svg role="img" aria-label="Sarearen diagrama" preserveAspectRatio="xMidYMid meet"></svg>
      <div class="sim-zooma"><button data-zoom="0.8" title="Txikiagotu">−</button><span data-ehuneko>100%</span><button data-zoom="1.25" title="Handiagotu">+</button><button data-egokitu title="Dena ikusi">⤢</button></div>
      <div class="sim-legenda">${Object.values(KABLEA).map(([k, m, l]) => `<span><svg width="34" height="8"><line x1="0" y1="4" x2="34" y2="4" stroke="${k}" stroke-width="3" stroke-dasharray="${m}"/></svg>${l}</span>`).join('')}</div>
    </div>
    <aside class="sim-konfig"></aside>
    <div class="sim-behea">
      <div class="sim-ping"><b><span class="anim pausa" style="background-image:url(irudiak/ikonoak/anim-ping.png)" aria-hidden="true"></span> Ping</b><select data-p1 aria-label="Nondik"></select><span>→</span><select data-p2 aria-label="Nora"></select>
        <button data-ping class="nagusia">Bidali</button><input data-ns placeholder="nslookup izena" aria-label="nslookup: izena" size="16" spellcheck="false"><button data-nslookup title="Izen bat DNS bidez ebatzi (Nondik gailutik)">nslookup</button><button data-egiaztatu title="Gailu IPdun guztien arteko ping-ak"><span class="anim pausa" style="background-image:url(irudiak/ikonoak/anim-ondo.png)" aria-hidden="true"></span> Egiaztatu sarea</button></div>
      <pre class="kontsola" aria-live="polite">Konfiguratu IPak eta probatu konexioa ping-arekin.</pre>
      <div class="sim-ekintzak">
        <button data-json title="Deskargatu JSON"><img class="ik" src="irudiak/ikonoak/deskargatu.png" alt=""> JSON</button><button data-png title="Deskargatu irudia"><img class="ik" src="irudiak/ikonoak/logoa.png" alt=""> PNG</button>
        <label class="botoia" title="Kargatu JSON bat"><img class="ik" src="irudiak/ikonoak/inportatu.png" alt=""> Inportatu<input type="file" accept=".json" data-inp hidden></label>
        <button data-garbitu title="Dena ezabatu">🧹</button>
        ${atxiki ? '<button data-atxiki class="nagusia"><img class="ik" src="irudiak/ikonoak/atxiki.png" alt=""> Atxiki entregara</button>' : ''}</div>
    </div>
  </div>`;
  const $ = s => el.querySelector(s);
  // Plays an animated icon (anim-*.png strip) twice, e.g. after a successful ping.
  const jo = s => { const a = $(s); if (a) { a.classList.remove('jo'); void a.offsetWidth; a.classList.add('jo'); } };
  const svg = $('svg'), oihala = $('.sim-oihala'), konfig = $('.sim-konfig'), kontsola = $('.kontsola');
  const gai = id => S.gailuak.find(g => g.id === id);
  const pos = g => ikuspegia === 'fisikoa' ? [g.fx, g.fy] : [g.x, g.y];
  const idatzi = (lerroak, klasea) => { kontsola.textContent = lerroak.join('\n'); kontsola.className = 'kontsola ' + (klasea ?? ''); };

  // ----- view box: pan & zoom keep the viewBox aspect equal to the element, so pointer maths stays exact
  function ikusi() {
    const r = oihala.getBoundingClientRect(), a = r.height / r.width || 0.56;
    ik.h = ik.w * a;
    svg.setAttribute('viewBox', `${ik.x} ${ik.y} ${ik.w} ${ik.h}`);
    $('[data-ehuneko]').textContent = Math.round(1600 / ik.w * 100) + '%';
  }
  function zooma(f, [cx, cy] = [ik.x + ik.w / 2, ik.y + ik.h / 2]) {
    const w = Math.max(300, Math.min(MW * 1.5, ik.w * f)), k = w / ik.w;
    ik = { x: cx - (cx - ik.x) * k, y: cy - (cy - ik.y) * k, w, h: ik.h * k };
    ikusi();
  }
  function muga(marjina = 120) { // bounding box of what the current view shows
    const xs = [], ys = [];
    S.gailuak.forEach(g => { const [x, y] = pos(g); xs.push(x - 80, x + 80); ys.push(y - 70, y + 135); });
    if (ikuspegia === 'fisikoa') S.zonak.forEach(z => { xs.push(z.x, z.x + z.w); ys.push(z.y, z.y + z.h); });
    if (ikuspegia === 'fisikoa' && S.planoa) { xs.push(0, S.planoa.w); ys.push(0, S.planoa.h); }
    if (!xs.length) return { x: 0, y: 0, w: 1600, h: 900 };
    const x = Math.min(...xs) - marjina, y = Math.min(...ys) - marjina;
    return { x, y, w: Math.max(...xs) + marjina - x, h: Math.max(...ys) + marjina - y };
  }
  function egokitu() {
    const b = muga(), r = oihala.getBoundingClientRect(), a = r.height / r.width || 0.56;
    const w = Math.max(b.w, b.h / a);
    ik = { x: b.x - (w - b.w) / 2, y: b.y - (w * a - b.h) / 2, w, h: w * a };
    ikusi();
  }

  function marraztu() {
    const json = JSON.stringify(S);
    if (json !== localStorage.getItem(gorde)) { localStorage.setItem(gorde, json); aldatu?.(gorde, json); }
    const fis = ikuspegia === 'fisikoa';
    svg.innerHTML = `<defs>
        <pattern id="sareta-t" width="25" height="25" patternUnits="userSpaceOnUse"><path d="M25 0H0V25" fill="none" stroke="${fis ? '#ece6da' : '#e6edf5'}" stroke-width="1"/></pattern>
        <pattern id="sareta" width="125" height="125" patternUnits="userSpaceOnUse"><rect width="125" height="125" fill="url(#sareta-t)"/><path d="M125 0H0V125" fill="none" stroke="${fis ? '#ddd3c2' : '#d3deeb'}" stroke-width="1.5"/></pattern>
        <filter id="itzala" x="-20%" y="-20%" width="140%" height="150%"><feDropShadow dx="0" dy="5" stdDeviation="7" flood-color="#0f1e3d" flood-opacity=".16"/></filter></defs>
      <rect data-hondoa x="-20000" y="-20000" width="40000" height="40000" fill="${fis ? '#faf7f1' : '#f8fbfe'}"/>
      <rect data-hondoa x="-20000" y="-20000" width="40000" height="40000" fill="url(#sareta)"/>
      ${fis && S.planoa ? `<image href="${S.planoa.src}" x="0" y="0" width="${S.planoa.w}" height="${S.planoa.h}" opacity=".9"/>` : ''}
      ${fis ? [...S.zonak].sort((a, b) => (b.mota === 'gela') - (a.mota === 'gela')).map(z => `<g data-z="${z.id}" style="cursor:move">${objektua(z)}
        ${esportatzen ? '' : `<rect data-tamaina="${z.id}" x="${z.x + z.w - 18}" y="${z.y + z.h - 18}" width="18" height="18" rx="4" fill="#E8183A" style="cursor:nwse-resize"/>`}</g>`).join('') : ''}
      ${S.loturak.map((l, i) => {
        const [a, b] = [gai(l.a), gai(l.b)], [ax, ay] = pos(a), [bx, by] = pos(b), [kol, marra] = KABLEA[l.mota] ?? KABLEA.zuzena;
        return `<g data-l="${i}" style="cursor:${modua === 'ezabatu' ? 'pointer' : 'default'}"><line x1="${ax}" y1="${ay}" x2="${bx}" y2="${by}" stroke="transparent" stroke-width="26"/>
          <line x1="${ax}" y1="${ay}" x2="${bx}" y2="${by}" stroke="${kol}" stroke-width="5" stroke-linecap="round" stroke-dasharray="${marra}"/></g>`;
      }).join('')}
      ${S.gailuak.map(g => {
        const [x, y] = pos(g), hau = !esportatzen && (g.id === hautatua || g.id === lotuNondik), ip = ipak(g).join(' · ');
        return `<g data-g="${g.id}" style="cursor:${modua === 'mugitu' ? 'grab' : 'pointer'}">
          ${hau ? `<rect x="${x - 84}" y="${y - 70}" width="168" height="140" rx="30" fill="none" stroke="#E8183A" stroke-width="5" stroke-dasharray="${g.id === lotuNondik ? '12 8' : ''}"/>` : ''}
          <rect x="${x - 72}" y="${y - 58}" width="144" height="116" rx="24" fill="#fff" stroke="${hau ? '#E8183A' : '#c9d6e8'}" stroke-width="2.5" filter="url(#itzala)"/>
          <rect x="${x - 72}" y="${y - 58}" width="144" height="10" rx="5" fill="${MOTAK[g.mota][2].includes('ip') ? '#003082' : MOTAK[g.mota][2].includes('ap') ? '#1f9fc0' : '#E8183A'}"/>
          <image href="${ikonoDatua[g.mota] ?? `irudiak/ikonoak/${g.mota}.png`}" x="${x - 36}" y="${y - 40}" width="72" height="72" style="image-rendering:pixelated"/>
          <text x="${x}" y="${y + 94}" text-anchor="middle" font-family="Segoe UI,system-ui,sans-serif" font-size="27" font-weight="700" fill="#0f1e3d" paint-order="stroke" stroke="#fff" stroke-width="6">${esc(g.izena)}</text>
          ${!fis && ip ? `<text x="${x}" y="${y + 125}" text-anchor="middle" font-family="Cascadia Mono,Consolas,monospace" font-size="22" fill="#003082" paint-order="stroke" stroke="#fff" stroke-width="6">${esc(ip)}${g.k.vlan ? ' · VLAN ' + esc(g.k.vlan) : ''}</text>` : ''}</g>`;
      }).join('')}
      ${S.gailuak.length ? '' : `<text x="800" y="430" text-anchor="middle" font-family="Segoe UI,system-ui,sans-serif" font-size="34" fill="#8a9ab3">⬅ Arrastatu gailuak paletatik edo kargatu eszenatoki bat</text>`}`;
    const aukerak = S.gailuak.filter(g => du(g, 'ip')).map(g => `<option value="${g.id}">${esc(g.izena)}</option>`).join('');
    for (const s of [$('[data-p1]'), $('[data-p2]')]) { const v = s.value; s.innerHTML = aukerak; if (gai(v)) s.value = v; }
    if (!$('[data-p2]').value || $('[data-p2]').value === $('[data-p1]').value) $('[data-p2]').selectedIndex = 1;
    el.querySelectorAll('[data-ik]').forEach(b => b.setAttribute('aria-pressed', b.dataset.ik === ikuspegia));
    el.querySelectorAll('[data-mo]').forEach(b => b.setAttribute('aria-pressed', b.dataset.mo === modua));
    $('[data-fis]').hidden = $('[data-txantiloia]').hidden = $('[data-fis-planoa]').hidden = !fis;
    $('[data-planoa-kendu]').hidden = !S.planoa;
    oihala.dataset.modua = modua;
    $('[data-argi]').textContent = lotuNondik ? `${gai(lotuNondik)?.izena}: orain sakatu beste gailua` : modua === 'mugitu' && fis ? LAG.fisikoa : LAG[modua];
  }

  // SVG of one plan object (rooms first, so furniture is drawn on top).
  function objektua(z) {
    const { x, y, w, h } = z, txt = (t, tx, ty, kol = '#fff', tam = 25) => `<text x="${tx}" y="${ty}" font-family="Segoe UI,system-ui,sans-serif" font-size="${tam}" font-weight="700" fill="${kol}">${t}</text>`;
    if (z.mota === 'horma') return `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#4a5263"/>`;
    if (z.mota === 'atea') { const r = Math.max(w, h); // door: gap in the wall plus its swing
      return `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#fff" stroke="#8a5a2b" stroke-width="3"/>
        <path d="${w >= h ? `M${x} ${y} L${x + r} ${y} A${r} ${r} 0 0 0 ${x} ${y - r} Z` : `M${x} ${y} L${x} ${y + r} A${r} ${r} 0 0 1 ${x - r} ${y} Z`}" fill="#8a5a2b" fill-opacity=".12" stroke="#8a5a2b" stroke-width="2" stroke-dasharray="6 5"/>`; }
    if (z.mota === 'mahaia') return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="8" fill="#e3c39d" stroke="#8a5a2b" stroke-width="3"/>`;
    if (z.mota === 'rack') return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="4" fill="#2b2f3a" stroke="#111" stroke-width="2"/>
      ${Array.from({ length: Math.max(0, Math.floor(h / 22) - 1) }, (_, i) => `<line x1="${x + 8}" x2="${x + w - 8}" y1="${y + 18 + i * 22}" y2="${y + 18 + i * 22}" stroke="#7bd88f" stroke-width="3"/>`).join('')}`;
    return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="10" fill="#98D8E8" fill-opacity=".16" stroke="#003082" stroke-width="5"/>
      <rect x="${x}" y="${y}" width="${Math.min(w, 30 + z.izena.length * 17)}" height="46" rx="10" fill="#003082"/>${txt(esc(z.izena), x + 16, y + 31)}`;
  }
  // Successful ping: a packet travels the cable path, hop by hop.
  function animatu(bidea) {
    const pt = bidea.map(id => pos(gai(id))), c = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
    Object.entries({ r: 16, fill: '#E8183A', stroke: '#fff', 'stroke-width': 5 }).forEach(([k, v]) => c.setAttribute(k, v));
    svg.append(c);
    const t0 = performance.now(), PAUSOA = 450;
    (function urratsa(t) {
      const k = Math.max(0, t - t0) / PAUSOA, i = Math.floor(k); // a frame's timestamp can precede t0
      if (i >= pt.length - 1 || !c.isConnected) return c.remove();
      const f = k - i, [[ax, ay], [bx, by]] = [pt[i], pt[i + 1]];
      c.setAttribute('cx', ax + (bx - ax) * f); c.setAttribute('cy', ay + (by - ay) * f);
      requestAnimationFrame(urratsa);
    })(t0);
  }

  function konfigMarraztu() {
    const g = gai(hautatua);
    if (!g) {
      const kop = S.gailuak.length, ipdun = S.gailuak.filter(d => ipak(d).length).length;
      konfig.innerHTML = `<h3>Propietateak</h3><p class="laguntza">Hautatu gailu bat bere konfigurazioa ikusteko.</p>
        <dl class="sim-laburpena"><dt>Gailuak</dt><dd>${kop}</dd><dt>IPdunak</dt><dd>${ipdun}</dd><dt>Kableak</dt><dd>${S.loturak.length}</dd><dt>Gelak</dt><dd>${S.zonak.length}</dd></dl>`;
      return;
    }
    const sar = (k, l, ph = '') => `<label>${l}<input data-k="${k}" value="${esc(g.k[k])}" placeholder="${ph}" autocomplete="off" spellcheck="false"></label>`;
    const ap = du(g, 'ap'), hari = du(g, 'hari');
    konfig.innerHTML = `<h3><img class="ik" src="irudiak/ikonoak/${g.mota}.png" alt=""> ${esc(MOTAK[g.mota][0])}</h3>
      <label>Izena<input data-izena value="${esc(g.izena)}" maxlength="30"></label>
      ${du(g, 'ip') ? `<h4>IPv4</h4>${sar('ip', 'IP helbidea', '192.168.1.10')}<small data-ipmez></small>${sar('mask', 'Maskara', '255.255.255.0')}
        ${sar('gw', 'Gateway (atebidea)', '192.168.1.1')}${sar('dns', 'DNS', '8.8.8.8')}${sar('vlan', 'VLAN', '10')}
        ${g.mota !== 'firewall' ? '<button data-dhcp title="IPa routerraren DHCPtik">🔄 IPa DHCP bidez lortu</button>' : ''}
        ${g.mota === 'server' ? `<h4>DNS zerbitzaria</h4><label>Zona (lerro bakoitzean «izena = IPa»)<textarea data-k="zona" rows="4" spellcheck="false" placeholder="zerbitzaria.harrobia.eus = 192.168.1.10">${esc(g.k.zona ?? '')}</textarea></label>` : ''}` : ''}
      ${g.mota === 'router' ? '<h4>Interfazeak</h4>' + g.ifak.map((f, i) => `<fieldset><legend>${esc(f.id)}</legend>
        <label>IP<input data-if="${i}" data-ifk="ip" value="${esc(f.ip)}" placeholder="192.168.1.1" spellcheck="false"></label>
        <label>Maskara<input data-if="${i}" data-ifk="mask" value="${esc(f.mask)}" spellcheck="false"></label></fieldset>`).join('')
        + `<h4>DHCP</h4><label class="aukera"><input type="checkbox" data-dhcpzerb ${g.k.dhcp === 'bai' ? 'checked' : ''}> DHCP zerbitzaria (.100–.199)</label>${sar('dns', 'Bezeroei emango zaien DNSa', '192.168.1.10')}` : ''}
      ${ap ? `<h4>WiFi</h4>${sar('ssid', 'SSID (WiFi izena)')}${sar('pass', 'Pasahitza')}
        <label>Banda<select data-k="band"><option value="2.4">2.4 GHz</option><option value="5">5 GHz</option></select></label>` : ''}
      ${hari && !ap ? `<h4>WiFi</h4>${sar('ssid', 'Konektatutako SSIDa')}${sar('pass', 'Pasahitza')}` : ''}
      ${!du(g, 'ip') && g.mota !== 'router' && !ap ? '<p class="laguntza">Gailu honek ez du IP konfiguraziorik behar (2. geruza edo kanpoko sarea).</p>' : ''}
      <p class="laguntza">🔌 ${S.loturak.filter(l => l.a === g.id || l.b === g.id).length} kable</p>
      <button data-kendu><img class="ik" src="irudiak/ikonoak/ezabatu.png" alt=""> Ezabatu gailua</button>`;
    const band = konfig.querySelector('select[data-k="band"]'); if (band) band.value = g.k.band;
    egiaztatu(g);
  }
  function egiaztatu(g) {
    const m = konfig.querySelector('[data-ipmez]');
    if (!m) return;
    const bik = g.k.ip && S.gailuak.find(d => d !== g && ipak(d).includes(g.k.ip));
    [m.textContent, m.className] = !g.k.ip ? ['', ''] : !ipZuzena(g.k.ip) ? ['❌ IP formatua okerra', 'txarto']
      : bik ? [`❌ IP bikoiztua (${bik.izena})`, 'txarto'] : ['✅ IP zuzena eta bakarra', 'ondo'];
  }
  const hautatu = id => { hautatua = id; konfigMarraztu(); marraztu(); };

  konfig.oninput = ev => {
    const g = gai(hautatua), t = ev.target;
    if (!g) return;
    if ('dhcpzerb' in t.dataset) g.k.dhcp = t.checked ? 'bai' : '';
    else if (t.dataset.k) g.k[t.dataset.k] = t.dataset.k === 'zona' ? t.value : t.value.trim();
    else if (t.dataset.if) g.ifak[t.dataset.if][t.dataset.ifk] = t.value.trim();
    else if ('izena' in t.dataset) g.izena = t.value.slice(0, 30) || MOTAK[g.mota][0];
    egiaztatu(g); marraztu();
  };
  konfig.onclick = ev => {
    if (ev.target.closest('[data-kendu]')) kendu(hautatua);
    if (ev.target.closest('[data-dhcp]')) { const r = dhcp(S, hautatua); idatzi(r.lerroak, r.ok ? 'ondo' : 'txarto'); if (r.ok) { konfigMarraztu(); marraztu(); } }
  };
  function kendu(id) {
    S.gailuak = S.gailuak.filter(g => g.id !== id);
    S.loturak = S.loturak.filter(l => l.a !== id && l.b !== id);
    if (hautatua === id) hautatua = null;
    marraztu(); konfigMarraztu();
  }
  function gehitu(mota, x, y) {
    const g = gailuBerria(S, mota, Math.round(x), Math.round(y));
    modua = 'mugitu'; hautatu(g.id);
  }

  // ----- pointer: drag devices/rooms, pan on background, click to connect/delete
  const puntua = ev => { const p = new DOMPoint(ev.clientX, ev.clientY).matrixTransform(svg.getScreenCTM().inverse()); return [p.x, p.y]; };
  let arrastaka = null;
  svg.onpointerdown = ev => {
    oihala.focus({ preventScroll: true });
    const gEl = ev.target.closest('[data-g]'), lEl = ev.target.closest('[data-l]'), zEl = ev.target.closest('[data-z]');
    if (ev.button === 1 || (!gEl && !lEl && !zEl) || (modua !== 'mugitu' && !gEl && !lEl && !(modua === 'ezabatu' && zEl))) {
      arrastaka = { pan: true, cx: ev.clientX, cy: ev.clientY, x: ik.x, y: ik.y, mugitu: false };
      return svg.setPointerCapture(ev.pointerId);
    }
    if (modua === 'ezabatu') {
      if (gEl) kendu(gEl.dataset.g);
      else if (lEl) { S.loturak.splice(+lEl.dataset.l, 1); marraztu(); konfigMarraztu(); }
      else if (zEl) { S.zonak = S.zonak.filter(z => z.id !== zEl.dataset.z); marraztu(); }
      return;
    }
    if (modua === 'konektatu') {
      if (!gEl) return;
      const id = gEl.dataset.g;
      if (!lotuNondik) lotuNondik = id;
      else if (lotuNondik !== id) {
        if (S.loturak.some(l => (l.a === lotuNondik && l.b === id) || (l.b === lotuNondik && l.a === id))) idatzi(['ℹ️ Gailu horiek lotuta daude dagoeneko.']);
        else { const mota = loturaMota(gai(lotuNondik), gai(id)); S.loturak.push({ a: lotuNondik, b: id, mota });
          idatzi([`🔌 ${gai(lotuNondik).izena} ↔ ${gai(id).izena}: ${KABLEA[mota][2].toLowerCase()}.`]); }
        lotuNondik = null;
      }
      return marraztu();
    }
    const [px, py] = puntua(ev), tam = ev.target.dataset.tamaina;
    if (gEl) {
      const g = gai(gEl.dataset.g), [x, y] = pos(g);
      arrastaka = { g, dx: px - x, dy: py - y };
      if (hautatua !== g.id) hautatu(g.id);
    } else if (zEl) {
      const z = S.zonak.find(z => z.id === zEl.dataset.z);
      arrastaka = tam ? { z, tamaina: true, dx: px - z.w, dy: py - z.h } : { z, dx: px - z.x, dy: py - z.y };
    } else return;
    svg.setPointerCapture(ev.pointerId);
  };
  svg.onpointermove = ev => {
    if (!arrastaka) return;
    if (arrastaka.pan) {
      const k = ik.w / oihala.clientWidth, dx = ev.clientX - arrastaka.cx, dy = ev.clientY - arrastaka.cy;
      if (Math.abs(dx) + Math.abs(dy) > 3) arrastaka.mugitu = true;
      ik.x = arrastaka.x - dx * k; ik.y = arrastaka.y - dy * k; return ikusi();
    }
    const [px, py] = puntua(ev), { g, z, dx, dy } = arrastaka, mugatu = (v, max) => Math.max(0, Math.min(max, Math.round(v / 5) * 5));
    if (g) { const [x, y] = [mugatu(px - dx, MW - 100), mugatu(py - dy, MH - 100)];
      if (ikuspegia === 'fisikoa') [g.fx, g.fy] = [x, y]; else [g.x, g.y] = [x, y]; }
    else if (arrastaka.tamaina) { const min = OBJEKTUAK[z.mota]?.[3] ?? 150; [z.w, z.h] = [Math.max(min, mugatu(px - dx, MW)), Math.max(min, mugatu(py - dy, MH))]; }
    else [z.x, z.y] = [mugatu(px - dx, MW - 50), mugatu(py - dy, MH - 50)];
    marraztu();
  };
  svg.onpointerup = () => {
    if (arrastaka?.pan && !arrastaka.mugitu && (hautatua || lotuNondik)) { hautatua = lotuNondik = null; marraztu(); konfigMarraztu(); }
    arrastaka = null;
  };
  svg.addEventListener('wheel', ev => { ev.preventDefault(); zooma(ev.deltaY > 0 ? 1.12 : 1 / 1.12, puntua(ev)); }, { passive: false });
  // Drag from the palette and drop where you want it.
  el.querySelector('.sim-paleta').ondragstart = ev => ev.dataTransfer.setData('text/plain', ev.target.closest('[data-gehitu]')?.dataset.gehitu ?? '');
  svg.ondragover = ev => ev.preventDefault();
  svg.ondrop = ev => { ev.preventDefault(); const m = ev.dataTransfer.getData('text/plain'); if (MOTAK[m]) gehitu(m, ...puntua(ev)); };
  el.querySelector('.sim-paleta').onclick = ev => {
    const b = ev.target.closest('[data-gehitu]');
    if (b) gehitu(b.dataset.gehitu, ik.x + ik.w / 2 + (S.n % 5) * 30 - 60, ik.y + ik.h / 2 + (S.n % 3) * 30 - 30);
  };
  oihala.onkeydown = ev => {
    if (ev.target.closest('input, select, textarea')) return;
    if ((ev.key === 'Delete' || ev.key === 'Backspace') && hautatua) { ev.preventDefault(); kendu(hautatua); }
    else if (ev.key === 'Escape') { lotuNondik = hautatua = null; marraztu(); konfigMarraztu(); }
    else if (ev.key === '+' || ev.key === '-') zooma(ev.key === '+' ? 0.8 : 1.25);
    else if ('vcd'.includes(ev.key.toLowerCase()) && ev.key.length === 1) { modua = { v: 'mugitu', c: 'konektatu', d: 'ezabatu' }[ev.key.toLowerCase()]; lotuNondik = null; marraztu(); }
  };

  el.querySelector('.sim').onclick = async ev => {
    const b = ev.target.closest('button');
    if (!b || b.closest('.sim-paleta, .sim-konfig')) return;
    const d = b.dataset;
    if ('atzera' in d) return atzera();
    if (d.ik) { ikuspegia = d.ik; marraztu(); return egokitu(); }
    if (d.mo) { modua = d.mo; lotuNondik = null; return marraztu(); }
    if (d.zoom) return zooma(+d.zoom);
    if ('egokitu' in d) return egokitu();
    if (d.obj) {
      const izena = d.obj === 'gela' ? prompt('Gelaren izena (adib.: Bulegoa, Zerbitzari gela):') : '';
      if (izena === null || (d.obj === 'gela' && !izena.trim())) return;
      const [, w, h] = OBJEKTUAK[d.obj];
      S.zonak.push({ id: 'z' + Date.now(), mota: d.obj, izena: izena.slice(0, 30), x: Math.round(ik.x + ik.w * .3), y: Math.round(ik.y + ik.h * .3), w, h }); marraztu();
    }
    if ('ping' in d) { const r = ping(S, $('[data-p1]').value, $('[data-p2]').value); idatzi(r.lerroak, r.ok ? 'ondo' : 'txarto'); if (r.ok) { animatu(r.bidea); jo('.sim-ping b .anim'); } el.dispatchEvent(new CustomEvent('ping', { bubbles: true, detail: r })); }
    if ('nslookup' in d) { const r = nslookup(S, $('[data-p1]').value, $('[data-ns]').value); idatzi(r.lerroak, r.ok ? 'ondo' : 'txarto'); }
    if ('egiaztatu' in d) { const r = egiaztapena(S); idatzi(r.lerroak, r.ok ? 'ondo' : 'txarto'); if (r.ok) jo('[data-egiaztatu] .anim'); el.dispatchEvent(new CustomEvent('ping', { bubbles: true, detail: r })); }
    if ('planoaKendu' in d && confirm('Inportatutako planoa kendu?')) { delete S.planoa; marraztu(); }
    if ('garbitu' in d && confirm('Diagrama osoa ezabatu?')) { S = { n: 0, gailuak: [], loturak: [], zonak: [] }; hautatua = null; marraztu(); konfigMarraztu(); }
    if ('json' in d) deskargatu(jsonBlob(), 'sarea.json');
    if ('png' in d) deskargatu(await pngBlob(), `sarea-${ikuspegia}.png`);
    if ('atxiki' in d) {
      const lehen = ikuspegia; // attach both views, so the teacher sees logical (IPs) and physical (rooms)
      ikuspegia = 'logikoa'; const logikoa = await pngBlob();
      ikuspegia = 'fisikoa'; const fisikoa = await pngBlob();
      ikuspegia = lehen; marraztu();
      await atxiki([['sarea.json', jsonBlob()], ['sarea-logikoa.png', logikoa], ['sarea-fisikoa.png', fisikoa],
        ['sarea-egiaztapena.txt', new Blob([egiaztapena(S).lerroak.join('\n')], { type: 'text/plain;charset=utf-8' })]]);
    }
  };
  $('[data-esz]').onchange = ev => {
    const k = ev.target.value; ev.target.value = '';
    if (!k || (S.gailuak.length && !confirm('Eszenatokia kargatu? Oraingo diagrama ordezkatuko da.'))) return;
    S = eszenatokia(k); hautatua = null; marraztu(); konfigMarraztu(); egokitu(); idatzi([`${ESZENATOKIAK[k][0]}: ${ESZENATOKIAK[k][1]}`]);
  };
  $('[data-txantiloia]').onchange = ev => {
    const k = ev.target.value; ev.target.value = '';
    if (!k || (S.zonak.length && !confirm('Txantiloia kargatu? Oraingo gelak, hormak eta altzariak ordezkatuko dira (gailuak ez).'))) return;
    S.zonak = txantiloia(k); marraztu(); egokitu(); idatzi([`📐 ${TXANTILOIAK[k][0]} kargatuta. Mugitu gailuak gelaren barrura.`]);
  };
  // Floor plan image → shrunk JPEG inside the work (it travels with JSON export and cloud save).
  // shortcut: one raster image, no PDF (export the PDF page as PNG first); add pdf.js if teachers need PDFs often.
  $('[data-planoa]').onchange = async ev => {
    const f = ev.target.files[0]; ev.target.value = '';
    if (!f) return;
    try {
      const irudia = await createImageBitmap(f), k = Math.min(1, 1800 / Math.max(irudia.width, irudia.height));
      const c = Object.assign(document.createElement('canvas'), { width: Math.round(irudia.width * k), height: Math.round(irudia.height * k) });
      const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(irudia, 0, 0, c.width, c.height);
      const e = Math.min((MW - 400) / c.width, (MH - 300) / c.height); // fill most of the world, keep proportions
      S.planoa = { src: c.toDataURL('image/jpeg', .8), w: Math.round(c.width * e), h: Math.round(c.height * e) };
      marraztu(); egokitu(); idatzi([`🗺️ Planoa inportatuta (${f.name}). Gehitu hormak, ateak eta mahaiak gainean, eta kokatu gailuak.`]);
    } catch { idatzi(['❌ Ezin izan da irudia irakurri (PNG edo JPG behar da).'], 'txarto'); }
  };
  $('[data-inp]').onchange = async ev => {
    try { S = garbitu(JSON.parse(await ev.target.files[0].text())); hautatua = null; marraztu(); konfigMarraztu(); egokitu(); idatzi([`⬆️ ${S.gailuak.length} gailu inportatuta.`]); }
    catch { idatzi(['❌ JSON fitxategia ez da zuzena.'], 'txarto'); }
    ev.target.value = '';
  };

  const jsonBlob = () => new Blob([JSON.stringify({ tresna: 'matxura-sarea', bertsioa: 1, ...S }, null, 2)], { type: 'application/json' });
  // Picture of the current view, cropped to its content, without selection or handles.
  async function pngBlob() {
    await ikonoakKargatu(); // the PNG is drawn from an SVG data URL, which can't fetch external images
    esportatzen = true; marraztu();
    const b = muga(80), eskala = Math.min(2, 2400 / Math.max(b.w, b.h)), W = Math.round(b.w * eskala), H = Math.round(b.h * eskala);
    const xml = new XMLSerializer().serializeToString(svg)
      .replace(/viewBox="[^"]*"/, `viewBox="${b.x} ${b.y} ${b.w} ${b.h}" width="${W}" height="${H}"`);
    esportatzen = false; marraztu();
    const irudia = new Image();
    irudia.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(xml);
    await irudia.decode();
    const c = Object.assign(document.createElement('canvas'), { width: W, height: H });
    c.getContext('2d').drawImage(irudia, 0, 0, W, H);
    return new Promise(r => c.toBlob(r, 'image/png'));
  }

  marraztu(); konfigMarraztu();
  // Full-screen below the app header (whose height changes with wrapping nav).
  const goia = () => { $('.sim').style.top = (document.querySelector('body > header')?.getBoundingClientRect().bottom ?? 0) + 4 + 'px'; };
  goia(); new ResizeObserver(() => { goia(); ikusi(); }).observe(oihala);
  requestAnimationFrame(egokitu);
  if (esz && ESZENATOKIAK[esz] && !localStorage.getItem(gorde + '-ikusia')) {
    idatzi([`${ESZENATOKIAK[esz][0]}: ${ESZENATOKIAK[esz][1]}`]); localStorage.setItem(gorde + '-ikusia', '1');
  }
}
