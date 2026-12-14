import { createClient } from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm';
import { SUPABASE_URL, SUPABASE_KEY, DOMEINUA } from './config.js';
import { esc } from './tresnak/util.js';
import { laguntzailea } from './tresnak/laguntzailea.js';

const sb = createClient(SUPABASE_URL, SUPABASE_KEY);
const $ = s => document.querySelector(s);
const app = $('#app');
const data = d => d ? new Date(d).toLocaleString('eu') : '—';
const BUCKET = sb.storage.from('entregak');
let ni = null; // my profile: { id, rola, izena }
let bista = 0; // bumps on every view load, so a slow older view can't overwrite a newer one

const EGOERA = { berria: 'Berria', esleitua: 'Esleitua', lanean: 'Lanean', entregatua: 'Entregatua', ebaluatua: 'Ebaluatua', konponduta: 'Konponduta' };
const KATEGORIA = { hardware: 'Hardwarea', 'so-instalazioa': 'SE instalazioa', 'active-directory': 'Active Directory',
  'bitlocker-zifratzea': 'BitLocker / zifratzea', malware: 'Malwarea', sareak: 'Sareak', 'diagrama-logikoa': 'Diagrama logikoa' };
// What the group should do next, per state: shown on every card so nobody wonders what comes now.
const HURRENGOA = { esleitua: '👉 Hasi: ireki eta irakurri bezeroaren mezua', lanean: '✏️ Jarraitu eta entregatu prest dagoenean',
  entregatua: '⏳ Irakaslearen ebaluazioaren zain (oraindik alda dezakezue)', ebaluatua: '✅ Ebaluatuta: ireki nota eta iruzkina ikusteko' };
const egoera = e => `<span class="egoera ${e}">${EGOERA[e] ?? e}</span>`;
const IKONOA = { hardware: '🔧', 'so-instalazioa': '💿', 'active-directory': '🏢', 'bitlocker-zifratzea': '🔐', malware: '🦠', sareak: '🌐', 'diagrama-logikoa': '🗺️' };
const ATARIA = { taldea: 'Taldearen ataria', irakaslea: 'Irakaslearen ataria', bezeroa: 'Bezeroaren ataria' };
// Page header shared by every view: portal, title, one line of help, optional actions.
const goiburua = (izenburua, azalpena = '', ekintzak = '') => `<header class="orri-goiburua"><div>
  <p class="ataria">${ATARIA[ni.rola]}</p><h1>${izenburua}</h1>${azalpena ? `<p>${azalpena}</p>` : ''}</div>${ekintzak}</header>`;
// Row of number tiles: [[zenbakia, etiketa, klasea]]
const zenbakiak = z => `<div class="zenbakiak">${z.map(([n, l, k = '']) => `<div class="zenbakia ${k}"><b>${n}</b><span>${l}</span></div>`).join('')}</div>`;
const hutsik = html => `<div class="hutsik"><span class="kuboa biraka" aria-hidden="true"></span><div>${html}</div></div>`;

function mezua(testua, ona = false) {
  const m = $('#mezua');
  m.textContent = testua; m.className = ona ? 'ona' : ''; m.hidden = !testua;
  if (testua) setTimeout(() => { if (m.textContent === testua) m.hidden = true; }, ona ? 4000 : 8000);
}
// Every Supabase call goes through here: show the error to the user (in Basque when we know it) and stop.
function ok({ data, error }) {
  if (error) {
    mezua(error.code === '23505' ? 'Hori lehendik badago (adib.: talde horrek badu matxura hau).'
      : error.code === '42501' ? 'Ez duzu horretarako baimenik.' : `Errorea: ${error.message}`);
    throw error;
  }
  return data;
}
// Disables the controls of `el` while `fn` runs, so a slow network can't cause double submits.
async function lanean(el, fn) {
  const kontrolak = [...el.querySelectorAll('button, input, select, textarea')].filter(k => !k.disabled);
  kontrolak.forEach(k => k.disabled = true);
  el.classList.add('lanean');
  try { await fn(); } catch (e) { console.error(e); } finally { kontrolak.forEach(k => k.disabled = false); el.classList.remove('lanean'); }
}
// After a refresh, show the user which row their action changed.
function nabarmendu(sel) {
  const el = sel && app.querySelector(sel);
  if (!el) return;
  el.classList.add('aldatua');
  el.scrollIntoView({ block: 'center', behavior: 'smooth' });
}
function fitxaAktiboa(izena) {
  $('#nab').querySelectorAll('[data-i]').forEach(b => b.setAttribute('aria-current', b.textContent === izena ? 'page' : 'false'));
}

// ---------- Saioa ----------
let fitxak = [];
async function hasi() {
  const { data: { session } } = await sb.auth.getSession();
  if (!session) return saioa();
  ni = ok(await sb.from('profilak').select('*').eq('id', session.user.id).single());
  fitxak = {
    taldea: [['Gure matxurak', taldearenak], ['📨 Matxura bidali', bezeroa], ['🧰 Tresnak', tresnak]],
    bezeroa: [['📨 Matxura bidali', bezeroa], ['🧰 Tresnak', tresnak]],
    irakaslea: [['Entregak', entregak], ['Matxurak', matxurak], ['📨 Matxura bidali', bezeroa], ['🧰 Tresnak', tresnak]],
  }[ni.rola];
  $('#nab').innerHTML = fitxak.map(([t], i) => `<button data-i="${i}">${t}</button>`).join('') +
    `<button id="gida-btn" title="Urratsez urratseko gida">❔ Gida</button><span class="ni">${esc(ni.izena)}</span><button id="irten">Irten</button>`;
  $('#nab').querySelectorAll('[data-i]').forEach(b => b.onclick = () => fitxak[b.dataset.i][1]());
  $('#gida-btn').onclick = () => gida(0);
  $('#irten').onclick = async () => { await sb.auth.signOut(); location.reload(); };
  await fitxak[0][1]();
  laguntzailea({ rola: ni.rola, gida: () => gida(0), joan: fitxa => fitxak.find(([t]) => t === fitxa)?.[1]() });
  if (!localStorage.getItem('gida-' + ni.rola)) gida(0);
}

function saioa() {
  $('#nab').innerHTML = '';
  app.innerHTML = `<form id="f" class="txartela saioa">
    <img src="irudiak/menua.png" alt="" class="maskota">
    <h1>Matxura Simulator</h1>
    <p class="leloa">Benetako bezeroak, benetako matxurak. Sartu zure kontuarekin.</p>
    <label>Erabiltzailea <input name="u" required autocomplete="username" placeholder="t1"></label>
    <label>Pasahitza <input name="p" type="password" required autocomplete="current-password"></label>
    <button class="nagusia">Sartu</button>
    <p class="laguntza">👥 <b>Taldeak:</b> idatzi taldearen kodea (<code>t1</code>, <code>t2</code>…).<br>
      🧑‍🏫 <b>Irakasleak eta bezeroak:</b> idatzi posta osoa.<br>
      📨 Matxura bat jakinarazi nahi duzu? Edozein kontuk du «Matxura bidali» fitxa; konturik ez baduzu, eskatu irakasleari.</p>
  </form>`;
  $('#f').onsubmit = ev => {
    ev.preventDefault();
    lanean(ev.target, async () => {
      const u = ev.target.u.value.trim().toLowerCase();
      const { error } = await sb.auth.signInWithPassword({ email: u.includes('@') ? u : `${u}@${DOMEINUA}`, password: ev.target.p.value });
      if (error) return mezua('Erabiltzailea edo pasahitza okerra');
      await hasi();
    });
  };
}

// ---------- Gida (tutorial per portal) ----------
// [nav tab to open first (or null), text]. Kept as data so each portal's tour is easy to edit.
const GIDA = {
  irakaslea: [
    ['Matxurak', '1/5 · <b>Matxurak</b>: hemen kudeatzen dira matxura guztiak. Lehen aldian, sakatu «Inportatu katalogoa» eta aukeratu <code>katalogoa.json</code> (36 matxura).'],
    ['Matxurak', '2/5 · <b>Esleitu</b>: lerro bakoitzean aukeratu talde bat «Esleitu» zutabean. Lerroa nabarmenduta geratzen da eta taldearen izena «Taldeak» zutabean agertzen da.'],
    ['Entregak', '3/5 · <b>Entregak</b>: esleipen guztiak eta haien egoera. Sakatu lerro bat ibilbidea, fitxategiak eta ebazpen eredua ikusteko, eta jarri nota.'],
    ['Matxurak', '4/5 · <b>Bezeroen matxurak</b>: ikasle edo irakasleek «📨 Matxura bidali» fitxatik bidalitakoak hemen agertzen dira, 🆕 ikurrarekin eta goian. Esleitu talde bati.'],
    ['🧰 Tresnak', '5/5 · <b>Tresnak</b>: sare-simulagailua (diagrama logikoa eta fisikoa), PC muntaia eta matxura praktika, aplikazioaren barruan. Taldeek matxura barrutik irekitzen dituzte eta emaitza entregari atxikitzen diote; zuk entregan ikusiko duzu (irudia + «🔍 Simulagailuan ireki»). Gida berriro: «❔ Gida».'],
  ],
  taldea: [
    ['Gure matxurak', '1/5 · <b>Gure matxurak</b>: irakasleak esleitutako matxurak. Txartel bakoitzak dio zer egin hurrengo. Sakatu bat irekitzeko.'],
    ['Gure matxurak', '2/5 · Matxura barruan: irakurri <b>bezeroaren mezua</b> eta <b>«Zer entregatu»</b> zerrenda. Hori da ebaluatuko dena.'],
    ['Gure matxurak', '3/5 · Idatzi <b>ebazpen ibilbidea</b> urratsez urrats, igo argazkiak/PDFak (10 MB arte) eta itsatsi estekak (makina birtuala Drive-n…). Sareak edo PC muntaia? Sakatu matxura barruko <b>🌐 Sare-simulagailua</b> edo <b>🖥️ PC muntaia</b> eta bukatzean <b>«📎 Atxiki entregara»</b>. «Gorde» nahi beste aldiz.'],
    ['Gure matxurak', '4/5 · Prest zaudetenean: <b>«Entregatu»</b>. Irakasleak ebaluatu arte alda dezakezue; gero nota eta iruzkina ikusiko dituzue.'],
    ['🧰 Tresnak', '5/5 · <b>Tresnak</b>: sare-simulagailua, PC muntaia eta matxura praktika libre entrenatzeko. Gida berriro: «❔ Gida».'],
  ],
  bezeroa: [
    ['📨 Matxura bidali', '1/3 · Zure ordenagailuak arazoren bat badu, <b>bete formularioa</b>: zer gertatzen den, noiztik eta zer probatu duzun.'],
    ['📨 Matxura bidali', '2/3 · Bidali ondoren, <b>«Nire matxurak»</b> taulan ikusiko duzu egoera: Berria → Esleitua (talde bat lanean) → Konponduta.'],
    ['🧰 Tresnak', '3/3 · <b>Tresnak</b> fitxan simulagailuak dituzu probatzeko. Gida berriro: «❔ Gida».'],
  ],
};
async function gida(i) {
  const urratsak = GIDA[ni.rola], [fitxa, testua] = urratsak[i];
  const f = fitxak.find(([t]) => t === fitxa);
  if (f && $('#nab [aria-current="page"]')?.textContent !== fitxa) await f[1]();
  const d = $('#gida');
  d.innerHTML = `<span class="kuboa taupada" aria-hidden="true"></span><p>${testua}</p><div class="botoiak">
    ${i ? '<button data-g="-1">← Aurrekoa</button>' : ''}
    <button data-g="x">Itxi</button>
    ${i < urratsak.length - 1 ? '<button data-g="1" class="nagusia">Hurrengoa →</button>' : '<button data-g="x" class="nagusia">Bukatu ✓</button>'}</div>`;
  d.querySelectorAll('[data-g]').forEach(b => b.onclick = () => {
    if (b.dataset.g === 'x') { d.close(); localStorage.setItem('gida-' + ni.rola, '1'); }
    else gida(i + +b.dataset.g);
  });
  if (!d.open) d.show();
}

// ---------- Taldea ----------
async function taldearenak() {
  const n = ++bista; fitxaAktiboa('Gure matxurak');
  const zer = ok(await sb.from('esleipenak').select('*, matxurak(*)').order('esleipen_data', { ascending: false }).order('id'));
  if (n !== bista) return;
  const kont = k => zer.filter(e => k.includes(e.egoera)).length;
  app.innerHTML = goiburua(`Kaixo, ${esc(ni.izena)} 👋`, 'Zuen matxurak. Txartel bakoitzak dio zer egin hurrengo.') +
    (zer.length ? zenbakiak([[kont(['esleitua']), 'Hasteko', 'gorria'], [kont(['lanean']), 'Lanean', 'horia'], [kont(['entregatua']), 'Zuzentzeko zain'], [kont(['ebaluatua']), 'Ebaluatuta', 'berdea']]) +
    `<div class="sareta">${zer.map(e => `
    <button class="txartela matxura e-${e.egoera}" data-id="${e.id}">
      <span class="matxura-goia"><span class="ikonoa">${IKONOA[e.matxurak.kategoria] ?? '🛠️'}</span>${egoera(e.egoera)}${e.nota != null ? `<b class="nota">${e.nota}</b>` : ''}</span>
      <strong>${esc(e.matxurak.izenburua)}</strong>
      <small>${esc(KATEGORIA[e.matxurak.kategoria] ?? '')} · ${esc(e.matxurak.bezeroa ?? '')} · <span class="zailtasuna" title="Zailtasuna">${'●'.repeat(e.matxurak.zailtasuna ?? 0)}</span></small>
      <small class="hurrengoa">${HURRENGOA[e.egoera] ?? ''}</small>
    </button>`).join('')}</div>`
    : hutsik(`Oraindik ez duzue matxurarik. Irakasleak esleitzen dizkizuenean hemen agertuko dira.<br>
       Bitartean, probatu <button data-tresnak>🧰 Tresnak</button> fitxako simulagailuak.`));
  app.querySelectorAll('[data-id]').forEach(b => b.onclick = () => esleipena(b.dataset.id));
  app.querySelector('[data-tresnak]')?.addEventListener('click', () => tresnak());
}

// Shared by group (edit) and teacher (grade).
async function esleipena(id) {
  const n = ++bista;
  const e = ok(await sb.from('esleipenak').select('*, matxurak(*), profilak(izena)').eq('id', id).single());
  const m = e.matxurak, ira = ni.rola === 'irakaslea', itxita = e.egoera === 'ebaluatua' || ira;
  const karpeta = `${e.taldea}/${e.id}`;
  const fitx = ok(await BUCKET.list(karpeta));
  const estekak = fitx.length ? ok(await BUCKET.createSignedUrls(fitx.map(f => `${karpeta}/${f.name}`), 3600)) : [];
  const ebazpena = ira ? (await sb.from('ebazpenak').select('ebazpen_eredua').eq('matxura_id', m.id).maybeSingle()).data : null;
  if (n !== bista) return;

  app.innerHTML = `
    <button class="atzera">← Atzera</button>
    ${ira ? '' : `<p class="urratsak">${['esleitua', 'lanean', 'entregatua', 'ebaluatua'].map((s, i) =>
      `<span class="${s === e.egoera ? 'orain' : ''}">${i + 1}. ${EGOERA[s]}</span>`).join(' → ')}</p>`}
    <div class="xehetasuna"><div>
    <article class="txartela matxura-xehe">
      <p class="matxura-goia"><span class="ikonoa">${IKONOA[m.kategoria] ?? '🛠️'}</span>${egoera(e.egoera)} <small>${esc(m.id)} · ${esc(KATEGORIA[m.kategoria] ?? '')} · ${'●'.repeat(m.zailtasuna ?? 0)}</small></p>
      <h1>${esc(m.izenburua)}</h1>
      ${ira ? `<p><b>Taldea:</b> ${esc(e.profilak.izena)} · <b>Entregatua:</b> ${data(e.entrega_data)}</p>` : ''}
      <blockquote><b>${esc(m.bezeroa ?? 'Bezeroa')}:</b> ${esc(m.deskribapena)}</blockquote>
      ${m.entregagarriak.length ? `<h2>Zer entregatu</h2><ul>${m.entregagarriak.map(x => `<li>${estekatu(x)}</li>`).join('')}</ul>` : ''}
      ${m.vm_behar_da ? `<p class="oharra">Makina birtuala behar da: esportatu <code>.ova</code> gisa, igo zuen Drive edo OneDrive-ra, partekatu irakaslearekin eta itsatsi esteka behean.</p>` : ''}
      ${itxita ? '' : `<div class="tresna-botoiak"><b>🧰 Tresnak:</b>
        ${TRESNAK.slice(0, 2).map(([t], i) => `<button data-tresna="${i}" class="${gomendatua(m, i) ? 'nagusia' : ''}">${t}${i === 0 && m.igorredes_eszenatokia ? ` · ${esc(m.igorredes_eszenatokia)}` : ''}${i === 1 && PC_BEZEROAK[m.id] ? ' · bezeroa kargatuta' : ''}</button>`).join('')}
        <small>Emaitza «📎 Atxiki entregara» botoiarekin gehitzen da hemengo fitxategietara.</small></div>`}
      ${ebazpena ? `<details class="oharra"><summary>Ebazpen eredua (irakasleentzat)</summary><pre>${esc(ebazpena.ebazpen_eredua)}</pre></details>` : ''}
    </article></div><div>
    <form id="f" class="txartela">
      <label>Ebazpen ibilbidea
        <textarea name="ibilbidea" rows="12" ${itxita ? 'readonly' : ''} placeholder="1. Diagnostikoa: zer egiaztatu duzue eta nola&#10;2. Ekintzak: zer egin duzue, urratsez urrats&#10;3. Egiaztapena: nola dakizue konponduta dagoela&#10;4. Bezeroari txostena">${esc(e.ibilbidea)}</textarea></label>
      <label>Estekak (makina birtuala, bideoa…), bat lerro bakoitzeko
        <textarea name="estekak" rows="3" ${itxita ? 'readonly' : ''}>${esc(e.estekak)}</textarea></label>
      ${linkify(e.estekak)}
      <h2>Fitxategiak (${fitx.length})</h2>
      <ul class="fitxategiak">${fitx.map((f, i) => `<li><a href="${esc(estekak[i].signedUrl)}" target="_blank" rel="noopener">${esc(f.name.replace(/^\d+-/, ''))}</a>
        ${/\.(png|jpe?g|webp|gif)$/i.test(f.name) ? `<a href="${esc(estekak[i].signedUrl)}" target="_blank" rel="noopener"><img src="${esc(estekak[i].signedUrl)}" alt="" loading="lazy"></a>` : ''}
        ${/sarea\.json$/.test(f.name) ? `<button type="button" data-ikusi="${i}">🔍 Simulagailuan ireki</button>` : ''}</li>`).join('') || '<li>Fitxategirik ez</li>'}</ul>
      ${itxita ? '' : `<label>Igo fitxategiak (gehienez 10 MB bakoitza: argazkiak, PDF, txt…)
        <input type="file" name="fitx" multiple></label>
        <div class="botoiak"><button name="ekintza" value="lanean">💾 Gorde</button>
        <button name="ekintza" value="entregatua" class="nagusia">📤 Entregatu</button></div>`}
      ${e.egoera === 'ebaluatua' && !ira ? `<p class="oharra"><b>Nota: ${e.nota}</b><br>${esc(e.iruzkina)}</p>` : ''}
    </form>
    ${ira ? `<form id="eb" class="txartela">
      <label>Nota (0-10) <input name="nota" type="number" min="0" max="10" step="0.25" value="${e.nota ?? ''}" required></label>
      <label>Iruzkina <textarea name="iruzkina" rows="3">${esc(e.iruzkina)}</textarea></label>
      <button class="nagusia">✅ Ebaluatu</button></form>` : ''}</div></div>`;

  app.querySelector('.atzera').onclick = () => ira ? entregak() : taldearenak();
  app.querySelectorAll('[data-tresna]').forEach(b => b.onclick = () => tresnaMatxuran(e, +b.dataset.tresna));
  // Open an attached topology read-only-ish in the simulator (a scratch copy: changes don't touch the delivery).
  app.querySelectorAll('[data-ikusi]').forEach(b => b.onclick = () => lanean(b.parentElement, async () => {
    const r = await fetch(estekak[b.dataset.ikusi].signedUrl);
    localStorage.setItem('sarea-ikusi', await r.text());
    ++bista; app.innerHTML = `<button class="atzera">← Atzera</button><h1>🔍 ${esc(m.id)} · ${esc(e.profilak?.izena ?? '')}: sarea</h1>
      <p class="laguntza">Entregatutako topologiaren kopia: aldaketak ez dira entregan gordetzen.</p><div id="tresna"></div>`;
    app.querySelector('.atzera').onclick = () => esleipena(e.id);
    await TRESNAK[0][2]($('#tresna'), { gakoa: 'ikusi', izenburua: `${m.id} · ${e.profilak?.izena ?? ''} (kopia)`, atzera: () => esleipena(e.id) });
  }));
  if (!itxita) $('#f').onsubmit = ev => {
    ev.preventDefault();
    const f = ev.target, ekintza = ev.submitter.value;
    if (ekintza === 'entregatua' && !confirm('Entregatu? Irakasleak ebaluatu arte aldatu ahal izango duzue.')) return;
    const handiak = [...f.fitx.files].filter(fi => fi.size > 10 * 1024 * 1024);
    if (handiak.length) return mezua(`${handiak[0].name}: 10 MB baino handiagoa. Igo Drive-ra eta jarri esteka.`);
    lanean(f, async () => {
      const igotzeko = [...f.fitx.files];
      for (const [i, fi] of igotzeko.entries()) {
        mezua(`Igotzen ${i + 1}/${igotzeko.length}: ${fi.name}…`, true);
        ok(await BUCKET.upload(`${karpeta}/${Date.now()}-${fi.name.replace(/[^\w.-]/g, '_')}`, fi));
      }
      ok(await sb.from('esleipenak').update({ ibilbidea: f.ibilbidea.value, estekak: f.estekak.value, egoera: ekintza }).eq('id', e.id));
      mezua(ekintza === 'entregatua' ? '📤 Entregatuta! Irakasleak ebaluatu arte alda dezakezue.' : `💾 Gordeta${igotzeko.length ? ` (${igotzeko.length} fitxategi)` : ''}`, true);
      await esleipena(e.id);
    });
  };
  if (ira) $('#eb').onsubmit = ev => {
    ev.preventDefault();
    lanean(ev.target, async () => {
      ok(await sb.from('esleipenak').update({ nota: ev.target.nota.value, iruzkina: ev.target.iruzkina.value, egoera: 'ebaluatua' }).eq('id', e.id));
      mezua(`✅ ${e.profilak.izena} · ${m.id}: ${ev.target.nota.value} nota gordeta`, true);
      await entregak(e.id);
    });
  };
}
// URLs inside catalogue text (e.g. PC Builder) become links; escaped first, so no markup can sneak in.
const estekatu = t => esc(t).replace(/https?:\/\/[^\s)<]+/g, u => `<a href="${u}" target="_blank" rel="noopener">${u}</a>`);
// Only http(s) links become clickable, so a pasted "javascript:" can't run.
const linkify = t => `<ul>${t.split('\n').map(l => l.trim()).filter(l => /^https?:\/\//.test(l))
  .map(l => `<li><a href="${esc(l)}" target="_blank" rel="noopener">${esc(l)}</a></li>`).join('')}</ul>`;

// ---------- Bezeroa (any account can report a matxura) ----------
async function bezeroa(argi) {
  const n = ++bista; fitxaAktiboa('📨 Matxura bidali');
  const nireak = ok(await sb.from('matxurak').select('id, izenburua, egoera, sortze_data').eq('sortzailea', ni.id)
    .order('sortze_data', { ascending: false }).order('id'));
  if (n !== bista) return;
  app.innerHTML = goiburua('📨 Matxura bidali', 'Zure ordenagailuak edo sareak arazoren bat badu, deskribatu hemen. Irakasleak talde bati esleituko dio eta taldeak konponduko du.') + `
    <div class="bi-zutabe"><form id="f" class="txartela">
      <label>Zure izena <input name="bezeroa" required maxlength="80" value="${ni.rola === 'taldea' ? '' : esc(ni.izena)}"></label>
      <label>Laburpena <input name="izenburua" required maxlength="120" placeholder="Adib.: Ordenagailuak ez du pizten"></label>
      <label>Zer gertatzen da?
        <textarea name="deskribapena" rows="6" required placeholder="Zer gertatzen da? Noiztik? Zer egin duzu dagoeneko? Mezurik agertzen da?"></textarea></label>
      <button class="nagusia">📨 Bidali</button>
    </form>
    <div><ol class="bidea-pausoak"><li><b>Berria</b><span>Zure mezua iritsi da</span></li><li><b>Esleitua</b><span>Talde bat lanean</span></li><li><b>Konponduta</b><span>Irakasleak ebaluatuta</span></li></ol></div></div>
    <h2>Nire matxurak</h2>
    ${nireak.length ? `<table><tr><th>Kodea</th><th>Laburpena</th><th>Egoera</th><th>Data</th></tr>
    ${nireak.map(m => `<tr data-m="${esc(m.id)}"><td>${esc(m.id)}</td><td>${esc(m.izenburua)}</td><td>${egoera(m.egoera)}</td><td>${data(m.sortze_data)}</td></tr>`).join('')}</table>`
    : hutsik('Oraindik ez duzu matxurarik bidali.')}`;
  nabarmendu(argi && `tr[data-m="${argi}"]`);
  $('#f').onsubmit = ev => {
    ev.preventDefault();
    const f = ev.target;
    lanean(f, async () => {
      const [m] = ok(await sb.from('matxurak').insert({ bezeroa: f.bezeroa.value, izenburua: f.izenburua.value, deskribapena: f.deskribapena.value }).select('id'));
      mezua(`📨 ${m.id} bidalita. Eskerrik asko! Egoera «Nire matxurak» taulan.`, true);
      await bezeroa(m.id);
    });
  };
}

// ---------- Irakaslea ----------
async function entregak(argi) {
  const n = ++bista; fitxaAktiboa('Entregak');
  const zer = ok(await sb.from('esleipenak').select('id, egoera, nota, entrega_data, matxurak(id, izenburua), profilak(izena)')
    .order('entrega_data', { ascending: false, nullsFirst: false }).order('id'));
  if (n !== bista) return;
  const zuzentzeko = zer.filter(e => e.egoera === 'entregatua').length;
  const notak = zer.filter(e => e.nota != null).map(e => +e.nota);
  app.innerHTML = goiburua('Entregak', zuzentzeko ? `📥 <b>${zuzentzeko}</b> entrega zuzentzeko. Sakatu lerro bat irekitzeko.` : 'Ez dago zuzentzeko entregarik. Sakatu lerro bat irekitzeko.') + (zer.length ?
    zenbakiak([[zuzentzeko, 'Zuzentzeko', 'gorria'], [zer.filter(e => ['esleitua', 'lanean'].includes(e.egoera)).length, 'Esleituta edo lanean', 'horia'],
      [notak.length, 'Ebaluatuta', 'berdea'], [notak.length ? (notak.reduce((a, b) => a + b, 0) / notak.length).toFixed(1) : '—', 'Batez besteko nota']]) + `
    <table><tr><th>Taldea</th><th>Matxura</th><th>Egoera</th><th>Entregatua</th><th>Nota</th></tr>
    ${zer.map(e => `<tr data-id="${e.id}" class="klik"><td>${esc(e.profilak.izena)}</td><td>${esc(e.matxurak.id)} · ${esc(e.matxurak.izenburua)}</td>
      <td>${egoera(e.egoera)}</td><td>${data(e.entrega_data)}</td><td>${e.nota ?? ''}</td></tr>`).join('')}</table>`
    : hutsik(`Oraindik ez dago esleipenik. Joan <button data-joan="Matxurak">Matxurak</button> fitxara eta esleitu matxura bat talde bati.`));
  app.querySelectorAll('[data-id]').forEach(r => r.onclick = () => esleipena(r.dataset.id));
  app.querySelector('[data-joan]')?.addEventListener('click', () => matxurak());
  nabarmendu(argi && `tr[data-id="${argi}"]`);
}

async function matxurak(argi, ireki) {
  const n = ++bista; fitxaAktiboa('Matxurak');
  const [zer, taldeak] = await Promise.all([
    // id as tiebreak: catalogue rows share one sortze_data, and a tie lets Postgres reshuffle rows after every update.
    sb.from('matxurak').select('*, esleipenak(id, egoera, taldea, profilak(izena))').order('sortze_data', { ascending: false }).order('id').then(ok),
    sb.from('profilak').select('id, izena').eq('rola', 'taldea').order('izena').then(ok),
  ]);
  if (n !== bista) return;
  // New customer tickets first: they are the ones waiting for the teacher.
  zer.sort((a, b) => (b.jatorria === 'bezeroa' && b.egoera === 'berria') - (a.jatorria === 'bezeroa' && a.egoera === 'berria'));
  const berriak = zer.filter(m => m.jatorria === 'bezeroa' && m.egoera === 'berria').length;
  app.innerHTML = goiburua('Matxurak', 'Katalogoa, bezeroen eskaerak eta esleipenak.') + `
    ${taldeak.length ? '' : '<p class="oharra">⚠️ Ez dago talde-konturik. Sortu Supabase-n (Authentication → Add user): <code>t1@matxura.test</code>, <code>t2@matxura.test</code>…</p>'}
    ${berriak ? `<p class="oharra">🆕 <b>${berriak}</b> bezero-matxura berri esleitzeko (goian).</p>` : ''}
    <div class="tresna-barra">
      <details class="txartela"><summary>➕ Matxura berria</summary>
        <form id="f">
          <label>Izenburua <input name="izenburua" required></label>
          <label>Bezeroa <input name="bezeroa" placeholder="Adib.: Miren, administrazioa"></label>
          <label>Deskribapena (bezeroaren hitzak) <textarea name="deskribapena" rows="4" required></textarea></label>
          <label>Kategoria <select name="kategoria">${Object.entries(KATEGORIA).map(([k, v]) => `<option value="${k}">${v}</option>`).join('')}</select></label>
          <label>Zailtasuna <select name="zailtasuna"><option>1</option><option>2</option><option>3</option></select></label>
          <label>Zer entregatu (bat lerro bakoitzeko) <textarea name="entregagarriak" rows="3"></textarea></label>
          <label><input type="checkbox" name="vm"> Makina birtuala behar da</label>
          <label>IGORREDES eszenatokia (aukerakoa) <input name="igorredes" placeholder="casa, oficina, empresa…"></label>
          <label>Ebazpen eredua (ikasleek ez dute ikusiko) <textarea name="ebazpena" rows="4"></textarea></label>
          <button class="nagusia">Sortu</button>
        </form></details>
      <label class="txartela">📥 Inportatu katalogoa (katalogoa.json) <input type="file" id="kat" accept=".json"></label>
    </div>
    ${zer.length ? `<p class="laguntza">${zer.length} matxura. Sakatu lerro bat xehetasun guztiak ikusteko, talde bati edo gehiagori esleitzeko edo esleipena kentzeko.</p>
    <table><tr><th>Kodea</th><th>Matxura</th><th>Jatorria</th><th>Egoera</th><th>Taldeak</th><th></th></tr>
    ${zer.map(m => `<tr data-m="${esc(m.id)}" class="klik"><td>${esc(m.id)}</td><td>${m.jatorria === 'bezeroa' && m.egoera === 'berria' ? '🆕 ' : ''}${esc(m.izenburua)}<br><small>${esc(KATEGORIA[m.kategoria] ?? 'kategoriarik gabe')}</small> ${tresnaTxipak(m)}</td>
      <td>${esc(m.jatorria)}</td><td>${egoera(m.egoera)}</td><td>${m.esleipenak.map(e => esc(e.profilak?.izena)).join(', ') || '—'}</td>
      <td><button>Ireki / esleitu</button></td></tr>`).join('')}</table>`
    : hutsik('Ez dago matxurarik. Hasteko, sakatu goiko «📥 Inportatu katalogoa» eta aukeratu <code>katalogoa.json</code>, edo sortu bat «➕ Matxura berria»-rekin.')}`;
  nabarmendu(argi && `tr[data-m="${argi}"]`);
  app.querySelectorAll('tr[data-m]').forEach(r => r.onclick = () => matxuraLeihoa(zer.find(m => m.id === r.dataset.m), taldeak));
  if (ireki) matxuraLeihoa(zer.find(m => m.id === argi), taldeak);

  $('#f').onsubmit = ev => {
    ev.preventDefault();
    const f = ev.target;
    lanean(f, async () => {
      const [m] = ok(await sb.from('matxurak').insert({
        jatorria: 'irakaslea', izenburua: f.izenburua.value, bezeroa: f.bezeroa.value, deskribapena: f.deskribapena.value,
        kategoria: f.kategoria.value, zailtasuna: +f.zailtasuna.value, vm_behar_da: f.vm.checked, igorredes_eszenatokia: f.igorredes.value || null,
        entregagarriak: f.entregagarriak.value.split('\n').map(s => s.trim()).filter(Boolean),
      }).select('id'));
      if (f.ebazpena.value.trim()) ok(await sb.from('ebazpenak').insert({ matxura_id: m.id, ebazpen_eredua: f.ebazpena.value }));
      mezua(`➕ ${m.id} sortuta. Orain esleitu talde bati.`, true);
      await matxurak(m.id);
    });
  };
  $('#kat').onchange = ev => lanean(ev.target.closest('label'), async () => {
    let kat;
    try { kat = JSON.parse(await ev.target.files[0].text()); if (!Array.isArray(kat)) throw 0; }
    catch { return mezua('JSON fitxategia ez da zuzena'); }
    mezua(`Inportatzen ${kat.length} matxura…`, true);
    // Compare with what is stored so the teacher sees what really changed (upsert alone looks like nothing happened).
    const lehen = Object.fromEntries(ok(await sb.from('matxurak').select('*')).map(m => [m.id, m]));
    const errenkadak = kat.map(k => ({
      id: k.matxura_id, jatorria: 'katalogoa', izenburua: k.izenburua, bezeroa: k.bezeroa, deskribapena: k.deskribapena,
      kategoria: k.kategoria, zailtasuna: k.zailtasuna, entregagarriak: k.entregagarriak ?? [], vm_behar_da: !!k.vm_behar_da,
      igorredes_eszenatokia: k.igorredes_eszenatokia ?? null }));
    const berdina = (a, b) => Object.keys(a).every(f => JSON.stringify(a[f] ?? null) === JSON.stringify(b[f] ?? null));
    const berriak = errenkadak.filter(r => !lehen[r.id]), aldatuak = errenkadak.filter(r => lehen[r.id] && !berdina(r, lehen[r.id]));
    if (berriak.length + aldatuak.length) ok(await sb.from('matxurak').upsert([...berriak, ...aldatuak]));
    ok(await sb.from('ebazpenak').upsert(kat.filter(k => k.ebazpen_eredua?.length)
      .map(k => ({ matxura_id: k.matxura_id, ebazpen_eredua: [].concat(k.ebazpen_eredua).join('\n') }))));
    const laburpena = `📥 Katalogoa inportatuta: <b>${berriak.length}</b> berri, <b>${aldatuak.length}</b> eguneratuta, <b>${errenkadak.length - berriak.length - aldatuak.length}</b> aldaketarik gabe.`;
    await matxurak();
    app.querySelector('.tresna-barra')?.insertAdjacentHTML('afterend', `<p class="oharra">${laburpena}</p>`);
    [...berriak, ...aldatuak].forEach(r => app.querySelector(`tr[data-m="${CSS.escape(r.id)}"]`)?.classList.add('aldatua'));
  });
}

// Tools a matxura asks for: recommended by data, or named in its deliverables.
const tresnakMatxuran = m => [0, 1].filter(i => gomendatua(m, i)
  || (m.entregagarriak ?? []).join(' ').toLowerCase().includes(['sare-simulagailu', 'pc muntaia'][i]));
const tresnaTxipak = m => tresnakMatxuran(m).map(i => `<span class="tresna-txipa">${TRESNAK[i][0]}</span>`).join(' ');

// Full matxura card for the teacher: everything about it, plus assign to several groups or unassign.
function matxuraLeihoa(m, taldeak) {
  const d = $('#leihoa'), esleituak = new Set(m.esleipenak.map(e => e.taldea));
  const libreak = taldeak.filter(t => !esleituak.has(t.id));
  d.innerHTML = `<header><h2>${esc(m.id)} · ${esc(m.izenburua)}</h2><button data-x aria-label="Itxi">✕</button></header>
    <p class="laguntza">${egoera(m.egoera)} · ${esc(m.jatorria)} · ${IKONOA[m.kategoria] ?? '🛠️'} ${esc(KATEGORIA[m.kategoria] ?? 'kategoriarik gabe')}
      · zailtasuna <span class="zailtasuna">${'●'.repeat(m.zailtasuna ?? 0) || '—'}</span>${m.bezeroa ? ` · 👤 ${esc(m.bezeroa)}` : ''} · ${data(m.sortze_data)}</p>
    <h3>Bezeroaren mezua</h3><p class="testua">${esc(m.deskribapena)}</p>
    ${m.entregagarriak?.length ? `<h3>Zer entregatu</h3><ul>${m.entregagarriak.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : ''}
    <h3>Tresnak</h3><p>${tresnaTxipak(m) || '—'}${m.igorredes_eszenatokia ? ` · eszenatokia: <b>${esc(m.igorredes_eszenatokia)}</b>` : ''}${m.vm_behar_da ? ' · 💻 Makina birtuala behar da' : ''}</p>
    <details id="ebazpena"><summary>🔒 Ebazpen eredua (ikasleek ez dute ikusten)</summary><pre>Kargatzen…</pre></details>
    <h3>Esleipenak</h3>
    ${m.esleipenak.length ? `<ul class="esleipenak">${m.esleipenak.map(e => `<li>${esc(e.profilak?.izena)} ${egoera(e.egoera)}
      <button data-kendu="${e.id}" class="arriskua">Esleipena kendu</button></li>`).join('')}</ul>` : '<p>Oraindik talde bati ere ez.</p>'}
    ${libreak.length ? `<form id="esleitu"><fieldset><legend>Esleitu talde hauei</legend>
      ${libreak.map(t => `<label class="aukera"><input type="checkbox" value="${t.id}"> ${esc(t.izena)}</label>`).join('')}</fieldset>
      <button class="nagusia">Esleitu hautatutakoei</button></form>` : '<p class="laguntza">Talde guztiek dute matxura hau.</p>'}`;
  d.querySelector('[data-x]').onclick = () => d.close();
  d.querySelector('#ebazpena').addEventListener('toggle', async ev => {
    const pre = ev.target.querySelector('pre');
    if (ev.target.open && pre.textContent === 'Kargatzen…')
      pre.textContent = ok(await sb.from('ebazpenak').select('ebazpen_eredua').eq('matxura_id', m.id).maybeSingle())?.ebazpen_eredua ?? 'Ez dago ebazpen eredurik.';
  });
  d.querySelectorAll('[data-kendu]').forEach(b => b.onclick = () => {
    const e = m.esleipenak.find(x => String(x.id) === b.dataset.kendu), izena = e.profilak?.izena;
    const lana = e.egoera !== 'esleitua'
      ? `\n\n⚠️ ${izena} taldeak lana du (${EGOERA[e.egoera]}). Ibilbidea, estekak eta nota galduko dira; igotako fitxategiak biltegian geratzen dira.` : '';
    if (!confirm(`${m.id} matxuraren esleipena kendu ${izena} taldeari?${lana}`)) return;
    lanean(d, async () => {
      ok(await sb.from('esleipenak').delete().eq('id', e.id));
      // The status trigger only runs on insert/update: with no group left the ticket is open again.
      if (m.esleipenak.length === 1 && m.egoera === 'esleitua') ok(await sb.from('matxurak').update({ egoera: 'berria' }).eq('id', m.id));
      mezua(`🗑️ ${m.id}: ${izena} taldearen esleipena kenduta`, true);
      await matxurak(m.id, true);
    });
  });
  const f = d.querySelector('#esleitu');
  if (f) f.onsubmit = ev => {
    ev.preventDefault();
    const ids = [...f.querySelectorAll(':checked')].map(c => c.value);
    if (!ids.length) return mezua('Aukeratu talde bat gutxienez.');
    lanean(d, async () => {
      ok(await sb.from('esleipenak').insert(ids.map(taldea => ({ matxura_id: m.id, taldea }))));
      mezua(`✅ ${m.id} → ${ids.length} talde`, true);
      await matxurak(m.id, true);
    });
  };
  if (!d.open) d.showModal();
}

// ---------- Tresnak (native modules in tresnak/, ported from IGORREDES and IGORHARDWARE by Igor Hermoso) ----------
// Loaded on demand so login stays light.
const TRESNAK = [
  ['🌐 Sare-simulagailua', 'Gailuak, kableak, IPak, VLANak eta WiFia; ping-arekin probatu. Diagrama logikoa eta fisikoa (gelak), PNG eta JSON.',
    async (el, o) => (await import('./tresnak/sarea.js')).sarea(el, o)],
  ['🖥️ PC muntaia', 'Bezero baten beharretarako PCa muntatu: bateragarritasuna, aurrekontua eta ebaluazioa, prezio eta denda-estekekin.',
    async (el, o) => (await import('./tresnak/pc.js')).pc(el, o)],
  ['🛠️ Matxura praktika', 'Diagnostikoa urratsez urrats: 16 kasu, erabaki bakoitzaren azalpenarekin.',
    async el => (await import('./tresnak/praktika.js')).praktika(el)],
];
// Catalogue PC-build matxurak → client preloaded in the builder.
const PC_BEZEROAK = { 'KAT-031': 'cli-ofi-1', 'KAT-032': 'cli-stud-1', 'KAT-033': 'cli-edu-1', 'KAT-034': 'cli-cafe-1', 'KAT-035': 'cli-abuelo-1', 'KAT-036': 'cli-dev-1' };
const gomendatua = (m, i) => i === 0 ? !!m.igorredes_eszenatokia || ['sareak', 'diagrama-logikoa'].includes(m.kategoria) : !!PC_BEZEROAK[m.id];

async function tresnak(i = null) {
  ++bista; fitxaAktiboa('🧰 Tresnak');
  if (i == null) {
    app.innerHTML = goiburua('🧰 Tresnak', 'Entrenatzeko, libre. Matxura bati lotutako lana egiteko, ireki tresna matxuraren barrutik: horrela emaitza entregari atxiki diezaiokezu.') + `
      <div class="sareta tresnak">${TRESNAK.map(([t, d], j) => `<button class="txartela tresna-txartela t${j}" data-t="${j}"><span class="tresna-ikonoa">${t.split(' ')[0]}</span><strong>${t.split(' ').slice(1).join(' ')}</strong><small>${d}</small><span class="ireki">Ireki →</span></button>`).join('')}</div>`;
    app.querySelectorAll('[data-t]').forEach(b => b.onclick = () => tresnak(+b.dataset.t));
    return;
  }
  app.innerHTML = `<button class="atzera">← Tresnak</button><h1>${TRESNAK[i][0]}</h1><div id="tresna"></div>`;
  app.querySelector('.atzera').onclick = () => tresnak();
  await TRESNAK[i][2]($('#tresna'), { atzera: () => tresnak() });
}

// A tool opened from a group's matxura: work is kept per assignment, and «📎 Atxiki entregara» uploads it to the delivery.
async function tresnaMatxuran(e, i) {
  ++bista;
  const m = e.matxurak, karpeta = `${e.taldea}/${e.id}`;
  app.innerHTML = `<button class="atzera">← ${esc(m.id)} matxurara itzuli</button>
    <h1>${TRESNAK[i][0]} <small>· ${esc(m.izenburua)}</small></h1>
    <p class="laguntza">Lana automatikoki gordetzen da nabigatzaile honetan. Bukatzean, sakatu <b>«📎 Atxiki entregara»</b>: fitxategiak zuen entregan agertuko dira.</p>
    <div id="tresna"></div>`;
  app.querySelector('.atzera').onclick = () => esleipena(e.id);
  const el = $('#tresna');
  await TRESNAK[i][2](el, { gakoa: e.id, eszenatokia: m.igorredes_eszenatokia, bezeroa: PC_BEZEROAK[m.id], izenburua: `${m.id} · ${m.izenburua}`, atzera: () => esleipena(e.id),
    atxiki: fitx => lanean(el, async () => {
      for (const [izena, blob] of fitx) ok(await BUCKET.upload(`${karpeta}/${Date.now()}-${izena}`, blob));
      if (e.egoera === 'esleitua') ok(await sb.from('esleipenak').update({ egoera: 'lanean' }).eq('id', e.id));
      mezua(`📎 Entregari atxikita: ${fitx.map(([iz]) => iz).join(', ')}`, true);
      await esleipena(e.id);
      nabarmendu('.fitxategiak');
    }) });
}

sb.auth.onAuthStateChange(ev => { if (ev === 'SIGNED_OUT') saioa(); });
hasi().catch(e => console.error(e));
