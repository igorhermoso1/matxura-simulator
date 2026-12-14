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
          ssid: s(k.ssid, 32), pass: s(k.pass ?? k.wifiPass, 63), band: k.band === '5' ? '5' : '2.4' },
        ifak: mota === 'router' ? (ifak(d).length ? ifak(d) : [{ id: 'g0/0', ip: '', mask: '' }, { id: 'g0/1', ip: '', mask: '' }]) : [] };
    }),
    loturak: (j.loturak ?? j.connections ?? []).map(l => ({ a: ids.get(String(l.a ?? l.from)), b: ids.get(String(l.b ?? l.to)), mota: s(l.mota ?? l.type, 12) }))
      .filter(l => l.a && l.b && l.a !== l.b),
    zonak: (j.zonak ?? []).slice(0, 50).map((r, i) => ({ id: 'z' + (i + 1), izena: s(r.izena, 30), x: z(r.x, MW - 50), y: z(r.y, MH - 50), w: z(r.w, MW) || 400, h: z(r.h, MH) || 300 })),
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


// ---------- Interfazea: draw.io-style workspace (full screen, pan & zoom) ----------
const KABLEA = { zuzena: ['#003082', '', 'Kable zuzena'], gurutzatua: ['#E8183A', '14 6', 'Kable gurutzatua'], 'hari-gabea': ['#1f9fc0', '4 9', 'WiFi'] };
const TALDEAK = [['Amaierako gailuak', ['pc', 'laptop', 'server', 'printer', 'smartphone', 'tablet', 'tv', 'camera', 'iptv', 'iot', 'nas']],
  ['Interkonexioa', ['router', 'switch', 'hub', 'patchpanel']], ['Haririk gabe', ['ap', 'ap_unifi']], ['Segurtasuna eta kanpoa', ['firewall', 'cloud']]];
const LAG = {
  mugitu: 'Arrastatu paletatik gailuak · Sakatu gailu bat konfiguratzeko · Arrastatu hondoa mugitzeko · Gurpila: zooma',
  fisikoa: 'Ikuspegi fisikoa: «▭ Gela» gelak marrazteko; arrastatu gela edo bere izkina urdina',
  konektatu: 'Sakatu lehen gailua, gero bigarrena: kable mota automatikoki aukeratzen da',
  ezabatu: 'Sakatu gailu, kable edo gela bat ezabatzeko',
};

/** Renders the simulator into `el`. opts: { eszenatokia, gakoa (localStorage), atxiki(fitxategiak), izenburua, atzera() } */
export function sarea(el, { eszenatokia: esz, gakoa = 'librea', atxiki, izenburua = 'Sare-simulagailua', atzera } = {}) {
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
        <button data-ik="logikoa" title="IPak, VLANak eta kableak">🧠 Logikoa</button><button data-ik="fisikoa" title="Gelak eta gailuen kokapena">🏗️ Fisikoa</button></div>
      <div class="taldeka" role="group" aria-label="Tresna">
        <button data-mo="mugitu" title="Hautatu eta mugitu (V)">✋ Hautatu</button>
        <button data-mo="konektatu" title="Kablea jarri bi gailuren artean (C)">🔌 Kableatu</button>
        <button data-mo="ezabatu" title="Ezabatu (D)">🗑️ Ezabatu</button></div>
      <button data-zona hidden>▭ Gela</button>
      <select data-esz aria-label="Eszenatokia kargatu"><option value="">📂 Eszenatokia…</option>
        ${Object.entries(ESZENATOKIAK).map(([k, v]) => `<option value="${k}">${v[0]}</option>`).join('')}</select>
    </div>
    <aside class="sim-paleta" aria-label="Gailuak">${TALDEAK.map(([t, motak]) => `<h4>${t}</h4><div>${motak.map(k =>
      `<button data-gehitu="${k}" draggable="true" title="Arrastatu oihalera edo sakatu: ${MOTAK[k][0]}"><span>${MOTAK[k][1]}</span>${MOTAK[k][0]}</button>`).join('')}</div>`).join('')}</aside>
    <div class="sim-oihala" tabindex="0" aria-label="Oihala. Ezabatu: Supr; utzi: Esc">
      <svg role="img" aria-label="Sarearen diagrama" preserveAspectRatio="xMidYMid meet"></svg>
      <div class="sim-zooma"><button data-zoom="0.8" title="Txikiagotu">−</button><span data-ehuneko>100%</span><button data-zoom="1.25" title="Handiagotu">+</button><button data-egokitu title="Dena ikusi">⤢</button></div>
      <div class="sim-legenda">${Object.values(KABLEA).map(([k, m, l]) => `<span><svg width="34" height="8"><line x1="0" y1="4" x2="34" y2="4" stroke="${k}" stroke-width="3" stroke-dasharray="${m}"/></svg>${l}</span>`).join('')}</div>
    </div>
    <aside class="sim-konfig"></aside>
    <div class="sim-behea">
      <div class="sim-ping"><b>📡 Ping</b><select data-p1 aria-label="Nondik"></select><span>→</span><select data-p2 aria-label="Nora"></select>
        <button data-ping class="nagusia">Bidali</button></div>
      <pre class="kontsola" aria-live="polite">Konfiguratu IPak eta probatu konexioa ping-arekin.</pre>
      <div class="sim-ekintzak">
        <button data-json title="Deskargatu JSON">⬇️ JSON</button><button data-png title="Deskargatu irudia">🖼️ PNG</button>
        <label class="botoia" title="Kargatu JSON bat">⬆️ Inportatu<input type="file" accept=".json" data-inp hidden></label>
        <button data-garbitu title="Dena ezabatu">🧹</button>
        ${atxiki ? '<button data-atxiki class="nagusia">📎 Atxiki entregara</button>' : ''}</div>
    </div>
  </div>`;
  const $ = s => el.querySelector(s);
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
    localStorage.setItem(gorde, JSON.stringify(S));
    const fis = ikuspegia === 'fisikoa';
    svg.innerHTML = `<defs>
        <pattern id="sareta-t" width="25" height="25" patternUnits="userSpaceOnUse"><path d="M25 0H0V25" fill="none" stroke="${fis ? '#ece6da' : '#e6edf5'}" stroke-width="1"/></pattern>
        <pattern id="sareta" width="125" height="125" patternUnits="userSpaceOnUse"><rect width="125" height="125" fill="url(#sareta-t)"/><path d="M125 0H0V125" fill="none" stroke="${fis ? '#ddd3c2' : '#d3deeb'}" stroke-width="1.5"/></pattern>
        <filter id="itzala" x="-20%" y="-20%" width="140%" height="150%"><feDropShadow dx="0" dy="5" stdDeviation="7" flood-color="#0f1e3d" flood-opacity=".16"/></filter></defs>
      <rect data-hondoa x="-20000" y="-20000" width="40000" height="40000" fill="${fis ? '#faf7f1' : '#f8fbfe'}"/>
      <rect data-hondoa x="-20000" y="-20000" width="40000" height="40000" fill="url(#sareta)"/>
      ${fis ? S.zonak.map(z => `<g data-z="${z.id}" style="cursor:move">
        <rect x="${z.x}" y="${z.y}" width="${z.w}" height="${z.h}" rx="10" fill="#98D8E8" fill-opacity=".16" stroke="#003082" stroke-width="5"/>
        <rect x="${z.x}" y="${z.y}" width="${Math.min(z.w, 30 + z.izena.length * 17)}" height="46" rx="10" fill="#003082"/>
        <text x="${z.x + 16}" y="${z.y + 31}" font-family="Segoe UI,system-ui,sans-serif" font-size="25" font-weight="700" fill="#fff">${esc(z.izena)}</text>
        ${esportatzen ? '' : `<rect data-tamaina="${z.id}" x="${z.x + z.w - 26}" y="${z.y + z.h - 26}" width="26" height="26" rx="5" fill="#E8183A" style="cursor:nwse-resize"/>`}</g>`).join('') : ''}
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
          <text x="${x}" y="${y + 26}" text-anchor="middle" font-size="58">${MOTAK[g.mota][1]}</text>
          <text x="${x}" y="${y + 94}" text-anchor="middle" font-family="Segoe UI,system-ui,sans-serif" font-size="27" font-weight="700" fill="#0f1e3d" paint-order="stroke" stroke="#fff" stroke-width="6">${esc(g.izena)}</text>
          ${!fis && ip ? `<text x="${x}" y="${y + 125}" text-anchor="middle" font-family="Cascadia Mono,Consolas,monospace" font-size="22" fill="#003082" paint-order="stroke" stroke="#fff" stroke-width="6">${esc(ip)}${g.k.vlan ? ' · VLAN ' + esc(g.k.vlan) : ''}</text>` : ''}</g>`;
      }).join('')}
      ${S.gailuak.length ? '' : `<text x="800" y="430" text-anchor="middle" font-family="Segoe UI,system-ui,sans-serif" font-size="34" fill="#8a9ab3">⬅ Arrastatu gailuak paletatik edo kargatu eszenatoki bat</text>`}`;
    const aukerak = S.gailuak.filter(g => du(g, 'ip')).map(g => `<option value="${g.id}">${esc(g.izena)}</option>`).join('');
    for (const s of [$('[data-p1]'), $('[data-p2]')]) { const v = s.value; s.innerHTML = aukerak; if (gai(v)) s.value = v; }
    if (!$('[data-p2]').value || $('[data-p2]').value === $('[data-p1]').value) $('[data-p2]').selectedIndex = 1;
    el.querySelectorAll('[data-ik]').forEach(b => b.setAttribute('aria-pressed', b.dataset.ik === ikuspegia));
    el.querySelectorAll('[data-mo]').forEach(b => b.setAttribute('aria-pressed', b.dataset.mo === modua));
    $('[data-zona]').hidden = !fis;
    oihala.dataset.modua = modua;
    $('[data-argi]').textContent = lotuNondik ? `${gai(lotuNondik)?.izena}: orain sakatu beste gailua` : modua === 'mugitu' && fis ? LAG.fisikoa : LAG[modua];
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
    konfig.innerHTML = `<h3><span>${MOTAK[g.mota][1]}</span> ${esc(MOTAK[g.mota][0])}</h3>
      <label>Izena<input data-izena value="${esc(g.izena)}" maxlength="30"></label>
      ${du(g, 'ip') ? `<h4>IPv4</h4>${sar('ip', 'IP helbidea', '192.168.1.10')}<small data-ipmez></small>${sar('mask', 'Maskara', '255.255.255.0')}
        ${sar('gw', 'Gateway (atebidea)', '192.168.1.1')}${sar('dns', 'DNS', '8.8.8.8')}${sar('vlan', 'VLAN', '10')}` : ''}
      ${g.mota === 'router' ? '<h4>Interfazeak</h4>' + g.ifak.map((f, i) => `<fieldset><legend>${esc(f.id)}</legend>
        <label>IP<input data-if="${i}" data-ifk="ip" value="${esc(f.ip)}" placeholder="192.168.1.1" spellcheck="false"></label>
        <label>Maskara<input data-if="${i}" data-ifk="mask" value="${esc(f.mask)}" spellcheck="false"></label></fieldset>`).join('') : ''}
      ${ap ? `<h4>WiFi</h4>${sar('ssid', 'SSID (WiFi izena)')}${sar('pass', 'Pasahitza')}
        <label>Banda<select data-k="band"><option value="2.4">2.4 GHz</option><option value="5">5 GHz</option></select></label>` : ''}
      ${hari && !ap ? `<h4>WiFi</h4>${sar('ssid', 'Konektatutako SSIDa')}${sar('pass', 'Pasahitza')}` : ''}
      ${!du(g, 'ip') && g.mota !== 'router' && !ap ? '<p class="laguntza">Gailu honek ez du IP konfiguraziorik behar (2. geruza edo kanpoko sarea).</p>' : ''}
      <p class="laguntza">🔌 ${S.loturak.filter(l => l.a === g.id || l.b === g.id).length} kable</p>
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
  const hautatu = id => { hautatua = id; konfigMarraztu(); marraztu(); };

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
    else if (arrastaka.tamaina) [z.w, z.h] = [Math.max(150, mugatu(px - dx, MW)), Math.max(110, mugatu(py - dy, MH))];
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
    if ('zona' in d) {
      const izena = prompt('Gelaren izena (adib.: Bulegoa, Zerbitzari gela):');
      if (izena) { S.zonak.push({ id: 'z' + Date.now(), izena: izena.slice(0, 30), x: Math.round(ik.x + ik.w * .1), y: Math.round(ik.y + ik.h * .1), w: 640, h: 420 }); marraztu(); }
    }
    if ('ping' in d) { const r = ping(S, $('[data-p1]').value, $('[data-p2]').value); idatzi(r.lerroak, r.ok ? 'ondo' : 'txarto'); }
    if ('garbitu' in d && confirm('Diagrama osoa ezabatu?')) { S = { n: 0, gailuak: [], loturak: [], zonak: [] }; hautatua = null; marraztu(); konfigMarraztu(); }
    if ('json' in d) deskargatu(jsonBlob(), 'sarea.json');
    if ('png' in d) deskargatu(await pngBlob(), `sarea-${ikuspegia}.png`);
    if ('atxiki' in d) {
      const lehen = ikuspegia; // attach both views, so the teacher sees logical (IPs) and physical (rooms)
      ikuspegia = 'logikoa'; const logikoa = await pngBlob();
      ikuspegia = 'fisikoa'; const fisikoa = await pngBlob();
      ikuspegia = lehen; marraztu();
      await atxiki([['sarea.json', jsonBlob()], ['sarea-logikoa.png', logikoa], ['sarea-fisikoa.png', fisikoa]]);
    }
  };
  $('[data-esz]').onchange = ev => {
    const k = ev.target.value; ev.target.value = '';
    if (!k || (S.gailuak.length && !confirm('Eszenatokia kargatu? Oraingo diagrama ordezkatuko da.'))) return;
    S = eszenatokia(k); hautatua = null; marraztu(); konfigMarraztu(); egokitu(); idatzi([`${ESZENATOKIAK[k][0]}: ${ESZENATOKIAK[k][1]}`]);
  };
  $('[data-inp]').onchange = async ev => {
    try { S = garbitu(JSON.parse(await ev.target.files[0].text())); hautatua = null; marraztu(); konfigMarraztu(); egokitu(); idatzi([`⬆️ ${S.gailuak.length} gailu inportatuta.`]); }
    catch { idatzi(['❌ JSON fitxategia ez da zuzena.'], 'txarto'); }
    ev.target.value = '';
  };

  const jsonBlob = () => new Blob([JSON.stringify({ tresna: 'matxura-sarea', bertsioa: 1, ...S }, null, 2)], { type: 'application/json' });
  // Picture of the current view, cropped to its content, without selection or handles.
  async function pngBlob() {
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
