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
  return { ok: true, lerroak: [`📡 ${a.izena} (${a.k.ip}) → ${b.izena} (${b.k.ip}), bidea: ${p.map(id => g(id).izena).join(' → ')}`,
    ...[0, 1, 2, 3].map(i => `✅ ${b.k.ip}-ren erantzuna: bytes=32 denbora=${ms + i}ms TTL=64`), '📊 4 bidalita, 4 jasota, %0 galera'] };
}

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
        x: z(d.x, 1700), y: z(d.y, 920), fx: z(d.fx ?? d.x, 1700), fy: z(d.fy ?? d.y, 920),
        k: { ip: s(k.ip, 15), mask: s(k.mask, 15), gw: s(k.gw ?? k.gateway, 15), dns: s(k.dns, 15), vlan: s(k.vlan, 4),
          ssid: s(k.ssid, 32), pass: s(k.pass ?? k.wifiPass, 63), band: k.band === '5' ? '5' : '2.4' },
        ifak: mota === 'router' ? (ifak(d).length ? ifak(d) : [{ id: 'g0/0', ip: '', mask: '' }, { id: 'g0/1', ip: '', mask: '' }]) : [] };
    }),
    loturak: (j.loturak ?? j.connections ?? []).map(l => ({ a: ids.get(String(l.a ?? l.from)), b: ids.get(String(l.b ?? l.to)), mota: s(l.mota ?? l.type, 12) }))
      .filter(l => l.a && l.b && l.a !== l.b),
    zonak: (j.zonak ?? []).slice(0, 50).map((r, i) => ({ id: 'z' + (i + 1), izena: s(r.izena, 30), x: z(r.x, 1750), y: z(r.y, 950), w: z(r.w, 1800) || 400, h: z(r.h, 1000) || 300 })),
  };
}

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

// ---------- Interfazea ----------
const W = 1800, H = 1000;
const KABLEA = { zuzena: ['#003082', ''], gurutzatua: ['#E8183A', '14 6'], 'hari-gabea': ['#2a9fbc', '4 8'] };

/** Renders the simulator into `el`. opts: { eszenatokia, gakoa (localStorage), atxiki(izena, blob) } */
export function sarea(el, { eszenatokia: esz, gakoa = 'librea', atxiki } = {}) {
  const gorde = `sarea-${gakoa}`;
  let S;
  try { S = garbitu(JSON.parse(localStorage.getItem(gorde))); if (!S.gailuak.length) throw 0; }
  catch { S = esz && ESZENATOKIAK[esz] ? eszenatokia(esz) : { n: 0, gailuak: [], loturak: [], zonak: [] }; }
  let modua = 'mugitu', ikuspegia = 'logikoa', hautatua = null, lotuNondik = null, esportatzen = false;

  el.innerHTML = `<div class="sarea">
    <div class="sarea-barra">
      <div class="taldeka" role="group" aria-label="Ikuspegia">
        <button data-ik="logikoa" class="aukera">🧠 Logikoa</button><button data-ik="fisikoa" class="aukera">🏗️ Fisikoa</button></div>
      <div class="taldeka" role="group" aria-label="Modua">
        <button data-mo="mugitu" class="aukera" title="Gailuak arrastatu eta hautatu">✋ Mugitu</button>
        <button data-mo="konektatu" class="aukera" title="Sakatu bi gailu kablea jartzeko">🔌 Konektatu</button>
        <button data-mo="ezabatu" class="aukera" title="Sakatu gailu edo kable bat ezabatzeko">🗑️ Ezabatu</button></div>
      <button data-zona hidden>▭ Gela gehitu</button>
      <select data-esz aria-label="Eszenatokia kargatu"><option value="">📂 Eszenatokia…</option>
        ${Object.entries(ESZENATOKIAK).map(([k, v]) => `<option value="${k}">${v[0]}</option>`).join('')}</select>
      <span class="tartea"></span>
      <button data-json>⬇️ JSON</button><button data-png>🖼️ PNG</button>
      <label class="botoia">⬆️ Inportatu<input type="file" accept=".json" data-inp hidden></label>
      <button data-garbitu>🧹 Hustu</button>
      ${atxiki ? '<button data-atxiki class="nagusia">📎 Atxiki entregara</button>' : ''}
    </div>
    <p class="laguntza" data-argi></p>
    <div class="sarea-gorputza">
      <div class="paleta" aria-label="Gailuak">${Object.entries(MOTAK).map(([k, [l, i]]) =>
        `<button data-gehitu="${k}" title="Gehitu: ${l}"><span>${i}</span>${l}</button>`).join('')}</div>
      <svg class="oihala" viewBox="0 0 ${W} ${H}" role="img" aria-label="Sarearen diagrama"></svg>
      <aside class="konfig"></aside>
    </div>
    <div class="ping txartela"><b>📡 Ping</b>
      <select data-p1 aria-label="Nondik"></select> → <select data-p2 aria-label="Nora"></select>
      <button data-ping class="nagusia">Bidali</button>
      <pre class="kontsola" aria-live="polite">Konfiguratu IPak eta probatu konexioa ping-arekin.</pre></div>
  </div>`;
  const svg = el.querySelector('svg'), konfig = el.querySelector('.konfig'), kontsola = el.querySelector('.kontsola');
  const $ = s => el.querySelector(s);
  const gai = id => S.gailuak.find(g => g.id === id);
  const pos = g => ikuspegia === 'fisikoa' ? [g.fx, g.fy] : [g.x, g.y];
  const idatzi = (lerroak, klasea) => { kontsola.textContent = lerroak.join('\n'); kontsola.className = 'kontsola ' + (klasea ?? ''); };

  function marraztu() {
    localStorage.setItem(gorde, JSON.stringify(S));
    const fis = ikuspegia === 'fisikoa';
    svg.innerHTML = `<rect width="${W}" height="${H}" fill="${fis ? '#f7f4ee' : '#f5f8fc'}"/>
      <defs><pattern id="sareta" width="50" height="50" patternUnits="userSpaceOnUse"><path d="M50 0H0V50" fill="none" stroke="#dfe6f0" stroke-width="1"/></pattern></defs>
      <rect width="${W}" height="${H}" fill="url(#sareta)"/>
      ${fis ? S.zonak.map(z => `<g data-z="${z.id}" style="cursor:move">
        <rect x="${z.x}" y="${z.y}" width="${z.w}" height="${z.h}" rx="6" fill="#98D8E8" fill-opacity=".18" stroke="#003082" stroke-width="4"/>
        <text x="${z.x + 14}" y="${z.y + 34}" font-family="system-ui,sans-serif" font-size="26" font-weight="700" fill="#003082">${esc(z.izena)}</text>
        ${esportatzen ? '' : `<rect data-tamaina="${z.id}" x="${z.x + z.w - 22}" y="${z.y + z.h - 22}" width="22" height="22" fill="#003082" style="cursor:nwse-resize"/>`}</g>`).join('') : ''}
      ${S.loturak.map((l, i) => {
        const [a, b] = [gai(l.a), gai(l.b)], [ax, ay] = pos(a), [bx, by] = pos(b), [kol, marra] = KABLEA[l.mota] ?? KABLEA.zuzena;
        return `<g data-l="${i}"><line x1="${ax}" y1="${ay}" x2="${bx}" y2="${by}" stroke="transparent" stroke-width="24"/>
          <line x1="${ax}" y1="${ay}" x2="${bx}" y2="${by}" stroke="${kol}" stroke-width="4" stroke-dasharray="${marra}"/></g>`;
      }).join('')}
      ${S.gailuak.map(g => {
        const [x, y] = pos(g), hau = !esportatzen && (g.id === hautatua || g.id === lotuNondik), ip = ipak(g).join(' · ');
        return `<g data-g="${g.id}" style="cursor:${modua === 'mugitu' ? 'grab' : 'pointer'}">
          <rect x="${x - 72}" y="${y - 58}" width="144" height="116" rx="22" fill="#fff" stroke="${hau ? '#E8183A' : '#003082'}" stroke-width="${hau ? 6 : 3}"/>
          <text x="${x}" y="${y + 22}" text-anchor="middle" font-size="62">${MOTAK[g.mota][1]}</text>
          <text x="${x}" y="${y + 92}" text-anchor="middle" font-family="system-ui,sans-serif" font-size="28" font-weight="700" fill="#003082">${esc(g.izena)}</text>
          ${!fis && ip ? `<text x="${x}" y="${y + 124}" text-anchor="middle" font-family="ui-monospace,monospace" font-size="24" fill="#334">${esc(ip)}${g.k.vlan ? ' · VLAN ' + esc(g.k.vlan) : ''}</text>` : ''}</g>`;
      }).join('')}`;
    const aukerak = S.gailuak.filter(g => du(g, 'ip')).map(g => `<option value="${g.id}">${esc(g.izena)}</option>`).join('');
    for (const s of [$('[data-p1]'), $('[data-p2]')]) { const v = s.value; s.innerHTML = aukerak; if (gai(v)) s.value = v; }
    if (!$('[data-p2]').value || $('[data-p2]').value === $('[data-p1]').value) $('[data-p2]').selectedIndex = 1;
    el.querySelectorAll('[data-ik]').forEach(b => b.setAttribute('aria-pressed', b.dataset.ik === ikuspegia));
    el.querySelectorAll('[data-mo]').forEach(b => b.setAttribute('aria-pressed', b.dataset.mo === modua));
    $('[data-zona]').hidden = !fis;
    $('[data-argi]').textContent = {
      mugitu: fis ? 'Ikuspegi fisikoa: kokatu gailuak geletan. «▭ Gela gehitu» gelak marrazteko; arrastatu gela edo bere izkina urdina.' : 'Sakatu paletako gailu bat gehitzeko; arrastatu mugitzeko; sakatu gailu bat konfiguratzeko (IP, maskara, gateway, VLAN, WiFi).',
      konektatu: lotuNondik ? `${gai(lotuNondik)?.izena}: orain sakatu beste gailua.` : 'Sakatu lehen gailua, gero bigarrena. Kable mota automatikoki aukeratzen da (zuzena, gurutzatua edo WiFi).',
      ezabatu: 'Sakatu gailu edo kable bat ezabatzeko.' }[modua];
  }

  function konfigMarraztu() {
    const g = gai(hautatua);
    if (!g) { konfig.innerHTML = '<p class="laguntza">Sakatu gailu bat bere konfigurazioa ikusteko.</p>'; return; }
    const sar = (k, l, ph = '', mota = 'text') => `<label>${l}<input data-k="${k}" type="${mota}" value="${esc(g.k[k])}" placeholder="${ph}" autocomplete="off"></label>`;
    const ap = du(g, 'ap'), hari = du(g, 'hari');
    konfig.innerHTML = `<h3>${MOTAK[g.mota][1]} ${esc(MOTAK[g.mota][0])}</h3>
      <label>Izena<input data-izena value="${esc(g.izena)}" maxlength="30"></label>
      ${du(g, 'ip') ? sar('ip', 'IP helbidea', '192.168.1.10') + '<small data-ipmez></small>' + sar('mask', 'Maskara', '255.255.255.0') +
        sar('gw', 'Gateway (atebidea)', '192.168.1.1') + sar('dns', 'DNS', '8.8.8.8') + sar('vlan', 'VLAN', '10') : ''}
      ${g.mota === 'router' ? g.ifak.map((f, i) => `<fieldset><legend>${esc(f.id)}</legend>
        <label>IP<input data-if="${i}" data-ifk="ip" value="${esc(f.ip)}" placeholder="192.168.1.1"></label>
        <label>Maskara<input data-if="${i}" data-ifk="mask" value="${esc(f.mask)}"></label></fieldset>`).join('') : ''}
      ${ap ? sar('ssid', 'SSID (WiFi izena)') + sar('pass', 'WiFi pasahitza') +
        `<label>Banda<select data-k="band"><option value="2.4">2.4 GHz</option><option value="5">5 GHz</option></select></label>` : ''}
      ${hari && !ap ? sar('ssid', 'Konektatuta dagoen WiFia (SSID)') + sar('pass', 'WiFi pasahitza') : ''}
      ${!du(g, 'ip') && g.mota !== 'router' && !ap ? '<p class="laguntza">Gailu honek ez du IP konfiguraziorik behar (2. geruza edo kanpoko sarea).</p>' : ''}
      <button data-kendu>🗑️ Ezabatu gailua</button>`;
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

  konfig.oninput = ev => {
    const g = gai(hautatua), t = ev.target;
    if (!g) return;
    if (t.dataset.k) g.k[t.dataset.k] = t.value.trim();
    else if (t.dataset.if) g.ifak[t.dataset.if][t.dataset.ifk] = t.value.trim();
    else if ('izena' in t.dataset) g.izena = t.value.slice(0, 30) || MOTAK[g.mota][0];
    egiaztatu(g); marraztu();
  };
  konfig.onclick = ev => { if (ev.target.closest('[data-kendu]')) kendu(hautatua); };
  function kendu(id) {
    S.gailuak = S.gailuak.filter(g => g.id !== id);
    S.loturak = S.loturak.filter(l => l.a !== id && l.b !== id);
    if (hautatua === id) hautatua = null;
    marraztu(); konfigMarraztu();
  }

  // SVG coordinates of a pointer event.
  const puntua = ev => { const p = new DOMPoint(ev.clientX, ev.clientY).matrixTransform(svg.getScreenCTM().inverse()); return [p.x, p.y]; };
  let arrastaka = null;
  svg.onpointerdown = ev => {
    const gEl = ev.target.closest('[data-g]'), lEl = ev.target.closest('[data-l]'), zEl = ev.target.closest('[data-z]');
    if (modua === 'ezabatu') {
      if (gEl) kendu(gEl.dataset.g);
      else if (lEl) { S.loturak.splice(+lEl.dataset.l, 1); marraztu(); }
      else if (zEl) { S.zonak = S.zonak.filter(z => z.id !== zEl.dataset.z); marraztu(); }
      return;
    }
    if (modua === 'konektatu' && gEl) {
      const id = gEl.dataset.g;
      if (!lotuNondik) lotuNondik = id;
      else if (lotuNondik !== id) {
        if (S.loturak.some(l => (l.a === lotuNondik && l.b === id) || (l.b === lotuNondik && l.a === id))) idatzi(['ℹ️ Gailu horiek lotuta daude dagoeneko.']);
        else { const mota = loturaMota(gai(lotuNondik), gai(id)); S.loturak.push({ a: lotuNondik, b: id, mota });
          idatzi([`🔌 ${gai(lotuNondik).izena} ↔ ${gai(id).izena}: kable ${mota === 'hari-gabea' ? 'gabeko lotura (WiFi)' : mota}.`]); }
        lotuNondik = null;
      }
      return marraztu();
    }
    if (modua !== 'mugitu') return;
    const [px, py] = puntua(ev), tam = ev.target.dataset.tamaina;
    if (gEl) {
      const g = gai(gEl.dataset.g), [x, y] = pos(g);
      arrastaka = { g, dx: px - x, dy: py - y };
      if (hautatua !== g.id) { hautatua = g.id; konfigMarraztu(); marraztu(); }
    } else if (zEl) {
      const z = S.zonak.find(z => z.id === zEl.dataset.z);
      arrastaka = tam ? { z, tamaina: true, dx: px - z.w, dy: py - z.h } : { z, dx: px - z.x, dy: py - z.y };
    } else return;
    svg.setPointerCapture(ev.pointerId);
  };
  svg.onpointermove = ev => {
    if (!arrastaka) return;
    const [px, py] = puntua(ev), { g, z, dx, dy } = arrastaka, mugatu = (v, max) => Math.max(0, Math.min(max, Math.round(v)));
    if (g) { const [x, y] = [mugatu(px - dx, W - 60), mugatu(py - dy, H - 60)];
      if (ikuspegia === 'fisikoa') [g.fx, g.fy] = [x, y]; else [g.x, g.y] = [x, y]; }
    else if (arrastaka.tamaina) [z.w, z.h] = [Math.max(120, mugatu(px - dx, W)), Math.max(90, mugatu(py - dy, H))];
    else [z.x, z.y] = [mugatu(px - dx, W - 40), mugatu(py - dy, H - 40)];
    marraztu();
  };
  svg.onpointerup = () => { arrastaka = null; };

  el.querySelector('.sarea-barra').onclick = async ev => {
    const b = ev.target.closest('button');
    if (!b) return;
    if (b.dataset.ik) { ikuspegia = b.dataset.ik; return marraztu(); }
    if (b.dataset.mo) { modua = b.dataset.mo; lotuNondik = null; return marraztu(); }
    if ('zona' in b.dataset) {
      const izena = prompt('Gelaren izena (adib.: Bulegoa, Zerbitzari gela):');
      if (izena) { S.zonak.push({ id: 'z' + Date.now(), izena: izena.slice(0, 30), x: 80 + S.zonak.length * 40, y: 80 + S.zonak.length * 40, w: 520, h: 360 }); marraztu(); }
    }
    if ('garbitu' in b.dataset && confirm('Diagrama osoa ezabatu?')) { S = { n: 0, gailuak: [], loturak: [], zonak: [] }; hautatua = null; marraztu(); konfigMarraztu(); }
    if ('json' in b.dataset) deskargatu(jsonBlob(), 'sarea.json');
    if ('png' in b.dataset) deskargatu(await pngBlob(), `sarea-${ikuspegia}.png`);
    if ('atxiki' in b.dataset) {
      const ik = ikuspegia; // attach both views, so the teacher sees logical (IPs) and physical (rooms)
      ikuspegia = 'logikoa'; marraztu(); const logikoa = await pngBlob();
      ikuspegia = 'fisikoa'; marraztu(); const fisikoa = await pngBlob();
      ikuspegia = ik; marraztu();
      await atxiki([['sarea.json', jsonBlob()], ['sarea-logikoa.png', logikoa], ['sarea-fisikoa.png', fisikoa]]);
    }
  };
  el.querySelector('.paleta').onclick = ev => {
    const b = ev.target.closest('[data-gehitu]');
    if (!b) return;
    const g = gailuBerria(S, b.dataset.gehitu, 200 + (S.n * 97) % 1400, 150 + (S.n * 61) % 700);
    hautatua = g.id; modua = 'mugitu'; marraztu(); konfigMarraztu();
  };
  $('[data-esz]').onchange = ev => {
    const k = ev.target.value; ev.target.value = '';
    if (!k || (S.gailuak.length && !confirm('Eszenatokia kargatu? Oraingo diagrama ordezkatuko da.'))) return;
    S = eszenatokia(k); hautatua = null; marraztu(); konfigMarraztu(); idatzi([`${ESZENATOKIAK[k][0]}: ${ESZENATOKIAK[k][1]}`]);
  };
  $('[data-inp]').onchange = async ev => {
    try { S = garbitu(JSON.parse(await ev.target.files[0].text())); hautatua = null; marraztu(); konfigMarraztu(); idatzi([`⬆️ ${S.gailuak.length} gailu inportatuta.`]); }
    catch { idatzi(['❌ JSON fitxategia ez da zuzena.'], 'txarto'); }
    ev.target.value = '';
  };
  $('[data-ping]').onclick = () => { const r = ping(S, $('[data-p1]').value, $('[data-p2]').value); idatzi(r.lerroak, r.ok ? 'ondo' : 'txarto'); };

  const jsonBlob = () => new Blob([JSON.stringify({ tresna: 'matxura-sarea', bertsioa: 1, ...S }, null, 2)], { type: 'application/json' });
  async function pngBlob() { // clean render: no selection outline or resize handles in the picture
    esportatzen = true; marraztu();
    const irudia = new Image(), xml = new XMLSerializer().serializeToString(svg);
    irudia.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(xml.replace('<svg', `<svg width="${W}" height="${H}"`));
    esportatzen = false; marraztu();
    await irudia.decode();
    const c = Object.assign(document.createElement('canvas'), { width: W, height: H });
    c.getContext('2d').drawImage(irudia, 0, 0);
    return new Promise(r => c.toBlob(r, 'image/png'));
  }

  marraztu(); konfigMarraztu();
  if (esz && ESZENATOKIAK[esz] && !localStorage.getItem(gorde + '-ikusia')) {
    idatzi([`${ESZENATOKIAK[esz][0]}: ${ESZENATOKIAK[esz][1]}`]); localStorage.setItem(gorde + '-ikusia', '1');
  }
}
