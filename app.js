import { createClient } from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm';
import { SUPABASE_URL, SUPABASE_KEY, DOMEINUA } from './config.js';
import { esc, deskargatu } from './tresnak/util.js';
import { laguntzailea } from './tresnak/laguntzailea.js';

const sb = createClient(SUPABASE_URL, SUPABASE_KEY);
// Cache-busting: index.html loads app.js?v=N; the same ?v= goes to every tool, so a deploy never mixes old and new modules.
// shortcut: static imports (config, util, laguntzailea, pc-datuak) stay unversioned (≤10 min stale on GitHub Pages); version them if they start changing often.
const V = new URL(import.meta.url).search;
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
// Pixel-art icons (irudiak/ikonoak, prompt in PROMPT.md there); decorative, so empty alt: the text next to them says it.
const ik = n => `<img class="ik" src="irudiak/ikonoak/${n}.png" alt="">`;
// Every emoji the app shows (views, tools, toasts, customer data) becomes its pixel-art icon, in one place.
// Unknown emoji stay as text; a missing PNG puts the emoji back. Inside <option> (no images allowed) the emoji is dropped.
// Lobby avatars (code names; inside the app each one carries the student's name). Sheet: irudiak/avatarrak/jokoa/<id>.png, idle cell at 0 0.
// ---------- Sound: the user's own files. Muted by default: 25 PCs beeping in one classroom is unbearable. ----------
const SOINUAK = { klik: 'sounds/click_1.mp3', ping: 'sounds/ping_1.mp3', ondo: 'sounds/ping_3.mp3', irakaslea: 'sounds/ping_2.mp3',
  mugitu: 'sounds/mover-eliminar.mp3', nestro: 'sounds/sonido_suspender_entrega.mp3' };
const MUSIKA = ['Arcade Balkan Dance', 'Arcade Balkan', 'Brass and Chip Clash', 'Brass Battle', 'DNS ez da amaiera', 'Igorren zortea',
  'The Final Boss of Belgrade', 'nugget wallahi - Release'].map(p => `music/${p}.mp3`); // GitHub Pages can't list a folder: add new songs here
let audioCtx; const bufferrak = {};
async function soinua(n) {
  if (localStorage.soinua !== 'bai') return;
  audioCtx ??= new AudioContext();
  const t = audioCtx.currentTime, g = audioCtx.createGain();
  g.connect(audioCtx.destination);
  if (n === 'errorea') { // no file for failures: a short falling buzz
    const o = audioCtx.createOscillator(); o.type = 'square';
    o.frequency.setValueAtTime(220, t); o.frequency.exponentialRampToValueAtTime(90, t + .25);
    g.gain.setValueAtTime(.06, t); g.gain.exponentialRampToValueAtTime(.001, t + .3);
    o.connect(g); o.start(t); o.stop(t + .3); return;
  }
  bufferrak[n] ??= fetch(encodeURI(SOINUAK[n])).then(x => x.arrayBuffer()).then(x => audioCtx.decodeAudioData(x)).then(b => {
    const d = b.getChannelData(0); let i = 0; while (i < d.length && Math.abs(d[i]) < .01) i++;
    return [b, i / b.sampleRate]; // skip the file's leading silence so a click feels instant
  });
  const [b, hasi] = await bufferrak[n], src = audioCtx.createBufferSource();
  g.gain.value = n === 'klik' ? 1.6 : .7; // click_1.mp3 is ~20 dB quieter than the rest
  src.buffer = b; src.connect(g); src.start(0, hasi);
}
// Music: a shuffled playlist (the tracks are 3–4 min songs, not seamless loops), streamed, never preloaded.
const musika = Object.assign(new Audio(), { volume: .3, preload: 'none' });
let pista = Math.floor(Math.random() * MUSIKA.length);
musika.onended = () => { pista = (pista + 1) % MUSIKA.length; musika.src = encodeURI(MUSIKA[pista]); musika.play().catch(() => {}); };
function musikaJo() {
  if (localStorage.musika !== 'bai') return musika.pause();
  if (!musika.src) musika.src = encodeURI(MUSIKA[pista]);
  musika.play().catch(() => {}); // browsers block audio until the first click: retried on pointerdown below
}
document.addEventListener('pointerdown', musikaJo, { once: true });
document.addEventListener('click', e => { const b = e.target.closest('button'); if (b) soinua(b.classList.contains('arriskua') ? 'mugitu' : 'klik'); }, true);
document.addEventListener('ping', e => soinua(!e.detail.ok ? 'errorea' : e.detail.bidea ? 'ping' : 'ondo')); // sarea.js fires it for ping and for the check
document.addEventListener('drop', () => soinua('mugitu'));
// Pixel icons (irudiak/ikonoak/soinu-ikonoak.py). The speaker button carries both icons; CSS shows the one for its state.
const soinuBotoiak = () => `<button class="soinu-btn" data-soinua="soinua" title="Soinu-efektuak" aria-pressed="${localStorage.soinua === 'bai'}">${ik('soinua')}${ik('soinua-ez')}</button>`
  + `<button class="soinu-btn" data-soinua="musika" title="Musika" aria-pressed="${localStorage.musika === 'bai'}">${ik('musika')}</button>`
  + `<button class="soinu-btn" id="hurrengo-abestia" title="Hurrengo abestia" ${localStorage.musika === 'bai' ? '' : 'hidden'}>${ik('hurrengo-abestia')}</button>`;

const IRAKASLEAK = ['igor', 'jonathan']; // teacher avatars that visit the lobby as random events
const AVATARRAK = ['ander', 'jon', 'seguradis', 'sharko', 'aloren', 'arugun', 'toochy', 'bahamonte', 'claudieta', 'basadez'];
const EMOJI_IK = {'📨': 'bidali', '🧰': 'tresnak', '🖥': 'pc', '💻': 'laptop', '🛠': 'k-hardware', '🔍': 'egiaztatu', '🔎': 'egiaztatu', '❔': 'gida', '💡': 'gida', '📎': 'atxiki', '⏳': 'denbora', '⌛': 'denbora', '🏆': 'sailkapena', '📥': 'inportatu', '⬆': 'inportatu', '📂': 'inportatu', '➕': 'gehitu', '🗑': 'ezabatu', '🧹': 'ezabatu', '🆕': 'berria', '🔒': 'blokeatuta', '⛔': 'blokeatuta', '📤': 'entregak', '💾': 'gorde', '⚙': 'aukerak', '👥': 'kideak', '🏢': 'enpresa', '🔴': 'l-larria', '🟠': 'l-altua', '🟡': 'l-altua', '🔵': 'l-normala', '⚪': 'l-baxua', '🌐': 'k-sareak', '🏫': 'gela', '🏗': 'fisikoa', '📐': 'fisikoa', '🗺': 'fisikoa', '🔌': 'kableatu', '✅': 'ondo', '👋': 'agurra', '⬇': 'deskargatu', '📋': 'matxurak', '👍': 'k3', '😐': 'k2', '😬': 'k1', '💀': 'k1', '💰': 'faktura', '🗄': 'server', '🖨': 'printer', '📱': 'smartphone', '📺': 'tv', '📷': 'argazkia', '☎': 'iptv', '🔀': 'switch', '🛡': 'firewall', '📡': 'ap', '📶': 'ap_unifi', '☁': 'cloud', '🧑': 'kidea', '👨': 'kidea', '👩': 'kidea', '🧓': 'kidea', '👴': 'kidea', '🎨': 'kidea', '🛋': 'kidea', '🤖': 'kidea', '☕': 'kidea', '🎙': 'kidea', '🧪': 'kidea', '🎚': 'kidea', '🥽': 'kidea', '🎮': 'kidea', '❌': 'okerra', '⚠': 'abisua', '🔑': 'giltza', '✏': 'editatu', '👉': 'hurrengoa', '🔁': 'berriz', '⚖': 'ebaluatu', '🏠': 'etxea', '📚': 'liburutegia', '🏭': 'fabrika', '📊': 'estatistika', '🤔': 'zalantza', '👇': 'behera', '🔐': 'blokeatuta', '🚫': 'blokeatuta', '⚰': 'k1', '🌡': 'tenperatura', '🐢': 'motela', '🐌': 'motela', '🌀': 'begizta', '📧': 'posta'};
const EMOJI = /\p{Extended_Pictographic}\uFE0F?(?:\u200D\p{Extended_Pictographic}\uFE0F?)*/u;
const emojiSplit = new RegExp(`(${EMOJI.source})`, 'u'), emojiKendu = new RegExp(`${EMOJI.source}\\s*`, 'gu'), ikFalta = new Set();
function emojiak(root) {
  const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT), zer = [];
  while (w.nextNode()) if (EMOJI.test(w.currentNode.data) && !w.currentNode.parentElement?.closest('script,style,textarea,svg')) zer.push(w.currentNode);
  for (const n of zer) {
    if (n.parentElement.closest('option')) { n.data = n.data.replace(emojiKendu, ''); continue; }
    const z = n.data.split(emojiSplit), izena = e => EMOJI_IK[[...e.replace(/\uFE0F/g, '')][0]];
    if (!z.some((x, i) => i % 2 && izena(x) && !ikFalta.has(izena(x)))) continue;
    n.replaceWith(...z.map((x, i) => {
      const iz = i % 2 && izena(x);
      if (!iz || ikFalta.has(iz)) return x;
      const img = new Image(); img.className = 'ik'; img.alt = ''; img.src = `irudiak/ikonoak/${iz}.png`;
      img.onerror = () => { ikFalta.add(iz); img.replaceWith(x); };
      return img;
    }).filter(x => x !== ''));
  }
}
new MutationObserver(ms => ms.forEach(m => m.addedNodes.forEach(x => x.nodeType === 1 ? emojiak(x) : x.parentNode && emojiak(x.parentNode))))
  .observe(document.body, { childList: true, subtree: true });
emojiak(document.body);
// Animated icons: 6-frame strips (irudiak/ikonoak/anim-*.png). kl: 'beti' loops, 'hiru' plays 3 times, 'gainean' plays on button hover.
const an = (n, kl = 'beti') => `<span class="anim ${kl}" style="background-image:url(irudiak/ikonoak/anim-${n}.png)" aria-hidden="true"></span>`;
const IKONOA = { hardware: ik('k-hardware'), 'so-instalazioa': ik('k-so'), 'active-directory': ik('k-ad'), 'bitlocker-zifratzea': ik('k-bitlocker'), malware: ik('k-malware'), sareak: ik('k-sareak'), 'diagrama-logikoa': ik('k-diagrama') };
const FITXA_IK = { 'Gure matxurak': 'mahaia', Tailerra: 'kideak', '📨 Matxura bidali': 'bidali', '🧰 Tresnak': 'tresnak', Entregak: 'entregak', Matxurak: 'matxurak' };
const ATARIA = { taldea: 'Taldearen ataria', irakaslea: 'Irakaslearen ataria', bezeroa: 'Bezeroaren ataria' };
// Page header shared by every view: portal, title, one line of help, optional actions.
const goiburua = (izenburua, azalpena = '', ekintzak = '') => `<header class="orri-goiburua"><div>
  <p class="ataria">${ATARIA[ni.rola]}</p><h1>${izenburua}</h1>${azalpena ? `<p>${azalpena}</p>` : ''}</div>${ekintzak}</header>`;
// Row of number tiles: [[zenbakia, etiketa, klasea]]
const zenbakiak = z => `<div class="zenbakiak">${z.map(([n, l, k = '']) => `<div class="zenbakia ${k}"><b>${n}</b><span>${l}</span></div>`).join('')}</div>`;
const hutsik = html => `<div class="hutsik"><span class="kuboa biraka" aria-hidden="true"></span><div>${html}</div></div>`;
// «Bezeroa presaka»: deadline counted in hours from the assignment; delivering in time earns the matxura's bonus.
// Nestro's real setback (migrazioa-06) takes nestro_orduak off the deadline.
const muga = e => e.matxurak?.epea_orduak ? new Date(new Date(e.esleipen_data).getTime() + (e.matxurak.epea_orduak - (e.nestro_orduak ?? 0)) * 3600e3) : null;
const garaiz = e => !!muga(e) && !!e.entrega_data && new Date(e.entrega_data) <= muga(e);
const nestroTxipa = e => e.nestro_testua ? `<span class="nestro-txipa" title="Nestroren oztopoa">😈 ${esc(e.nestro_testua)}</span>` : '';
function epea(e) {
  const m = muga(e);
  if (!m) return '';
  if (e.entrega_data) return garaiz(e) ? `<span class="epea ondo">${ik('denbora')} Garaiz entregatua · bonusa +${e.matxurak.bonusa}</span>` : '<span class="epea pasata">⌛ Berandu entregatua</span>';
  return epeaFalta(m, e.matxurak.bonusa);
}
// Time left before the deadline; data-muga lets the ticker below refresh it without reloading the view.
function epeaFalta(m, bonusa) {
  const min = Math.round((m - Date.now()) / 60000);
  return min <= 0 ? '<span class="epea pasata">⌛ Epea pasata: bonusik ez</span>'
    : `<span class="epea${min < 1440 ? ' laster' : ''}" data-muga="${+m}" data-bonusa="${bonusa}">${min < 1440 ? an('denbora') : ik('denbora')} ${min >= 1440 ? `${Math.floor(min / 1440)} egun ` : ''}${Math.floor(min % 1440 / 60)} h ${min % 60} min · garaiz: +${bonusa}</span>`;
}
setInterval(() => document.querySelectorAll('.epea[data-muga]').forEach(el => { el.outerHTML = epeaFalta(+el.dataset.muga, el.dataset.bonusa); }), 30000);
// Timeline of one assignment: every step with its date (dates are set by the database trigger).
const denbora = e => `<ol class="denbora">${[['esleitua', e.esleipen_data], ['lanean', e.lanean_data], ['entregatua', e.entrega_data], ['ebaluatua', e.ebaluazio_data]]
  .map(([s, d], i) => `<li class="${d ? 'eginda' : ''}${s === e.egoera ? ' orain' : ''}"><b>${i + 1}. ${EGOERA[s]}</b><small>${data(d)}</small></li>`).join('')}</ol>`;
// Help desk: the group sets the priority; the teacher rates the customer's satisfaction (1–4 faces).
const LEHENTASUNA = { larria: '🔴 Larria', altua: '🟠 Altua', normala: '🔵 Normala', baxua: '⚪ Baxua' };
const KALITATEA = { 1: [ik('k1'), 'Ez dago pozik'], 2: [ik('k2'), 'Ados, baina…'], 3: [ik('k3'), 'Pozik'], 4: [ik('k4'), 'Oso eskertuta'] };
const aurpegia = k => k ? `<span class="aurpegia" title="${KALITATEA[k][1]}">${KALITATEA[k][0]}</span>` : '';
// Prestige: same formula as sailkapena() in migrazioa-04.sql, so a group sees its own even with the ranking hidden.
const prestigioa = zer => zer.filter(e => e.egoera === 'ebaluatua' && e.nota != null).reduce((s, e) => s + Math.round(e.nota * 10) + ([0, 0, 5, 10, 20][e.kalitatea] ?? 0), 0);
const maila = p => [[600, ik('m-maisua') + ' Maisua'], [300, ik('m-aditua') + ' Aditua'], [100, ik('m-teknikaria') + ' Teknikaria'], [0, ik('m-hasiberria') + ' Hasiberria']].find(([m]) => p >= m)[1];
const sailkapenTaula = r => `<h2>${ik('sailkapena')} Sailkapena</h2><table class="sailkapena"><tr><th>#</th><th>Taldea</th><th>Prestigioa</th><th>Konponduta</th><th>Batez besteko nota</th></tr>
  ${r.map((x, i) => `<tr${x.taldea === ni.izena ? ' class="gu"' : ''}><td>${(+x.prestigioa && [an('garaikurra'), ik('domina-2'), ik('domina-3')][i]) || i + 1}</td>
    <td>${esc(x.enpresa ?? x.taldea)}${x.enpresa ? ` <small>(${esc(x.taldea)})</small>` : ''}</td><td><b>${x.prestigioa}</b> <small>${maila(+x.prestigioa)}</small></td>
    <td>${x.konponduta}</td><td>${x.batez_bestekoa ?? '—'}</td></tr>`).join('')}</table>`;
// Badges («lorpenak»): computed from the group's own assignments, so nothing new is stored.
// shortcut: «Lehen ping-a» lives in this browser's localStorage (per PC); move it to Supabase if it must follow the group.
function intsigniak(zer) {
  const ebal = zer.filter(e => e.egoera === 'ebaluatua'), ent = zer.filter(e => e.entrega_data);
  return [
    ['Lehen ping-a', 'ping', !!localStorage.getItem('lorpena-ping-' + ni.id), 'Ping bat ondo egin sare-simulagailuan'],
    ['PC akatsik gabe', 'pc', !!localStorage.getItem('lorpena-pc-' + ni.id), 'PC muntaia bat akats kritikorik gabe ebaluatu'],
    ['Lehen entrega', 'entregak', ent.length > 0, 'Matxura bat entregatu'],
    ['Garaiz!', 'denbora', zer.some(garaiz), 'Matxura bat epea bukatu baino lehen entregatu'],
    ['Bezero pozik', 'k4', ebal.some(e => e.kalitatea === 4), '«Oso eskertuta» kalitatea lortu'],
    ['Bikain', 'domina-2', ebal.some(e => +e.nota >= 9), '9 edo gehiagoko nota bat'],
    ['10 konponduta', 'sailkapena', ebal.length >= 10, '10 matxura ebaluatuta'],
  ].map(([izena, ikonoa, lortua, azalpena]) => ({ izena, ikonoa, lortua, azalpena }));
}
const intsigniaZerrenda = l => `<ul class="intsigniak">${l.map(b => `<li class="${b.lortua ? 'lortua' : ''}" title="${b.azalpena}">${ik(b.ikonoa)}<span><b>${b.izena}</b><small>${b.lortua ? 'Lortuta' : b.azalpena}</small></span></li>`).join('')}</ul>`;
document.addEventListener('ping', e => { if (e.detail.ok && e.detail.bidea && ni?.id) localStorage.setItem('lorpena-ping-' + ni.id, '1'); });
document.addEventListener('pc-ondo', () => { if (ni?.id) localStorage.setItem('lorpena-pc-' + ni.id, '1'); });
// Duration of a matxura: 1–5 days, stored as hours from the assignment (matxurak.epea_orduak).
const iraupena = h => h ? (h % 24 ? `${h} h` : `${h / 24} egun`) : 'Epe gabe';
const iraupenAukerak = h => `<option value="">Epe gabe</option>${[1, 2, 3, 4, 5].map(d => `<option value="${d * 24}" ${h === d * 24 ? 'selected' : ''}>${d} egun</option>`).join('')}
  ${h && (h % 24 || h > 120) ? `<option value="${h}" selected>${h} h</option>` : ''}`;

let mezuaN = 0; // the emoji replacer rewrites the toast's text, so the timer matches by number, not by text
function mezua(testua, ona = false) {
  const m = $('#mezua'), n = ++mezuaN;
  m.textContent = testua; m.className = ona ? 'ona' : ''; m.hidden = !testua;
  if (testua) setTimeout(() => { if (n === mezuaN) m.hidden = true; }, ona ? 4000 : 8000);
}
// View Transitions: every view swap morphs. Named cards/rows (view-transition-name) slide to their new place,
// new ones grow in, removed ones shrink out (CSS ::view-transition-*). Awaited, so handlers attach to the new DOM.
const mugimendua = !!document.startViewTransition && !matchMedia('(prefers-reduced-motion: reduce)').matches;
let trantsizioa = null;
async function pantaila(html, el = app) {
  // A swap during a running transition (e.g. the list right after its page) goes straight in: the page morph already covers it.
  if (!mugimendua || trantsizioa || document.hidden) { el.innerHTML = html; return; }
  trantsizioa = document.startViewTransition(() => { el.innerHTML = html; });
  trantsizioa.finished.finally(() => { trantsizioa = null; });
  await trantsizioa.updateCallbackDone;
}
// Every Supabase call goes through here: show the error to the user (in Basque when we know it) and stop.
function ok({ data, error }) {
  if (error) {
    mezua(error.code === '23505' ? 'Hori lehendik badago (adib.: talde horrek badu matxura hau, edo avatar hori beste kide batek du).'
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
// PIN dialog (migrazioa-07). With `kideak` it also asks WHO (members that have a PIN). Resolves { kidea, pin } or null.
// berria: asks the new PIN twice (setting or changing it).
function pinEskatu(izenburua, { kideak = null, berria = false } = {}) {
  const d = $('#leihoa');
  d.innerHTML = `<header><h2>${ik('giltza')} ${esc(izenburua)}</h2><button type="button" data-x aria-label="Itxi">✕</button></header>
    <form class="pin-form">${kideak ? `<label>Nor zara? <select name="kidea" required>${kideak.map(k => `<option value="${k.id}">${esc(k.izena)}</option>`).join('')}</select></label>` : ''}
      <label>PINa (4 zenbaki) <input name="pin" type="password" inputmode="numeric" pattern="\\d{4}" maxlength="4" required autocomplete="off"></label>
      ${berria ? '<label>Errepikatu PINa <input name="pin2" type="password" inputmode="numeric" pattern="\\d{4}" maxlength="4" required autocomplete="off"></label>' : ''}
      <button class="nagusia">${ik('ondo')} Ados</button></form>`;
  return new Promise(res => {
    const f = d.querySelector('form'), itxi = v => { d.close(); res(v); };
    d.querySelector('[data-x]').onclick = () => itxi(null);
    d.onclose = () => res(null);
    f.onsubmit = ev => { ev.preventDefault();
      if (berria && f.pin.value !== f.pin2.value) return mezua('PINak ez datoz bat.');
      itxi({ kidea: f.kidea ? +f.kidea.value : null, pin: f.pin.value }); };
    if (!d.open) d.showModal(); f.querySelector('select, input').focus();
  });
}
// The RPCs of migrazioa-07 return an error text (or null): turn it into the usual error path.
const pinOk = r => { const e = ok(r); if (e) { mezua('🔒 ' + e); throw new Error(e); } };
// A member with a PIN changes only through kidea_aldatu(); without a PIN, directly (as before).
async function kideAldatu(k, aldaketak, pinDute, kendu = false) {
  if (!pinDute.has(k.id)) return ok(await (kendu ? sb.from('kideak').delete() : sb.from('kideak').update(aldaketak)).eq('id', k.id));
  const s = await pinEskatu(`${k.izena}: PINa`);
  if (!s) throw new Error('ezeztatuta');
  pinOk(await sb.rpc('kidea_aldatu', { p_kidea: k.id, p_pin: s.pin, p_aldaketak: aldaketak, p_kendu: kendu }));
}
// After a refresh, show the user which row their action changed.
function nabarmendu(sel) {
  const el = sel && app.querySelector(sel);
  if (!el) return;
  el.classList.add('aldatua');
  el.scrollIntoView({ block: 'center', behavior: 'smooth' });
}
function fitxaAktiboa(izena) {
  $('#nab').querySelectorAll('[data-i]').forEach(b => b.setAttribute('aria-current', fitxak[b.dataset.i][0] === izena ? 'page' : 'false'));
}

// ---------- Saioa ----------
let fitxak = [];
async function hasi() {
  const { data: { session } } = await sb.auth.getSession();
  if (!session) return saioa();
  ni = ok(await sb.from('profilak').select('*').eq('id', session.user.id).single());
  // Teacher accounts are created with a shared password: the first login asks for an own one (flag kept in the user's metadata).
  if (ni.rola === 'irakaslea' && !session.user.user_metadata?.pasahitza_aldatua) return pasahitzaAldatu();
  fitxak = {
    taldea: [['Gure matxurak', taldearenak], ['Tailerra', tailerraFitxa], ['📨 Matxura bidali', bezeroa], ['🧰 Tresnak', tresnak]],
    bezeroa: [['📨 Matxura bidali', bezeroa], ['🧰 Tresnak', tresnak]],
    irakaslea: [['Entregak', entregak], ['Matxurak', matxurak], ['🧰 Tresnak', tresnak]],
  }[ni.rola];
  $('#nab').innerHTML = fitxak.map(([t], i) => `<button data-i="${i}">${FITXA_IK[t] === 'bidali' ? an('bidali', 'gainean') : ik(FITXA_IK[t])}${t.replace(/^[^\p{L}]+/u, '')}</button>`).join('') +
    `<button id="gida-btn" title="Urratsez urratseko gida">${ik('gida')} Gida</button>${soinuBotoiak()}<span class="ni">${esc(ni.izena)}</span><button id="irten">Irten</button>`;
  $('#nab').querySelectorAll('[data-i]').forEach(b => b.onclick = () => fitxak[b.dataset.i][1]());
  $('#gida-btn').onclick = () => gida(0);
  $('#nab').querySelectorAll('[data-soinua]').forEach(b => b.onclick = () => {
    const k = b.dataset.soinua, bai = localStorage[k] !== 'bai';
    localStorage[k] = bai ? 'bai' : 'ez'; b.setAttribute('aria-pressed', bai);
    if (k === 'musika') { musikaJo(); $('#hurrengo-abestia').hidden = !bai; } else soinua('klik');
  });
  $('#hurrengo-abestia').onclick = () => musika.onended();
  $('#irten').onclick = async () => { await sb.auth.signOut(); location.reload(); };
  await fitxak[0][1]();
  if (ni.rola === 'irakaslea') sb.channel('entregak').on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'esleipenak', filter: 'egoera=eq.entregatua' }, ({ new: e }) => {
    mezua(`📤 Entrega berria: ${e.matxura_id}`, true); soinua('ondo');
    if ($('#nab [aria-current="page"]')?.textContent.includes('Entregak') && !document.activeElement?.matches('textarea, input, select')) entregak(e.id); // never wipe a half-typed form
  }).subscribe();
  if (ni.rola === 'taldea') sb.from('enpresak').select('izena').maybeSingle().then(({ data }) => mezua(`👋 Kaixo, ${data?.izena ?? ni.izena}! Ongi etorri berriro.`, true));
  const { INCIDENCES } = await import('./tresnak/praktika-datuak.js'), kasua = Math.floor(Date.now() / 864e5) % INCIDENCES.length;
  laguntzailea({ rola: ni.rola, gida: () => gida(0), joan: fitxa => fitxak.find(([t]) => t === fitxa)?.[1](),
    erronka: { izena: INCIDENCES[kasua].title, ireki: () => tresnak(2, { kasua }) } });
  if (!localStorage.getItem('gida-' + ni.rola)) gida(0);
}

function saioa() {
  $('#nab').innerHTML = '';
  app.innerHTML = `<form id="f" class="txartela saioa">
    <img src="irudiak/menua.png" alt="" class="maskota">
    <h1>Matxura Simulator</h1>
    <p class="leloa">Benetako bezeroak, benetako matxurak. Sartu zure kontuarekin.</p>
    <label>Erabiltzailea <input name="u" required autocomplete="username" placeholder="Erabiltzailea"></label>
    <label>Pasahitza <input name="p" type="password" required autocomplete="current-password" placeholder="Pasahitza"></label>
    <button class="nagusia">Sartu</button>
    <p class="laguntza">${ik('kideak')} <b>Taldeak:</b> idatzi taldearen kodea (<code>t1</code>, <code>t2</code>…).<br>
      🧑‍🏫 <b>Irakasleak eta bezeroak:</b> idatzi posta osoa.<br>
      📨 Matxura bat jakinarazi nahi duzu? Bezero eta talde kontuek «Matxura bidali» fitxa dute; konturik ez baduzu, eskatu irakasleari.</p>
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

function pasahitzaAldatu() {
  $('#nab').innerHTML = `<span class="ni">${esc(ni.izena)}</span><button id="irten">Irten</button>`;
  $('#irten').onclick = async () => { await sb.auth.signOut(); location.reload(); };
  app.innerHTML = `<form id="pf" class="txartela saioa">
    <h1>🔑 Zure pasahitza</h1>
    <p class="leloa">Lehen aldia da: jarri zuk bakarrik dakizun pasahitz bat (gutxienez 10 karaktere).</p>
    <label>Pasahitz berria <input name="p1" type="password" required minlength="10" autocomplete="new-password"></label>
    <label>Errepikatu <input name="p2" type="password" required minlength="10" autocomplete="new-password"></label>
    <button class="nagusia">Gorde eta sartu</button>
  </form>`;
  $('#pf').onsubmit = ev => {
    ev.preventDefault();
    const f = ev.target;
    if (f.p1.value !== f.p2.value) return mezua('Pasahitzak ez datoz bat');
    lanean(f, async () => {
      const { error } = await sb.auth.updateUser({ password: f.p1.value, data: { pasahitza_aldatua: true } });
      if (error) return mezua(error.message.includes('different') ? 'Pasahitz berriak zaharraren desberdina izan behar du' : error.message);
      mezua('🔑 Pasahitza aldatuta', true);
      await hasi();
    });
  };
}

// ---------- Gida (tutorial per portal) ----------
// [nav tab to open first (or null), text]. Kept as data so each portal's tour is easy to edit.
const GIDA = {
  irakaslea: [
    ['Matxurak', '1/5 · <b>Matxurak</b>: hemen kudeatzen dira matxura guztiak. Lehen aldian, sakatu «Inportatu katalogoa» eta aukeratu <code>katalogoa.json</code>.'],
    ['Matxurak', '2/5 · <b>Esleitu</b>: sakatu lerro bat, markatu taldeak eta «Esleitu». Fitxan bertan: <b>iraupena</b> (1-5 egun) eta <b>historia</b> (zein taldek konpondu duen).'],
    ['Entregak', '3/5 · <b>Entregak</b>: esleipen guztiak eta haien egoera. Sakatu lerro bat ibilbidea, fitxategiak eta ebazpen eredua ikusteko, eta jarri nota eta bezeroaren aurpegia (1-4): biek ematen dute prestigioa.'],
    ['Matxurak', '4/5 · <b>Bezeroen matxurak</b>: bezeroek edo taldeek «📨 Matxura bidali» fitxatik bidalitakoak hemen agertzen dira, 🆕 ikurrarekin eta goian. Esleitu talde bati.'],
    ['🧰 Tresnak', '5/5 · <b>Tresnak</b>: sare-simulagailua (diagrama logikoa eta fisikoa), PC muntaia eta matxura praktika, aplikazioaren barruan. Taldeek matxura barrutik irekitzen dituzte eta emaitza entregari atxikitzen diote; zuk entregan ikusiko duzu (irudia + «🔍 Simulagailuan ireki»). Gida berriro: «❔ Gida».'],
  ],
  taldea: [
    ['Gure matxurak', '1/5 · <b>Gure matxurak</b>: zuen matxura-mahaia. Lerro bakoitzean aldatu <b>lehentasuna</b> eta <b>arduraduna</b> (taldekide bat), ordenatu eta iragazi. Egutegiak epeak erakusten ditu. Ondo eta garaiz entregatzeak <b>prestigioa</b> ematen du.'],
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

// ---------- Taldea: the workshop (isometric lobby, tresnak/tailerra.js) ----------
// Where each member's avatar goes: the tool of their open matxura picks the table; waiting for a grade = sofa.
function kidearenLana(k, zer) {
  const nireak = zer.filter(e => e.arduraduna === k.id);
  const irekiak = nireak.filter(e => ['esleitua', 'lanean'].includes(e.egoera)).sort((a, b) => mugaMs(a) - mugaMs(b));
  if (irekiak.length) {
    const e = irekiak[0], tr = new Set(irekiak.flatMap(x => tresnakMatxuran(x.matxurak))), falta = mugaMs(e) - Date.now();
    return { toki: tr.has(0) ? 'sare' : tr.has(1) ? 'tailer' : 'mahaia', testua: `${e.matxura_id} · ${e.matxurak.izenburua}`,
      larria: falta < 0 ? 'pasata' : falta < 864e5 ? 'gaur' : null };
  }
  const zain = nireak.find(e => e.egoera === 'entregatua');
  return zain ? { toki: 'sofa', testua: `${zain.matxura_id}: ebaluazioaren zain` } : null;
}
async function tailerraFitxa() {
  const n = ++bista; fitxaAktiboa('Tailerra');
  await pantaila(goiburua('Tailerra', 'Zuen avatarrak, bakoitza bere matxuraren lekuan. Sakatu avatar bat eta gero lurra edo altzari bat hara eramateko. Xehetasunak «Legenda» atalean.')
    + '<div id="tailerra"></div><p class="ni-kidea"><span id="ni-kidea"></span> <button data-nor></button></p><ul class="tailer-kideak" id="tailer-kideak"></ul><p class="laguntza" id="avatarrik-gabe"></p>'
    + `<details class="txartela legenda" ${localStorage.getItem('tailer-legenda') ? '' : 'open'}><summary>${ik('gida')} Legenda</summary><ul>
      <li><b>Mahaiak</b>: matxura bat «Lanean» duenak bere ordenagailuan idazten du.</li>
      <li><b>Sare-mahaia eta racka</b>: sare-simulagailua irekitzen dute. <b>Tailer-mahaia</b>: PC muntaia.</li>
      <li><b>Iragarki-taula</b>: matxura irekiak, epe hurbilenetik. <b>Lorpenen taula</b> (eskuineko horma): zuen intsigniak.</li>
      <li><b>Sofa eta telebista</b>: ebaluazioaren zain. <b>Hozkailua / makina</b>: askaria. <b>Alfonbra</b>: aura farmeatu.</li>
      <li><b>!</b> horia: epea 24 h baino gutxiagoan; gorria: epea pasata. Bunbuiloak: entregak eta notak.</li>
      <li><b>Nestro</b>: noizean behin agertzen da. Irakasleak askatzen badu, benetako oztopoa dakar (−12 h edo baldintza berri bat).</li>
      <li><b>Zure avatarra</b>: sakatu «Nor zara?» eta idatzi zure PINa; ordenagailu horretatik zure avatarra bakarrik mugi dezakezu.</li>
      <li><b>Kamera</b>: gurpila = zooma · erdiko edo eskuineko botoia sakatuta = mugitu. Gelakideen mugimenduak zuzenean ikusten dira.</li></ul></details>`);
  app.querySelector('.legenda').ontoggle = () => localStorage.setItem('tailer-legenda', '1');
  if (n !== bista) return;
  let zer = [], kideak = [];
  const datuak = async () => {
    [zer, kideak] = await Promise.all([sb.from('esleipenak').select('*, matxurak(*)').then(ok), sb.from('kideak').select('*').order('id').then(ok)]);
    const [ez, enp] = await Promise.all([sb.from('irakasle_esaldiak').select('avatarra, esaldiak').then(ok),
      sb.from('enpresak').select('izena').maybeSingle().then(ok)]);
    const esaldiak = Object.fromEntries(ez.map(x => [x.avatarra, x.esaldiak]));
    const gabe = kideak.filter(k => !k.avatarra).map(k => esc(k.izena));
    const oharra = $('#avatarrik-gabe');
    if (oharra) oharra.innerHTML = !kideak.length ? 'Tailerra hutsik dago: gehitu kideak eta aukeratu bakoitzaren avatarra «Gure matxurak» → Taldekideak atalean.'
      : gabe.length ? `Avatarrik gabe: ${gabe.join(', ')}. Aukeratu bat «Gure matxurak» → Taldekideak atalean.` : '';
    const lanak = kideak.map(k => ({ ...k, lana: kidearenLana(k, zer) }));
    // Roster under the scene: who is where, at a glance; a click selects that avatar in the room.
    const ul = $('#tailer-kideak');
    if (ul) ul.innerHTML = lanak.filter(k => k.avatarra).map(k => `<li><button data-kide="${k.id}" class="${k.lana?.larria ?? ''}">
      <span class="aurpegia" style="background-image:url(irudiak/avatarrak/jokoa/${k.avatarra}.png)" aria-hidden="true"></span>
      <span><b>${esc(k.izena)}</b><small>${k.lana ? esc(k.lana.testua) : 'Atsedenaldia'}</small></span></button></li>`).join('');
    // Events the scene turns into bubbles or a Nestro visit (only the ones newer than this PC last saw).
    const gertaerak = zer.flatMap(e => [
      e.entrega_data && { data: e.entrega_data, kidea: e.arduraduna, testua: `${e.matxura_id} entregatuta!` },
      e.ebaluazio_data && e.nota != null && { data: e.ebaluazio_data, kidea: e.arduraduna, testua: `${e.matxura_id}: ${+e.nota} nota!` },
      e.nestro_data && { data: e.nestro_data, kidea: e.arduraduna, mota: 'nestro', testua: e.nestro_testua }].filter(Boolean));
    return { kideak: lanak, esaldiak, enpresa: enp?.izena ?? ni.izena, intsigniak: intsigniak(zer), prestigioa: prestigioa(zer), gertaerak };
  };
  const { tailerra } = await import(`./tresnak/tailerra.js${V}`);
  if (n !== bista) return;
  // Realtime: a teammate's move (broadcast) and any change to our assignments (RLS keeps other groups' rows out).
  const kanala = sb.channel('tailerra-' + ni.id);
  // «Who are you?»: a member unlocks this PC with their PIN; from then on only their avatar moves from here.
  // shortcut: the unlocked member lives in localStorage (moves are not stored, only shown); check the PIN per move if moves ever count.
  const giltza = 'ni-kidea-' + ni.id;
  const nireKidea = () => { const id = +localStorage.getItem(giltza); return kideak.some(k => k.id === id) ? id : null; };
  const norErakutsi = () => { const k = kideak.find(k => k.id === nireKidea());
    $('#ni-kidea').innerHTML = k ? `${ik('kidea')} Ordenagailu honetan: <b>${esc(k.izena)}</b>. Zure avatarra bakarrik mugi dezakezu.` : `${ik('giltza')} Zure avatarra mugitzeko, esan nor zaren (zure PINarekin).`;
    $('[data-nor]').textContent = k ? 'Ez naiz ni' : 'Nor zara?'; };
  const norZara = async () => {
    if (nireKidea()) { localStorage.removeItem(giltza); return norErakutsi(); }
    const pinak = new Set(ok(await sb.rpc('pinak_ditu')).map(Number)), aukerak = kideak.filter(k => pinak.has(k.id));
    if (!aukerak.length) return mezua('Lehenengo, jarri PIN bat zure kideari: «Gure matxurak» → Taldekideak → PINa jarri.');
    const s = await pinEskatu('Nor zara?', { kideak: aukerak });
    if (!s) return;
    try { pinOk(await sb.rpc('pin_egiaztatu', { p_kidea: s.kidea, p_pin: s.pin })); } catch { return; }
    localStorage.setItem(giltza, s.kidea); norErakutsi(); t.hautatu(s.kidea); mezua(`👋 Kaixo, ${kideak.find(k => k.id === s.kidea).izena}!`, true);
  };
  const t = await tailerra($('#tailerra'), { datuak, soinua, onTaula: () => taulaLeihoa(zer, kideak), onTresna: i => tresnak(i), nirea: nireKidea, onNorZara: norZara,
    onLorpenak: () => lorpenLeihoa(zer), onMugitu: (id, m) => kanala.send({ type: 'broadcast', event: 'mugitu', payload: { id, m } }) });
  kanala.on('broadcast', { event: 'mugitu' }, ({ payload }) => t.mugitu(payload.id, payload.m))
    .on('postgres_changes', { event: '*', schema: 'public', table: 'esleipenak' }, () => t.freskatu()).subscribe();
  const garbitu = setInterval(() => { if (!$('#tailerra')) { clearInterval(garbitu); sb.removeChannel(kanala); } }, 5e3);
  $('#tailer-kideak').onclick = e => { const b = e.target.closest('[data-kide]'); if (b) t.hautatu(b.dataset.kide); };
  norErakutsi(); $('[data-nor]').onclick = norZara;
}
function lorpenLeihoa(zer) {
  const d = $('#leihoa');
  d.innerHTML = `<header><h2>${ik('sailkapena')} Lorpenak</h2><button data-x aria-label="Itxi">✕</button></header>${intsigniaZerrenda(intsigniak(zer))}`;
  d.querySelector('[data-x]').onclick = () => d.close();
  if (!d.open) d.showModal();
}
// The notice board: every unfinished matxura, nearest deadline first, with who has it.
function taulaLeihoa(zer, kideak) {
  const d = $('#leihoa'), zain = zer.filter(e => e.egoera !== 'ebaluatua').sort((a, b) => mugaMs(a) - mugaMs(b));
  d.innerHTML = `<header><h2>${ik('egutegia')} Iragarki-taula</h2><button data-x aria-label="Itxi">✕</button></header>
    ${zain.length ? `<table><thead><tr><th>Matxura</th><th>Arduraduna</th><th>Egoera</th><th>Epea</th></tr></thead><tbody>${zain.map(e => `<tr>
      <td><b>${esc(e.matxura_id)}</b> ${esc(e.matxurak.izenburua)}</td><td>${esc(kideak.find(k => k.id === e.arduraduna)?.izena ?? '—')}</td>
      <td>${egoera(e.egoera)}</td><td>${epea(e) || '—'}</td></tr>`).join('')}</tbody></table>` : '<p>Ez dago matxurarik zain. Lan bikaina!</p>'}`;
  d.querySelector('[data-x]').onclick = () => d.close();
  if (!d.open) d.showModal();
}

// ---------- Taldea: the group's help desk ----------
// File picker with a Basque label: the native one speaks the browser's language. The chosen names show in <small> (listener at the end).
const fitxBotoia = (testua, attrs) => `<span class="fitxategia"><label class="botoia">${testua}<input type="file" ${attrs} hidden></label><small>Fitxategirik ez</small></span>`;
const mugaMs = e => muga(e)?.getTime() ?? 9e15; // no deadline sorts last
let hila = null; // month shown in the group's calendar

async function taldearenak() {
  const n = ++bista; fitxaAktiboa('Gure matxurak');
  const [zer, sailk, kideak, enpresa] = await Promise.all([
    sb.from('esleipenak').select('*, matxurak(*)').order('esleipen_data', { ascending: false }).order('id').then(ok),
    sb.rpc('sailkapena').then(ok), // empty unless the teacher turned the ranking on
    sb.from('kideak').select('*').order('id').then(ok),
    sb.from('enpresak').select('*').maybeSingle().then(ok)]);
  const pinDute = new Set(ok(await sb.rpc('pinak_ditu')).map(Number));
  const bideak = [...kideak.map(k => k.argazkia), enpresa?.logoa].filter(Boolean);
  const url = Object.fromEntries(bideak.length ? ok(await BUCKET.createSignedUrls(bideak, 3600)).map(s => [s.path, s.signedUrl]) : []);
  if (n !== bista) return;
  const kont = k => zer.filter(e => k.includes(e.egoera)).length, prest = prestigioa(zer);
  const kidea = id => kideak.find(k => k.id === id);
  hila ??= new Date(new Date().getFullYear(), new Date().getMonth(), 1);
  await pantaila('<i class="hasiera" hidden></i>' + goiburua(`<span class="agurra">${an('agurra', 'hiru')} Kaixo,</span> ${esc(enpresa?.izena ?? ni.izena)}!`,
      'Zuen matxura-mahaia: lehenetsi, banatu taldekideen artean eta entregatu epea bukatu baino lehen. Sakatu lerro bat irekitzeko.',
      url[enpresa?.logoa] ? `<img class="enpresa-logoa" src="${esc(url[enpresa.logoa])}" alt="${esc(enpresa.izena)}">` : '') +
    zenbakiak([[kont(['esleitua']), 'Hasteko', 'gorria'], [kont(['lanean']), 'Lanean', 'horia'], [kont(['entregatua']), 'Zuzentzeko zain'],
      [kont(['ebaluatua']), 'Ebaluatuta', 'berdea'], [prest, `Prestigioa · ${maila(prest)}`, 'prestigioa']]) +
    `<details class="txartela lorpenak"><summary>${ik('sailkapena')} Lorpenak (${intsigniak(zer).filter(b => b.lortua).length}/${intsigniak(zer).length})</summary>${intsigniaZerrenda(intsigniak(zer))}</details>` +
    (zer.length ? `<div class="mahaia"><section>
      <form class="iragazkiak" id="ir">
        <label>Egoera <select name="egoera"><option value="irekiak">Irekiak</option><option value="">Guztiak</option>
          ${['esleitua', 'lanean', 'entregatua', 'ebaluatua'].map(s => `<option value="${s}">${EGOERA[s]}</option>`).join('')}</select></label>
        <label>Lehentasuna <select name="lehentasuna"><option value="">Guztiak</option>${Object.entries(LEHENTASUNA).map(([k, t]) => `<option value="${k}">${t}</option>`).join('')}</select></label>
        <label>Arduraduna <select name="arduraduna"><option value="">Guztiak</option><option value="-">Esleitu gabe</option>
          ${kideak.map(k => `<option value="${k.id}">${esc(k.izena)}</option>`).join('')}</select></label>
        <label>Ordena <select name="ordena"><option value="lehentasuna">Lehentasuna</option><option value="epea">Epea</option><option value="berriak">Berrienak</option></select></label>
        <label>Bilatu <input name="bilatu" type="search" placeholder="Izenburua, kodea…"></label></form>
      <div id="zerrenda"></div></section>
      <aside class="txartela egutegia" id="egutegia" aria-label="Epeen egutegia"></aside></div>`
    : hutsik(`Oraindik ez duzue matxurarik. Irakasleak esleitzen dizkizuenean hemen agertuko dira.<br>
       Bitartean, probatu <button data-tresnak>${ik('tresnak')} Tresnak</button> fitxako simulagailuak.`)) +
    (sailk.length ? sailkapenTaula(sailk) : '') + `
    <h2>${ik('enpresa')} Enpresa</h2>
    <form id="enp" class="txartela enpresa">
      <div class="enpresa-aurrebista">${url[enpresa?.logoa] ? `<img src="${esc(url[enpresa.logoa])}" alt="">` : ik('enpresa')}</div>
      <div><label>Enpresaren izena <input name="izena" required maxlength="60" value="${esc(enpresa?.izena ?? '')}" placeholder="Adib.: Bit Konponketak"></label>
        ${fitxBotoia(`${ik('logoa')} Logoa aukeratu`, 'name="logoa" accept="image/*"')}
        <p class="laguntza">Logoa zuen orrian eta PC muntaiako fakturetan agertzen da. Saioa hastean enpresaren izenarekin agurtuko zaituztegu.</p>
        <button class="nagusia">${ik('gorde')} Gorde enpresa</button></div></form>
    <h2>${ik('kideak')} Taldekideak</h2>
    <div class="sareta kideak">${kideak.map(k => `<div class="txartela kidea" style="view-transition-name:kide-${k.id}">
      <label class="argazkia" title="Argazkia aldatu">${url[k.argazkia] ? `<img src="${esc(url[k.argazkia])}" alt="">` : ik('kidea')}
        <input type="file" accept="image/*" data-argazkia="${k.id}" hidden><small>${ik('argazkia')} Aldatu</small></label>
      ${k.avatarra ? `<span class="avatarra" style="background-image:url(irudiak/avatarrak/jokoa/${k.avatarra}.png)" aria-hidden="true"></span>` : ''}
      <label>Avatarra <select data-avatarra="${k.id}"><option value="">— aukeratu gabe</option>${AVATARRAK.map(a => `<option value="${a}" ${a === k.avatarra ? 'selected' : ''} ${a !== k.avatarra && kideak.some(x => x.avatarra === a) ? 'disabled' : ''}>${a[0].toUpperCase() + a.slice(1)}</option>`).join('')}</select></label>
      <strong>${esc(k.izena)}</strong>${k.kargua ? `<em>${esc(k.kargua)}</em>` : ''}<small>${esc(k.deskribapena)}</small>
      <small class="kide-matxurak">🛠️ ${zer.filter(e => e.arduraduna === k.id && e.egoera !== 'ebaluatua').length} matxura irekita</small>
      <span class="kide-botoiak"><button data-pin="${k.id}" title="${pinDute.has(k.id) ? 'PINa aldatu' : 'Kide honen ekintzak PIN batekin babestu'}">${ik('giltza')} ${pinDute.has(k.id) ? 'PINa aldatu' : 'PINa jarri'}</button>
      <button data-kide-kendu="${k.id}" class="arriskua">Kendu</button></span>${pinDute.has(k.id) ? '' : '<small class="pin-falta">Ez du PINik: edonork alda dezake.</small>'}</div>`).join('')}
      <form id="kidea" class="txartela" style="view-transition-name:kide-berria"><label>Izena <input name="izena" required maxlength="60"></label>
        <label>Kargua <input name="kargua" maxlength="60" placeholder="Sare-arduraduna, bozeramailea…"></label>
        <label>Bestelakoak <textarea name="deskribapena" rows="2" maxlength="500" placeholder="Indarguneak, interesak…"></textarea></label>
        ${fitxBotoia(`${ik('argazkia')} Argazkia aukeratu`, 'name="argazkia" accept="image/*"')}
        <button class="nagusia">${ik('gehitu')} Gehitu kidea</button></form></div>`);

  const ir = $('#ir');
  const zerrenda = async () => {
    const f = Object.fromEntries(new FormData(ir)), b = f.bilatu.trim().toLowerCase(), L = Object.keys(LEHENTASUNA);
    const ikusi = zer.filter(e => (f.egoera === 'irekiak' ? e.egoera !== 'ebaluatua' : !f.egoera || e.egoera === f.egoera)
        && (!f.lehentasuna || e.lehentasuna === f.lehentasuna) && (!f.arduraduna || String(e.arduraduna ?? '-') === f.arduraduna)
        && (!b || `${e.matxura_id} ${e.matxurak?.izenburua ?? ''}`.toLowerCase().includes(b)))
      .sort({ lehentasuna: (x, y) => L.indexOf(x.lehentasuna) - L.indexOf(y.lehentasuna) || mugaMs(x) - mugaMs(y),
        epea: (x, y) => mugaMs(x) - mugaMs(y), berriak: () => 0 }[f.ordena]);
    const aukerak = (e, eremua) => eremua === 'lehentasuna'
      ? Object.entries(LEHENTASUNA).map(([k, t]) => `<option value="${k}" ${k === e.lehentasuna ? 'selected' : ''}>${t}</option>`).join('')
      : `<option value="">— inor ez</option>${kideak.map(k => `<option value="${k.id}" ${k.id === e.arduraduna ? 'selected' : ''}>${esc(k.izena)}</option>`).join('')}`;
    await pantaila(ikusi.length ? `<table class="mahai-taula"><tr><th>Matxura</th><th>Lehentasuna</th><th>Arduraduna</th><th>Egoera</th><th>Epea</th><th>Emaitza</th></tr>
      ${ikusi.map(e => !e.matxurak ? `<tr class="blokeatua"><td colspan="6">${ik('blokeatuta')} <b>${esc(e.matxura_id)}</b> · Blokeatuta (escape room): konpondu aurreko matxura 5 edo gehiagorekin.</td></tr>` : `
      <tr data-id="${e.id}" class="klik e-${e.egoera}" style="view-transition-name:esl-${e.id}"><td><span class="ikonoa">${IKONOA[e.matxurak.kategoria] ?? '🛠️'}</span>${e.matxurak.aurrekoa && e.egoera === 'esleitua' ? an('desblokeatu', 'hiru') : ''}
          <b>${esc(e.matxurak.izenburua)}</b><br><small>${esc(e.matxura_id)} · ${esc(e.matxurak.bezeroa ?? '')} · <span class="zailtasuna" title="Zailtasuna">${'●'.repeat(e.matxurak.zailtasuna ?? 0)}</span></small>
          <br><small class="hurrengoa">${HURRENGOA[e.egoera] ?? ''}</small></td>
        ${['lehentasuna', 'arduraduna'].map(er => `<td><select data-eremua="${er}" data-e="${e.id}" aria-label="${er}" ${e.egoera === 'ebaluatua' ? 'disabled' : ''}>${aukerak(e, er)}</select></td>`).join('')}
        <td>${egoera(e.egoera)}</td><td>${muga(e) ? `<small>${data(muga(e))}</small><br>` : '<small>Epe gabe</small>'}${epea(e)}${nestroTxipa(e)}</td>
        <td>${e.nota != null ? `<b class="nota">${e.nota}</b> ${aurpegia(e.kalitatea)}` : ''}</td></tr>`).join('')}</table>`
      : hutsik('Ez dago matxurarik iragazki hauekin.'), $('#zerrenda'));
    $('#zerrenda').querySelectorAll('tr[data-id]').forEach(r => r.onclick = ev => ev.target.closest('select') || esleipena(r.dataset.id));
    $('#zerrenda').querySelectorAll('[data-eremua]').forEach(s => s.onchange = () => {
      const e = zer.find(x => String(x.id) === s.dataset.e), eremua = s.dataset.eremua, balioa = eremua === 'arduraduna' ? (s.value ? +s.value : null) : s.value;
      lanean(s.closest('tr'), async () => {
        try {
          ok(await sb.from('esleipenak').update({ [eremua]: balioa }).eq('id', e.id));
          e[eremua] = balioa;
          mezua(eremua === 'lehentasuna' ? `${e.matxura_id}: ${LEHENTASUNA[balioa]}` : `${e.matxura_id} → ${kidea(balioa)?.izena ?? 'inor ez'}`, true);
        } finally { zerrenda(); egutegia(); } // on failure the select goes back to the stored value
      });
    });
  };
  // Very basic month calendar: on each day, the open matxurak whose deadline ends that day.
  const egutegia = () => {
    const el = $('#egutegia');
    if (!el) return;
    const u = hila.getFullYear(), h = hila.getMonth(), hutsuneak = (new Date(u, h, 1).getDay() + 6) % 7, egunak = new Date(u, h + 1, 0).getDate();
    const gaur = new Date().toDateString(), irekiak = zer.filter(e => e.egoera !== 'ebaluatua' && muga(e));
    el.innerHTML = `<header><button data-hil="-1" aria-label="Aurreko hilabetea">‹</button><b>${hila.getFullYear()}ko ${'urtarrila otsaila martxoa apirila maiatza ekaina uztaila abuztua iraila urria azaroa abendua'.split(' ')[hila.getMonth()]}</b>
        <button data-hil="1" aria-label="Hurrengo hilabetea">›</button></header>
      <div class="egunak">${['al', 'ar', 'az', 'og', 'or', 'lr', 'ig'].map(x => `<small>${x}</small>`).join('')}${'<span></span>'.repeat(hutsuneak)}
      ${Array.from({ length: egunak }, (_, i) => { const d = new Date(u, h, i + 1), es = irekiak.filter(e => muga(e).toDateString() === d.toDateString());
        return `<span class="${d.toDateString() === gaur ? 'gaur' : ''}"><i>${i + 1}</i>${es.map(e => `<button data-id="${e.id}" class="lehen-${e.lehentasuna}${mugaMs(e) < Date.now() ? ' pasata' : ''}"
          title="${esc(e.matxura_id)} · ${esc(e.matxurak?.izenburua ?? '')}">${esc(e.matxura_id.replace(/^KAT-/, ''))}</button>`).join('')}</span>`; }).join('')}${'<span></span>'.repeat(42 - hutsuneak - egunak)}</div>
      <p class="laguntza">${ik('egutegia')} Egun bakoitzean, egun horretan epea bukatzen zaien matxurak. ${irekiak.length ? '' : 'Oraingoz ez dago epedun matxurarik.'}</p>`;
    el.querySelectorAll('[data-hil]').forEach(b => b.onclick = () => { hila = new Date(u, h + +b.dataset.hil, 1); egutegia(); });
    el.querySelectorAll('[data-id]').forEach(b => b.onclick = () => esleipena(b.dataset.id));
  };
  if (ir) { ir.oninput = zerrenda; ir.onsubmit = ev => ev.preventDefault(); zerrenda(); egutegia(); }

  $('#enp').onsubmit = ev => {
    ev.preventDefault();
    const f = ev.target;
    lanean(f, async () => {
      const fitx = f.logoa.files[0];
      let logoa = enpresa?.logoa ?? null;
      if (fitx) {
        logoa = `${ni.id}/enpresa/logoa-${Date.now()}.webp`;
        ok(await BUCKET.upload(logoa, await irudiTxikitu(fitx, 512), { contentType: 'image/webp' }));
      }
      ok(await sb.from('enpresak').upsert({ taldea: ni.id, izena: f.izena.value.trim(), logoa }));
      if (fitx && enpresa?.logoa) await BUCKET.remove([enpresa.logoa]); // the old logo is no longer referenced
      mezua(`🏢 ${f.izena.value.trim()} gordeta`, true);
      await taldearenak();
    });
  };
  $('#kidea').onsubmit = ev => {
    ev.preventDefault();
    const f = ev.target;
    lanean(f, async () => {
      const k = ok(await sb.from('kideak').insert({ izena: f.izena.value.trim(), kargua: f.kargua.value.trim(), deskribapena: f.deskribapena.value.trim() }).select().single());
      if (f.argazkia.files[0]) await argazkiaIgo(k, f.argazkia.files[0]);
      mezua(`👥 ${k.izena} gehituta`, true);
      await taldearenak();
    });
  };
  app.querySelectorAll('[data-argazkia]').forEach(i => i.onchange = () => i.files[0] &&
    lanean(i.closest('.kidea'), async () => { try { await argazkiaIgo(kideak.find(x => String(x.id) === i.dataset.argazkia), i.files[0], pinDute); } finally { await taldearenak(); } }));
  // The unique index (migrazioa-05) is the real guard; disabled options only spare a round trip.
  app.querySelectorAll('[data-avatarra]').forEach(s => s.onchange = () => lanean(s.closest('.kidea'), async () => {
    try { await kideAldatu(kideak.find(x => String(x.id) === s.dataset.avatarra), { avatarra: s.value || null }, pinDute); }
    finally { await taldearenak(); } // on a rejected pick the select goes back to the saved value
  }));
  app.querySelectorAll('[data-kide-kendu]').forEach(b => b.onclick = () => {
    const k = kideak.find(x => String(x.id) === b.dataset.kideKendu);
    if (confirm(`${k.izena} taldetik kendu? Bere matxurak arduradunik gabe geratuko dira.`)) lanean(b.parentElement, async () => {
      await kideAldatu(k, {}, pinDute, true);
      if (k.argazkia) await BUCKET.remove([k.argazkia]);
      await taldearenak();
    });
  });
  app.querySelectorAll('[data-pin]').forEach(b => b.onclick = async () => {
    const k = kideak.find(x => String(x.id) === b.dataset.pin), zaharra = pinDute.has(k.id) ? await pinEskatu(`${k.izena}: PIN zaharra`) : { pin: null };
    const berria = zaharra && await pinEskatu(`${k.izena}: PIN berria`, { berria: true });
    if (berria) lanean(b.parentElement, async () => {
      pinOk(await sb.rpc('pin_jarri', { p_kidea: k.id, p_pin: berria.pin, p_zaharra: zaharra.pin }));
      mezua(`🔑 ${k.izena}: PINa gordeta. Ez esan inori!`, true); await taldearenak();
    });
  });
  app.querySelector('[data-tresnak]')?.addEventListener('click', () => tresnak());
}

// Photos and logos shrink in the browser to WebP, so a phone picture never fills the bucket. Faces are cropped square.
async function irudiTxikitu(fitx, max, karratua = false) {
  const i = await createImageBitmap(fitx), s = Math.min(i.width, i.height);
  const [sx, sy, sw, sh] = karratua ? [(i.width - s) / 2, (i.height - s) / 2, s, s] : [0, 0, i.width, i.height];
  const k = Math.min(1, max / Math.max(sw, sh)), c = Object.assign(document.createElement('canvas'), { width: Math.round(sw * k), height: Math.round(sh * k) });
  c.getContext('2d').drawImage(i, sx, sy, sw, sh, 0, 0, c.width, c.height);
  return new Promise(r => c.toBlob(r, 'image/webp', .85));
}
async function argazkiaIgo(k, fitx, pinDute = new Set()) {
  const bidea = `${ni.id}/kideak/${k.id}-${Date.now()}.webp`;
  ok(await BUCKET.upload(bidea, await irudiTxikitu(fitx, 256, true), { contentType: 'image/webp' }));
  try { await kideAldatu(k, { argazkia: bidea }, pinDute); } catch (e) { await BUCKET.remove([bidea]); throw e; } // wrong PIN: drop the upload
  if (k.argazkia) await BUCKET.remove([k.argazkia]); // the old photo is no longer referenced
}
// The group's company for the PC invoice, with the logo inlined (the invoice is a standalone file).
async function enpresaDatuak() {
  if (ni.rola !== 'taldea') return null;
  const e = (await sb.from('enpresak').select('izena, logoa').maybeSingle()).data;
  if (!e?.logoa) return e;
  const { data: blob } = await BUCKET.download(e.logoa);
  return { ...e, logoa: blob && await new Promise(r => { const fr = new FileReader(); fr.onload = () => r(fr.result); fr.readAsDataURL(blob); }) };
}

// Shared by group (edit) and teacher (grade).
async function esleipena(id) {
  const n = ++bista;
  const e = ok(await sb.from('esleipenak').select('*, matxurak(*), profilak(izena), kidea:kideak(izena)').eq('id', id).single());
  const m = e.matxurak, ira = ni.rola === 'irakaslea', itxita = e.egoera === 'ebaluatua' || ira;
  if (!m) { mezua('🔒 Matxura hau blokeatuta dago: konpondu aurrekoa lehenik.'); return taldearenak(); }
  const karpeta = `${e.taldea}/${e.id}`;
  const fitx = ok(await BUCKET.list(karpeta));
  const estekak = fitx.length ? ok(await BUCKET.createSignedUrls(fitx.map(f => `${karpeta}/${f.name}`), 3600)) : [];
  const ebazpena = ira ? (await sb.from('ebazpenak').select('ebazpen_eredua').eq('matxura_id', m.id).maybeSingle()).data : null;
  const kideak = ira ? ok(await sb.from('kideak').select('id, izena, kargua').eq('taldea', e.taldea).order('id')) : [];
  if (n !== bista) return;

  await pantaila(`
    <button class="atzera">← Atzera</button> <button class="atzera" data-inprimatu title="Gorde PDF gisa edo inprimatu">${ik('inprimatu')} Inprimatu / PDF</button>
    ${denbora(e)}<p class="matxura-meta"><span class="lehentasuna ${e.lehentasuna}">${ik('l-' + e.lehentasuna)} ${LEHENTASUNA[e.lehentasuna].replace(/^\S+ /, '')}</span>
      <span>${ik('kidea')} ${esc(e.kidea?.izena ?? 'Arduradunik gabe')}</span><span>${ik('denbora')} ${iraupena(m?.epea_orduak)}</span>${epea(e)}${nestroTxipa(e)}</p>
    <div class="xehetasuna"><div>
    <article class="txartela matxura-xehe">
      <p class="matxura-goia"><span class="ikonoa">${IKONOA[m.kategoria] ?? '🛠️'}</span>${egoera(e.egoera)} <small>${esc(m.id)} · ${esc(KATEGORIA[m.kategoria] ?? '')} · ${'●'.repeat(m.zailtasuna ?? 0)}</small></p>
      <h1>${esc(m.izenburua)}</h1>
      ${ira ? `<p><b>Taldea:</b> ${esc(e.profilak.izena)}${kideak.length ? ` (${kideak.map(k => esc(k.izena) + (k.kargua ? ` – ${esc(k.kargua)}` : '')).join(', ')})` : ''} · <b>Entregatua:</b> ${data(e.entrega_data)}${e.entregatzailea ? ` (${esc(kideak.find(k => k.id === e.entregatzailea)?.izena ?? '?')})` : ''}</p>` : ''}
      <blockquote><b>${esc(m.bezeroa ?? 'Bezeroa')}:</b> ${esc(m.deskribapena)}</blockquote>
      ${m.entregagarriak.length ? `<h2>Zer entregatu</h2><ul>${m.entregagarriak.map(x => `<li>${estekatu(x)}</li>`).join('')}</ul>` : ''}
      ${m.vm_behar_da ? `<p class="oharra">Makina birtuala behar da: esportatu <code>.ova</code> gisa, igo zuen Drive edo OneDrive-ra, partekatu irakaslearekin eta itsatsi esteka behean.</p>` : ''}
      ${itxita ? '' : `<div class="tresna-botoiak"><b>${ik('tresnak')} Tresnak:</b>
        ${TRESNAK.slice(0, 2).map(([t], i) => `<button data-tresna="${i}" class="${gomendatua(m, i) ? 'nagusia' : ''}">${tresnaIzena(i)}${i === 0 && m.igorredes_eszenatokia ? ` · ${esc(m.igorredes_eszenatokia)}` : ''}${i === 1 && pcBezeroa(m) ? ' · bezeroa kargatuta' : ''}</button>`).join('')}
        <small>Emaitza «${ik('atxiki')} Atxiki entregara» botoiarekin gehitzen da hemengo fitxategietara.</small></div>`}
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
      ${itxita ? '' : `<p class="eremu-izena">Igo fitxategiak (gehienez 10 MB bakoitza: argazkiak, PDF, txt…)</p>
        ${fitxBotoia(`${ik('atxiki')} Aukeratu fitxategiak`, 'name="fitx" multiple')}
        <div class="botoiak"><button name="ekintza" value="lanean">${an('gorde', 'gainean')} Gorde</button>
        <button name="ekintza" value="entregatua" class="nagusia">${ik('entregak')} Entregatu</button></div>`}
      ${e.egoera === 'ebaluatua' && !ira ? `<p class="oharra"><b>Nota: ${e.nota}</b>${e.kalitatea ? ` · ${aurpegia(e.kalitatea)} Bezeroa: ${KALITATEA[e.kalitatea][1]}` : ''}<br>${esc(e.iruzkina)}</p>` : ''}
    </form>
    ${ira ? `<form id="eb" class="txartela">
      <label>Nota (0-10) <input name="nota" type="number" min="0" max="10" step="0.25" value="${e.nota ?? ''}" required></label>
      <fieldset class="aurpegiak"><legend>Bezeroaren gogobetetasuna (kalitatea → prestigioa)</legend>
        ${Object.entries(KALITATEA).map(([k, [i, t]]) => `<label><input type="radio" name="kalitatea" value="${k}" required ${+k === e.kalitatea ? 'checked' : ''}><span>${i}</span><small>${t}</small></label>`).join('')}</fieldset>
      <label>Iruzkina <textarea name="iruzkina" rows="3">${esc(e.iruzkina)}</textarea></label>
      ${garaiz(e) ? `<label class="aukera"><input type="checkbox" name="bonusa" ${e.egoera === 'ebaluatua' ? '' : 'checked'}> ${ik('denbora')} Garaiz entregatua: gehitu bonusa (+${m.bonusa}, gehienez 10)</label>` : ''}
      <button class="nagusia">✅ Ebaluatu</button></form>` : ''}</div></div>`);

  app.querySelector('.atzera').onclick = () => ira ? entregak() : taldearenak();
  app.querySelector('[data-inprimatu]').onclick = () => print();
  app.querySelectorAll('[data-tresna]').forEach(b => b.onclick = () => tresnaMatxuran(e, +b.dataset.tresna));
  // Open an attached topology read-only-ish in the simulator (a scratch copy: changes don't touch the delivery).
  app.querySelectorAll('[data-ikusi]').forEach(b => b.onclick = () => lanean(b.parentElement, async () => {
    const r = await fetch(estekak[b.dataset.ikusi].signedUrl);
    localStorage.setItem('sarea-ikusi', await r.text());
    ++bista; await pantaila(`<button class="atzera">← Atzera</button><h1>🔍 ${esc(m.id)} · ${esc(e.profilak?.izena ?? '')}: sarea</h1>
      <p class="laguntza">Entregatutako topologiaren kopia: aldaketak ez dira entregan gordetzen.</p><div id="tresna"></div>`);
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
      if (ekintza === 'entregatua') { // signed by a member with their PIN (migrazioa-07); who delivered is recorded
        const pinak = new Set(ok(await sb.rpc('pinak_ditu')).map(Number)), sinatzaileak = ok(await sb.from('kideak').select('id, izena').order('id')).filter(k => pinak.has(k.id));
        if (!sinatzaileak.length) { mezua('🔒 Entregatzeko, kide batek PINa izan behar du: «Gure matxurak» → Taldekideak → PINa jarri.'); throw new Error('PINik ez'); }
        const s = await pinEskatu('Nork entregatzen du?', { kideak: sinatzaileak });
        if (!s) throw new Error('ezeztatuta');
        pinOk(await sb.rpc('entregatu', { p_esleipena: e.id, p_kidea: s.kidea, p_pin: s.pin, p_ibilbidea: f.ibilbidea.value, p_estekak: f.estekak.value }));
      } else ok(await sb.from('esleipenak').update({ ibilbidea: f.ibilbidea.value, estekak: f.estekak.value, egoera: ekintza }).eq('id', e.id));
      if (ekintza === 'entregatua') soinua('ondo');
      mezua(ekintza === 'entregatua' ? '📤 Entregatuta! Irakasleak ebaluatu arte alda dezakezue.' : `💾 Gordeta${igotzeko.length ? ` (${igotzeko.length} fitxategi)` : ''}`, true);
      await esleipena(e.id);
    });
  };
  if (ira) $('#eb').onsubmit = ev => {
    ev.preventDefault();
    lanean(ev.target, async () => {
      // The bonus box starts unticked on a re-grade, so a bonus already inside the grade is not added twice.
      const nota = Math.min(10, +ev.target.nota.value + (ev.target.bonusa?.checked ? +m.bonusa : 0));
      ok(await sb.from('esleipenak').update({ nota, kalitatea: +ev.target.kalitatea.value, iruzkina: ev.target.iruzkina.value, egoera: 'ebaluatua' }).eq('id', e.id));
      mezua(`✅ ${e.profilak.izena} · ${m.id}: ${nota} nota gordeta${ev.target.bonusa?.checked ? ' (bonusa barne)' : ''}`, true);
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
  await pantaila((ni.rola === 'bezeroa' ? '<i class="hasiera" hidden></i>' : '') + goiburua('📨 Matxura bidali', 'Zure ordenagailuak edo sareak arazoren bat badu, deskribatu hemen. Irakasleak talde bati esleituko dio eta taldeak konponduko du.') + `
    <div class="bi-zutabe"><form id="f" class="txartela">
      <label>Zure izena <input name="bezeroa" required maxlength="80" value="${ni.rola === 'taldea' ? '' : esc(ni.izena)}"></label>
      <label>Laburpena <input name="izenburua" required maxlength="120" placeholder="Adib.: Ordenagailuak ez du pizten"></label>
      <label>Zer gertatzen da?
        <textarea name="deskribapena" rows="6" required placeholder="Zer gertatzen da? Noiztik? Zer egin duzu dagoeneko? Mezurik agertzen da?"></textarea></label>
      <button class="nagusia">${an('bidali', 'gainean')} Bidali</button>
    </form>
    <div><ol class="bidea-pausoak"><li><b>Berria</b><span>Zure mezua iritsi da</span></li><li><b>Esleitua</b><span>Talde bat lanean</span></li><li><b>Konponduta</b><span>Irakasleak ebaluatuta</span></li></ol></div></div>
    <h2>Nire matxurak</h2>
    ${nireak.length ? `<table><tr><th>Kodea</th><th>Laburpena</th><th>Egoera</th><th>Data</th></tr>
    ${nireak.map(m => `<tr data-m="${esc(m.id)}"><td>${esc(m.id)}</td><td>${esc(m.izenburua)}</td><td>${egoera(m.egoera)}</td><td>${data(m.sortze_data)}</td></tr>`).join('')}</table>`
    : hutsik('Oraindik ez duzu matxurarik bidali.')}`);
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
  const [zer, sailk, ezarp, esaldiakEzarp, taldeak, prezioEzarp, { PC_CATALOG }] = await Promise.all([
    sb.from('esleipenak').select('id, egoera, nota, kalitatea, iruzkina, esleipen_data, lanean_data, entrega_data, ebaluazio_data, nestro_orduak, nestro_testua, matxurak(id, izenburua, epea_orduak, bonusa), profilak(izena)')
      .order('entrega_data', { ascending: false, nullsFirst: false }).order('id').then(ok),
    sb.rpc('sailkapena').then(ok),
    sb.from('ezarpenak').select('balioa').eq('gakoa', 'sailkapena').maybeSingle().then(ok),
    sb.from('irakasle_esaldiak').select('*').then(ok),
    sb.from('profilak').select('id, izena').eq('rola', 'taldea').order('izena').then(ok),
    sb.from('ezarpenak').select('balioa').eq('gakoa', 'pc_prezioak').maybeSingle().then(ok), import('./tresnak/pc-datuak.js')]);
  const prezioak = prezioEzarp?.balioa?.prezioak ?? {};
  if (n !== bista) return;
  const nireEsaldiak = esaldiakEzarp.find(x => x.irakaslea === ni.id), libreAvatarrak = IRAKASLEAK.filter(a => !esaldiakEzarp.some(x => x.avatarra === a));
  const babesEgunak = localStorage.babeskopia ? Math.floor((Date.now() - +localStorage.babeskopia) / 864e5) : null;
  const zuzentzeko = zer.filter(e => e.egoera === 'entregatua').length;
  const notak = zer.filter(e => e.nota != null).map(e => +e.nota);
  await pantaila('<i class="hasiera" hidden></i>' + goiburua('Entregak', zuzentzeko ? `${ik('inportatu')} <b>${zuzentzeko}</b> entrega zuzentzeko. Sakatu lerro bat irekitzeko.` : 'Ez dago zuzentzeko entregarik. Sakatu lerro bat irekitzeko.',
    `<div class="goiburu-ekintzak"><button data-csv ${zer.length ? '' : 'disabled'}>${ik('deskargatu')} Notak (CSV / Excel)</button>
      <label class="aukera"><input type="checkbox" data-sailk ${ezarp?.balioa === true ? 'checked' : ''}> ${ik('sailkapena')} Sailkapena taldeei erakutsi</label></div>`) + (zer.length ?
    zenbakiak([[zuzentzeko, 'Zuzentzeko', 'gorria'], [zer.filter(e => ['esleitua', 'lanean'].includes(e.egoera)).length, 'Esleituta edo lanean', 'horia'],
      [notak.length, 'Ebaluatuta', 'berdea'], [notak.length ? (notak.reduce((a, b) => a + b, 0) / notak.length).toFixed(1) : '—', 'Batez besteko nota']]) + `
    <table><tr><th>Taldea</th><th>Matxura</th><th>Egoera</th><th>Entregatua</th><th>Nota</th><th>Kalitatea</th></tr>
    ${zer.map(e => `<tr data-id="${e.id}" class="klik"><td>${esc(e.profilak.izena)}</td><td>${esc(e.matxurak.id)} · ${esc(e.matxurak.izenburua)}</td>
      <td>${egoera(e.egoera)}</td><td>${data(e.entrega_data)}${garaiz(e) ? ' ' + ik('denbora') : ''}</td><td>${e.nota ?? ''}</td><td>${aurpegia(e.kalitatea)}</td></tr>`).join('')}</table>` + sailkapenTaula(sailk)
    : hutsik(`Oraindik ez dago esleipenik. Joan <button data-joan="Matxurak">Matxurak</button> fitxara eta esleitu matxura bat talde bati.`))
    + `<details class="txartela"><summary>${ik('editatu')} Lobbyko esaldiak (irakasleen bisitak)</summary>
      <form id="esaldiak"><p class="laguntza">Zure avatarra noizean behin taldeen gelan agertzen da eta hemengo esaldi bat esaten du, zoriz. Zureak bakarrik ikusten eta aldatzen dituzu. Esaldi bat lerro bakoitzeko (gehienez 40, 120 karaktere).</p>
      ${nireEsaldiak ? `<p><b>Zure avatarra:</b> ${nireEsaldiak.avatarra[0].toUpperCase() + nireEsaldiak.avatarra.slice(1)}</p>`
        : libreAvatarrak.length ? `<label>Zure avatarra (behin betiko) <select name="avatarra">${libreAvatarrak.map(a => `<option value="${a}">${a[0].toUpperCase() + a.slice(1)}</option>`).join('')}</select></label>`
        : '<p class="laguntza">Bi avatarrak hartuta daude.</p>'}
      <label>Zure esaldiak <textarea name="esaldiak" rows="6" placeholder="Zer moduz doa matxura?\nGogoratu epea!\nDokumentatu dena, mesedez.">${esc((nireEsaldiak?.esaldiak ?? []).join('\n'))}</textarea></label>
      <button class="nagusia">${ik('gorde')} Gorde esaldiak</button></form></details>
    <details class="txartela"><summary>${ik('abisua')} Nestro askatu (benetako oztopoa)</summary>
      <p class="laguntza">Nestrok taldearen matxura ireki bat aukeratzen du zoriz: epea badu, 12 ordu kentzen dizkio; ez badu, baldintza gehigarri bat jartzen dio. Taldeak ezin du desegin. Taldearen tailerrean Nestro agertuko da.</p>
      <form id="nestro" style="display:flex;gap:.5rem;flex-wrap:wrap"><select name="taldea">${taldeak.map(t => `<option value="${t.id}">${esc(t.izena)}</option>`).join('')}</select>
      <button class="arriskua">${ik('abisua')} Nestro askatu</button></form></details>
    <details class="txartela" ${babesEgunak === null || babesEgunak >= 7 ? 'open' : ''}><summary>${ik('deskargatu')} Babeskopia ${babesEgunak === null ? '(inoiz ez)' : `(azkena duela ${babesEgunak} egun)`}</summary>
      <p class="laguntza">Supabase doakoak ez du babeskopiarik egiten. Astean behin, deskargatu datu guztiak JSON fitxategi batean eta gorde Drive-n. <b>Soluzioak ere badaramatza: ez partekatu.</b> Entregen fitxategiak (bucket-a) ez daude barne.</p>
      <button data-babeskopia>${ik('deskargatu')} Deskargatu babeskopia (JSON)</button></details>
    <details class="txartela"><summary>${ik('faktura')} PC muntaiako prezioak ${prezioEzarp ? `(eguneratua: ${esc(prezioEzarp.balioa.data)})` : '(katalogokoak, 2026)'}</summary>
      <form id="prezioak"><p class="laguntza">Pieza bakoitza lerro batean: <code>kodea = prezioa</code>. Aldatu zenbakia bakarrik; # ondorengoa iruzkina da. Taldeek data hau ikusiko dute txostenean eta fakturan.</p>
      <textarea name="z" rows="12" spellcheck="false" style="width:100%;font-family:ui-monospace,monospace">${Object.values(PC_CATALOG).flat().map(p => `${p.id} = ${prezioak[p.id] ?? p.price}  # ${esc(p.name)}`).join('\n')}</textarea>
      <button class="nagusia">${ik('gorde')} Gorde prezioak</button></form></details>`);
  app.querySelectorAll('[data-id]').forEach(r => r.onclick = () => esleipena(r.dataset.id));
  app.querySelector('[data-joan]')?.addEventListener('click', () => matxurak());
  app.querySelector('[data-csv]').onclick = () => deskargatu(notakCsv(zer), `notak-${new Date().toISOString().slice(0, 10)}.csv`);
  app.querySelector('[data-sailk]').onchange = ev => lanean(ev.target.parentElement, async () => {
    ok(await sb.from('ezarpenak').upsert({ gakoa: 'sailkapena', balioa: ev.target.checked }));
    mezua(ev.target.checked ? '🏆 Taldeek sailkapena ikusten dute orain' : '🏆 Sailkapena ezkutatuta taldeentzat', true);
  });
  app.querySelector('#nestro').onsubmit = ev => {
    ev.preventDefault();
    const t = ev.target.taldea;
    if (confirm(`Nestro ${t.selectedOptions[0].text} taldearen kontra askatu? Ezin da desegin.`)) lanean(ev.target, async () => {
      const r = ok(await sb.rpc('nestro_askatu', { p_taldea: t.value }));
      mezua(r ? `😈 ${t.selectedOptions[0].text} · ${r.matxura_id}: ${r.testua}` : `${t.selectedOptions[0].text} taldeak ez du matxura irekirik: Nestro aspertu egin da.`, !!r);
    });
  };
  app.querySelector('[data-babeskopia]').onclick = ev => lanean(ev.target, async () => {
    const taulak = ['profilak', 'matxurak', 'ebazpenak', 'esleipenak', 'kideak', 'enpresak', 'ezarpenak', 'pc_bezeroak', 'lanak'];
    const datuak = Object.fromEntries(await Promise.all(taulak.map(async t => [t, ok(await sb.from(t).select('*'))])));
    deskargatu(new Blob([JSON.stringify({ data: new Date().toISOString(), ...datuak }, null, 1)], { type: 'application/json' }), `matxura-babeskopia-${new Date().toISOString().slice(0, 10)}.json`);
    localStorage.babeskopia = Date.now(); mezua('💾 Babeskopia deskargatuta. Gorde Drive-n.', true);
  });
  app.querySelector('#prezioak').onsubmit = ev => {
    ev.preventDefault();
    const z = Object.fromEntries([...ev.target.z.value.matchAll(/^\s*([\w.-]+)\s*=\s*(\d+(?:[.,]\d+)?)/gm)].map(m => [m[1], +m[2].replace(',', '.')]));
    if (!Object.keys(z).length) return mezua('Ez dago prezio baliodunik: «kodea = prezioa» formatua erabili.');
    lanean(ev.target, async () => { ok(await sb.from('ezarpenak').upsert({ gakoa: 'pc_prezioak', balioa: { data: new Date().toISOString().slice(0, 10), prezioak: z } }));
      mezua(`💾 ${Object.keys(z).length} prezio gordeta`, true); });
  };
  app.querySelector('#esaldiak').onsubmit = ev => {
    ev.preventDefault();
    const avatarra = nireEsaldiak?.avatarra ?? ev.target.avatarra?.value;
    if (!avatarra) return;
    const esaldiak = ev.target.esaldiak.value.split('\n').map(x => x.trim().slice(0, 120)).filter(Boolean).slice(0, 40);
    lanean(ev.target, async () => { ok(await sb.from('irakasle_esaldiak').upsert({ irakaslea: ni.id, avatarra, esaldiak })); mezua('💾 Esaldiak gordeta', true); await entregak(); });
  };
  nabarmendu(argi && `tr[data-id="${argi}"]`);
}
// CSV for Excel in Spanish/Basque locale: «;» separator, decimal comma, BOM so accents survive.
function notakCsv(zer) {
  // A cell starting with = + - @ would run as a formula in Excel: prefix it with '.
  const g = v => `"${String(v ?? '').replace(/^[=+\-@]/, "'$&").replace(/"/g, '""')}"`, d = v => v ? new Date(v).toLocaleString('eu') : '';
  const lerroak = [['Taldea', 'Kodea', 'Matxura', 'Egoera', 'Esleitua', 'Lanean', 'Entregatua', 'Ebaluatua', 'Garaiz', 'Nota', 'Kalitatea (1-4)', 'Iruzkina'],
    ...zer.map(e => [e.profilak?.izena, e.matxurak?.id, e.matxurak?.izenburua, EGOERA[e.egoera], d(e.esleipen_data), d(e.lanean_data), d(e.entrega_data),
      d(e.ebaluazio_data), muga(e) ? (garaiz(e) ? 'bai' : 'ez') : '', e.nota == null ? '' : String(+e.nota).replace('.', ','), e.kalitatea, e.iruzkina])];
  return new Blob(['\ufeff' + lerroak.map(l => l.map(g).join(';')).join('\r\n')], { type: 'text/csv;charset=utf-8' });
}

async function matxurak(argi, ireki) {
  const n = ++bista; fitxaAktiboa('Matxurak');
  const [zer, taldeak, pcb, { PC_CLIENTS }] = await Promise.all([
    // id as tiebreak: catalogue rows share one sortze_data, and a tie lets Postgres reshuffle rows after every update.
    sb.from('matxurak').select('*, esleipenak(id, egoera, taldea, nota, kalitatea, entrega_data, profilak(izena))').order('sortze_data', { ascending: false }).order('id').then(ok),
    sb.from('profilak').select('id, izena').eq('rola', 'taldea').order('izena').then(ok),
    sb.from('pc_bezeroak').select('*').order('izena').then(ok),
    import('./tresnak/pc-datuak.js'),
  ]);
  const leihoa = m => matxuraLeihoa(m, taldeak, zer, [...PC_CLIENTS.map(c => [c.id, `${c.avatar} ${c.name} · ${c.budget} €`]), ...pcb.map(c => [c.id, `${c.avatarra} ${c.izena} · ${c.aurrekontua} € (zurea)`])]);
  if (n !== bista) return;
  // New customer tickets first: they are the ones waiting for the teacher.
  zer.sort((a, b) => (b.jatorria === 'bezeroa' && b.egoera === 'berria') - (a.jatorria === 'bezeroa' && a.egoera === 'berria'));
  const berriak = zer.filter(m => m.jatorria === 'bezeroa' && m.egoera === 'berria').length;
  await pantaila(goiburua('Matxurak', 'Katalogoa, bezeroen eskaerak eta esleipenak.') + `
    ${taldeak.length ? '' : '<p class="oharra">⚠️ Ez dago talde-konturik. Sortu Supabase-n (Authentication → Add user): <code>t1@matxura.test</code>, <code>t2@matxura.test</code>…</p>'}
    ${berriak ? `<p class="oharra">${ik('berria')} <b>${berriak}</b> bezero-matxura berri esleitzeko (goian).</p>` : ''}
    <div class="tresna-barra">
      <details class="txartela distira"><summary>${ik('gehitu')} Matxura berria</summary>
        <form id="f">
          <label>Izenburua <input name="izenburua" required></label>
          <label>Bezeroa <input name="bezeroa" placeholder="Adib.: Miren, administrazioa"></label>
          <label>Deskribapena (bezeroaren hitzak) <textarea name="deskribapena" rows="4" required></textarea></label>
          <label>Kategoria <select name="kategoria">${Object.entries(KATEGORIA).map(([k, v]) => `<option value="${k}">${v}</option>`).join('')}</select></label>
          <label>Zailtasuna <select name="zailtasuna"><option>1</option><option>2</option><option>3</option></select></label>
          <label>${ik('denbora')} Iraupena (esleitzen denetik) <select name="epea">${iraupenAukerak(null)}</select></label>
          <label>Zer entregatu (bat lerro bakoitzeko) <textarea name="entregagarriak" rows="3"></textarea></label>
          <label><input type="checkbox" name="vm"> Makina birtuala behar da</label>
          <label>IGORREDES eszenatokia (aukerakoa) <input name="igorredes" placeholder="casa, oficina, empresa…"></label>
          <label>Ebazpen eredua (ikasleek ez dute ikusiko) <textarea name="ebazpena" rows="4"></textarea></label>
          <button class="nagusia">Sortu</button>
        </form></details>
      <label class="txartela botoi-txartela">${ik('inportatu')} Inportatu katalogoa (katalogoa.json)<input type="file" id="kat" accept=".json" hidden><span class="botoia">Aukeratu fitxategia</span></label>
      <details class="txartela"><summary>🖥️ PC muntaiako bezeroak (${pcb.length} zureak)</summary>
        ${pcb.length ? `<ul class="pc-bezeroak">${pcb.map(c => `<li>${esc(c.avatarra)} <b>${esc(c.izena)}</b> · ${c.aurrekontua} € · ${esc(c.testuingurua)}
          <button data-pcb-kendu="${esc(c.id)}" class="arriskua">Ezabatu</button></li>`).join('')}</ul>` : '<p class="laguntza">Sortu bezero berriak: ikasleek PC muntaian ikusiko dituzte, eta matxura bati lotu diezaiekezu (matxuraren fitxan, «Aukerak»).</p>'}
        <form id="pcb">
          <label>Izena <input name="izena" required maxlength="60"></label>
          <label>Avatarra (emoji) <input name="avatarra" maxlength="8" value="🧑"></label>
          <label>Testuingurua <input name="testuingurua" maxlength="80" placeholder="Adib.: Okindegia, ikaslea, gamerra"></label>
          <label>Aurrekontua (€) <input name="aurrekontua" type="number" min="100" max="20000" required></label>
          <label>Gehienez (€, hutsik = +% 10) <input name="gehienez" type="number" min="100" max="22000"></label>
          <label>Beharrak (bezeroaren hitzak) <textarea name="beharrak" rows="3" required maxlength="1000"></textarea></label>
          <label>RAM gutxienez (GB, aukerakoa) <input name="min_ram" type="number" min="4" max="512"></label>
          <label>Biltegia gutxienez (GB, aukerakoa) <input name="min_biltegia" type="number" min="64" max="100000"></label>
          <label class="aukera"><input type="checkbox" name="gpu_behar"> GPU dedikatua behar du</label>
          <label>Pista (ikasleek ikusten dute) <input name="pista" maxlength="500"></label>
          <button class="nagusia">${ik('gehitu')} Sortu bezeroa</button>
        </form></details>
    </div>
    ${zer.length ? `<p class="laguntza">${zer.length} matxura. Sakatu lerro bat xehetasun guztiak ikusteko, talde bati edo gehiagori esleitzeko edo esleipena kentzeko.</p>
    <table><tr><th>Kodea</th><th>Matxura</th><th>Jatorria</th><th>Egoera</th><th>Taldeak</th><th></th></tr>
    ${zer.map(m => `<tr data-m="${esc(m.id)}" class="klik" style="view-transition-name:m-${esc(m.id).replace(/[^\w-]/g, '_')}"><td>${esc(m.id)}</td><td>${m.jatorria === 'bezeroa' && m.egoera === 'berria' ? ik('berria') + ' ' : ''}${esc(m.izenburua)}<br><small>${esc(KATEGORIA[m.kategoria] ?? 'kategoriarik gabe')}</small> ${tresnaTxipak(m)}${m.epea_orduak ? ` <span class="tresna-txipa">${ik('denbora')} ${iraupena(m.epea_orduak)}</span>` : ''}${m.aurrekoa ? ` <span class="tresna-txipa">${ik('katea')} ${esc(m.aurrekoa)}</span>` : ''}</td>
      <td>${esc(m.jatorria)}</td><td>${egoera(m.egoera)}</td><td>${m.esleipenak.map(e => `${esc(e.profilak?.izena)}${e.egoera === 'ebaluatua' ? (e.nota >= 5 ? ' ✅' : ' ❌') : ''}`).join(', ') || '—'}</td>
      <td><button>Ireki / esleitu</button></td></tr>`).join('')}</table>`
    : hutsik('Ez dago matxurarik. Hasteko, sakatu goiko «📥 Inportatu katalogoa» eta aukeratu <code>katalogoa.json</code>, edo sortu bat «➕ Matxura berria»-rekin.')}`);
  nabarmendu(argi && `tr[data-m="${argi}"]`);
  app.querySelectorAll('tr[data-m]').forEach(r => r.onclick = () => leihoa(zer.find(m => m.id === r.dataset.m)));
  if (ireki) leihoa(zer.find(m => m.id === argi));
  const zbk = v => v === '' ? null : +v;
  $('#pcb').onsubmit = ev => {
    ev.preventDefault();
    const f = ev.target;
    lanean(f, async () => {
      ok(await sb.from('pc_bezeroak').insert({ izena: f.izena.value.trim(), avatarra: f.avatarra.value.trim() || '🧑', testuingurua: f.testuingurua.value.trim(),
        aurrekontua: +f.aurrekontua.value, gehienez: zbk(f.gehienez.value), beharrak: f.beharrak.value.trim(), min_ram: zbk(f.min_ram.value),
        min_biltegia: zbk(f.min_biltegia.value), gpu_behar: f.gpu_behar.checked, pista: f.pista.value.trim() }));
      mezua(`🖥️ ${f.izena.value.trim()} bezeroa sortuta: PC muntaian agertzen da`, true);
      await matxurak();
    });
  };
  app.querySelectorAll('[data-pcb-kendu]').forEach(b => b.onclick = () => {
    if (confirm('Bezero hau ezabatu? Lotuta dituen matxurek bezerorik gabe geratuko dira.')) lanean(b.parentElement, async () => {
      ok(await sb.from('pc_bezeroak').delete().eq('id', b.dataset.pcbKendu)); await matxurak();
    });
  });

  $('#f').onsubmit = ev => {
    ev.preventDefault();
    const f = ev.target;
    lanean(f, async () => {
      const [m] = ok(await sb.from('matxurak').insert({
        jatorria: 'irakaslea', izenburua: f.izenburua.value, bezeroa: f.bezeroa.value, deskribapena: f.deskribapena.value,
        kategoria: f.kategoria.value, zailtasuna: +f.zailtasuna.value, vm_behar_da: f.vm.checked, igorredes_eszenatokia: f.igorredes.value || null, epea_orduak: f.epea.value ? +f.epea.value : null,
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
      igorredes_eszenatokia: k.igorredes_eszenatokia ?? null,
      // Absent in the JSON → keep what the teacher set in the app (upsert would otherwise write NULL).
      aurrekoa: 'aurrekoa' in k ? k.aurrekoa : lehen[k.matxura_id]?.aurrekoa ?? null,
      pc_bezeroa: 'pc_bezeroa' in k ? k.pc_bezeroa : lehen[k.matxura_id]?.pc_bezeroa ?? null }));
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
const tresnaTxipak = m => tresnakMatxuran(m).map(i => `<span class="tresna-txipa">${tresnaIzena(i)}</span>`).join(' ');

// Full matxura card for the teacher: everything about it, plus assign to several groups or unassign.
function matxuraLeihoa(m, taldeak, zer, pcAukerak) {
  const d = $('#leihoa'), esleituak = new Set(m.esleipenak.map(e => e.taldea));
  const libreak = taldeak.filter(t => !esleituak.has(t.id));
  d.innerHTML = `<header><h2>${esc(m.id)} · ${esc(m.izenburua)}</h2><button data-x aria-label="Itxi">✕</button></header>
    <p class="laguntza">${egoera(m.egoera)} · ${esc(m.jatorria)} · ${IKONOA[m.kategoria] ?? '🛠️'} ${esc(KATEGORIA[m.kategoria] ?? 'kategoriarik gabe')}
      · zailtasuna <span class="zailtasuna">${'●'.repeat(m.zailtasuna ?? 0) || '—'}</span>${m.bezeroa ? ` · ${ik('kidea')} ${esc(m.bezeroa)}` : ''} · ${data(m.sortze_data)}</p>
    <h3>Bezeroaren mezua</h3><p class="testua">${esc(m.deskribapena)}</p>
    ${m.entregagarriak?.length ? `<h3>Zer entregatu</h3><ul>${m.entregagarriak.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : ''}
    <h3>Tresnak</h3><p>${tresnaTxipak(m) || '—'}${m.igorredes_eszenatokia ? ` · eszenatokia: <b>${esc(m.igorredes_eszenatokia)}</b>` : ''}${m.vm_behar_da ? ' · 💻 Makina birtuala behar da' : ''}</p>
    <details id="ebazpena"><summary>${ik('blokeatuta')} Ebazpen eredua (ikasleek ez dute ikusten)</summary><pre>Kargatzen…</pre></details>
    <details ${m.epea_orduak || m.aurrekoa || m.pc_bezeroa ? 'open' : ''}><summary>${ik('aukerak')} Aukerak: iraupena, escape room, PC bezeroa</summary>
      <form id="aukerak" class="aukerak">
        <label>${ik('denbora')} Iraupena, esleitzen denetik (taldeek egutegian ikusten dute) <select name="epea">${iraupenAukerak(m.epea_orduak)}</select></label>
        <label>Bonusa garaiz entregatzeagatik (notari gehitzen zaio) <input name="bonusa" type="number" min="0" max="5" step="0.25" value="${m.bonusa ?? 1}"></label>
        <label>${ik('katea')} Escape room: aurreko matxura (hura 5+ konpondu arte blokeatuta) <select name="aurrekoa"><option value="">— bat ere ez</option>
          ${zer.filter(x => x.id !== m.id).map(x => `<option value="${esc(x.id)}" ${x.id === m.aurrekoa ? 'selected' : ''}>${esc(x.id)} · ${esc(x.izenburua)}</option>`).join('')}</select></label>
        <label>🖥️ PC muntaian kargatzen den bezeroa <select name="pc"><option value="">— bat ere ez</option>
          ${pcAukerak.map(([id, t]) => `<option value="${esc(id)}" ${id === pcBezeroa(m) ? 'selected' : ''}>${esc(t)}</option>`).join('')}</select></label>
        <button>${ik('gorde')} Gorde aukerak</button></form></details>
    <h3>${ik('historia')} Historia: ${m.esleipenak.filter(e => e.egoera === 'ebaluatua' && e.nota >= 5).length}/${m.esleipenak.length} taldek konponduta</h3>
    ${m.esleipenak.length ? `<table class="historia"><tr><th>Taldea</th><th>Egoera</th><th>Entregatua</th><th>Nota</th><th>Kalitatea</th><th>Konponduta</th><th></th></tr>
      ${m.esleipenak.map(e => `<tr><td>${esc(e.profilak?.izena)}</td><td>${egoera(e.egoera)}</td><td>${data(e.entrega_data)}</td><td>${e.nota ?? '—'}</td>
        <td>${aurpegia(e.kalitatea) || '—'}</td><td>${e.egoera !== 'ebaluatua' ? '⏳' : e.nota >= 5 ? '✅ Bai' : '❌ Ez'}</td>
        <td><button data-kendu="${e.id}" class="arriskua">Kendu</button></td></tr>`).join('')}</table>` : '<p>Oraindik talde bati ere ez.</p>'}
    ${libreak.length ? `<form id="esleitu"><fieldset><legend>Esleitu talde hauei</legend>
      ${libreak.map(t => `<label class="aukera"><input type="checkbox" value="${t.id}"> ${esc(t.izena)}</label>`).join('')}</fieldset>
      <button class="nagusia">Esleitu hautatutakoei</button></form>` : '<p class="laguntza">Talde guztiek dute matxura hau.</p>'}
    <p><button data-ezabatu class="arriskua">${ik('ezabatu')} Matxura ezabatu</button></p>`;
  d.querySelector('[data-x]').onclick = () => d.close();
  d.querySelector('[data-ezabatu]').onclick = () => {
    const n = m.esleipenak.length;
    if (!confirm(`${m.id} · ${m.izenburua}

Betiko ezabatu? Ebazpen eredua${n ? ` eta ${n} esleipen (entregak eta notak barne)` : ''} ere ezabatuko dira. Ezin da desegin.`
      + (m.jatorria === 'katalogoa' ? '\n\nKatalogoa berriro inportatzen bada, berriz agertuko da.' : ''))) return;
    lanean(d, async () => {
      ok(await sb.from('matxurak').delete().eq('id', m.id)); // esleipenak and ebazpenak go with it (on delete cascade)
      d.close(); mezua(`🗑️ ${m.id} ezabatuta`, true); await matxurak();
    });
  };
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
      if (m.esleipenak.length === 1 && m.egoera !== 'berria') ok(await sb.from('matxurak').update({ egoera: 'berria' }).eq('id', m.id));
      mezua(`🗑️ ${m.id}: ${izena} taldearen esleipena kenduta`, true);
      await matxurak(m.id, true);
    });
  });
  d.querySelector('#aukerak').onsubmit = ev => {
    ev.preventDefault();
    const a = ev.target;
    lanean(d, async () => {
      ok(await sb.from('matxurak').update({ epea_orduak: a.epea.value ? +a.epea.value : null, bonusa: +a.bonusa.value || 0,
        aurrekoa: a.aurrekoa.value || null, pc_bezeroa: a.pc.value || null }).eq('id', m.id));
      mezua(`⚙️ ${m.id}: aukerak gordeta`, true);
      await matxurak(m.id, true);
    });
  };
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
    async (el, o) => (await import(`./tresnak/sarea.js${V}`)).sarea(el, o)],
  ['🖥️ PC muntaia', 'Bezero baten beharretarako PCa muntatu: bateragarritasuna, aurrekontua eta ebaluazioa, prezio eta denda-estekekin.',
    async (el, o) => { const [p, r, pr] = await Promise.all([import(`./tresnak/pc.js${V}`), sb.from('pc_bezeroak').select('*').then(ok),
        sb.from('ezarpenak').select('balioa').eq('gakoa', 'pc_prezioak').maybeSingle().then(ok)]);
      p.prezioakEzarri(pr?.balioa); p.pc(el, { ...o, bezeroak: r.map(p.bezeroBihurtu) }); }],
  ['🛠️ Matxura praktika', 'Diagnostikoa urratsez urrats: 16 kasu, erabaki bakoitzaren azalpenarekin.',
    async (el, o) => (await import(`./tresnak/praktika.js${V}`)).praktika(el, o)],
];
const TRESNA_IK = ['k-sareak', 'pc', 'k-hardware'];
const tresnaIzena = i => `${ik(TRESNA_IK[i])} ${TRESNAK[i][0].replace(/^\S+ /, '')}`;
// Catalogue PC-build matxurak → client preloaded in the builder.
const PC_BEZEROAK = { 'KAT-031': 'cli-ofi-1', 'KAT-032': 'cli-stud-1', 'KAT-033': 'cli-edu-1', 'KAT-034': 'cli-cafe-1', 'KAT-035': 'cli-abuelo-1', 'KAT-036': 'cli-dev-1' };
const pcBezeroa = m => m.pc_bezeroa ?? PC_BEZEROAK[m.id];
const gomendatua = (m, i) => i === 0 ? !!m.igorredes_eszenatokia || ['sareak', 'diagrama-logikoa'].includes(m.kategoria) : !!pcBezeroa(m);

// Tool work also lives in Supabase (table lanak), so a group continues on any PC; localStorage stays the fast local copy.
async function lanaKargatu(gakoa) {
  try {
    const r = ok(await sb.from('lanak').select('datuak').eq('jabea', ni.id).eq('gakoa', gakoa).maybeSingle());
    if (r) localStorage.setItem(gakoa, JSON.stringify(r.datuak));
  } catch { /* offline or not migrated: keep the local copy */ }
}
let gordetzeko = {}, gordeTenpo = null;
// Tools call this on every change (drags too): batch them into one upsert per key every 1.5 s.
function lanaGorde(gakoa, json) {
  gordetzeko[gakoa] = json;
  gordeTenpo ??= setTimeout(async () => {
    const z = gordetzeko; gordetzeko = {}; gordeTenpo = null;
    for (const [g, j] of Object.entries(z)) {
      try { ok(await sb.from('lanak').upsert({ jabea: ni.id, gakoa: g, datuak: JSON.parse(j), eguneratua: new Date().toISOString() })); } catch { /* message already shown */ }
    }
  }, 1500);
}
// Opens tool i with its saved work: the network and PC tools sync through lanak; the practice tool has nothing to save.
async function tresnaKargatu(i, el, o) {
  const aurrizkia = ['sarea', 'pc'][i];
  if (aurrizkia) await lanaKargatu(`${aurrizkia}-${o.gakoa ?? 'librea'}`);
  await TRESNAK[i][2](el, { ...o, aldatu: lanaGorde, enpresa: i === 1 ? await enpresaDatuak().catch(() => null) : null });
}

async function tresnak(i = null, aukerak = {}) {
  ++bista; fitxaAktiboa('🧰 Tresnak');
  if (i == null) {
    await pantaila(goiburua('🧰 Tresnak', 'Entrenatzeko, libre. Matxura bati lotutako lana egiteko, ireki tresna matxuraren barrutik: horrela emaitza entregari atxiki diezaiokezu.') + `
      <div class="sareta tresnak">${TRESNAK.map(([t, d], j) => `<button class="txartela tresna-txartela t${j}" data-t="${j}"><span class="tresna-ikonoa">${ik(TRESNA_IK[j])}</span><strong>${t.split(' ').slice(1).join(' ')}</strong><small>${d}</small><span class="ireki">Ireki →</span></button>`).join('')}</div>`);
    app.querySelectorAll('[data-t]').forEach(b => b.onclick = () => tresnak(+b.dataset.t));
    return;
  }
  await pantaila(`<button class="atzera">← Tresnak</button><h1>${tresnaIzena(i)}</h1><div id="tresna"></div>`);
  app.querySelector('.atzera').onclick = () => tresnak();
  await tresnaKargatu(i, $('#tresna'), { atzera: () => tresnak(), ...aukerak });
}

// A tool opened from a group's matxura: work is kept per assignment, and «📎 Atxiki entregara» uploads it to the delivery.
async function tresnaMatxuran(e, i) {
  ++bista;
  const m = e.matxurak, karpeta = `${e.taldea}/${e.id}`;
  await pantaila(`<button class="atzera">← ${esc(m.id)} matxurara itzuli</button>
    <h1>${tresnaIzena(i)} <small>· ${esc(m.izenburua)}</small></h1>
    <p class="laguntza">Lana automatikoki gordetzen da hodeian: edozein ordenagailutatik jarrai dezakezue. Bukatzean, sakatu <b>«${ik('atxiki')} Atxiki entregara»</b>: fitxategiak zuen entregan agertuko dira.</p>
    <div id="tresna"></div>`);
  app.querySelector('.atzera').onclick = () => esleipena(e.id);
  const el = $('#tresna');
  await tresnaKargatu(i, el, { gakoa: String(e.id), eszenatokia: m.igorredes_eszenatokia, bezeroa: pcBezeroa(m), izenburua: `${m.id} · ${m.izenburua}`, atzera: () => esleipena(e.id),
    atxiki: fitx => lanean(el, async () => {
      for (const [izena, blob] of fitx) ok(await BUCKET.upload(`${karpeta}/${Date.now()}-${izena}`, blob));
      if (e.egoera === 'esleitua') ok(await sb.from('esleipenak').update({ egoera: 'lanean' }).eq('id', e.id));
      mezua(`📎 Entregari atxikita: ${fitx.map(([iz]) => iz).join(', ')}`, true);
      await esleipena(e.id);
      nabarmendu('.fitxategiak');
    }) });
}

app.addEventListener('change', ev => {
  const s = ev.target.files && ev.target.closest('.fitxategia')?.querySelector('small');
  if (s) s.textContent = [...ev.target.files].map(f => f.name).join(', ') || 'Fitxategirik ez';
});
sb.auth.onAuthStateChange(ev => { if (ev === 'SIGNED_OUT') saioa(); });
// The helper cube reacts to the network simulator: a happy jump when ping works, a shake when it fails.
document.addEventListener('ping', ev => {
  const k = document.querySelector('.kubo-botoia .kuboa');
  if (!k) return;
  k.classList.remove('poza', 'tristea'); void k.offsetWidth; // restart the animation on every ping
  k.classList.add(ev.detail.ok ? 'poza' : 'tristea');
  k.addEventListener('animationend', () => k.classList.remove('poza', 'tristea'), { once: true });
});
hasi().catch(e => console.error(e));
