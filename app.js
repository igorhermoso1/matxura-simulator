import { createClient } from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm';
import { SUPABASE_URL, SUPABASE_KEY, DOMEINUA } from './config.js';

const sb = createClient(SUPABASE_URL, SUPABASE_KEY);
const $ = s => document.querySelector(s);
const app = $('#app');
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const data = d => d ? new Date(d).toLocaleString('eu') : '—';
const BUCKET = sb.storage.from('entregak');
let ni = null; // my profile: { id, rola, izena }
let bista = 0; // bumps on every view load, so a slow older view can't overwrite a newer one

const EGOERA = { berria: 'Berria', esleitua: 'Esleitua', lanean: 'Lanean', entregatua: 'Entregatua', ebaluatua: 'Ebaluatua', konponduta: 'Konponduta' };
const KATEGORIA = { hardware: 'Hardwarea', 'so-instalazioa': 'SE instalazioa', 'active-directory': 'Active Directory',
  'bitlocker-zifratzea': 'BitLocker / zifratzea', malware: 'Malwarea', sareak: 'Sareak', 'diagrama-logikoa': 'Diagrama logikoa' };
const egoera = e => `<span class="egoera ${e}">${EGOERA[e] ?? e}</span>`;

function mezua(testua, ona = false) {
  const m = $('#mezua');
  m.textContent = testua; m.className = ona ? 'ona' : ''; m.hidden = !testua;
  if (testua) setTimeout(() => { if (m.textContent === testua) m.hidden = true; }, 5000);
}
// Every Supabase call goes through here: show the error to the user and stop.
function ok({ data, error }) {
  if (error) { mezua(error.message); throw error; }
  return data;
}

// ---------- Saioa ----------
async function hasi() {
  const { data: { session } } = await sb.auth.getSession();
  if (!session) return saioa();
  ni = ok(await sb.from('profilak').select('*').eq('id', session.user.id).single());
  const fitxak = {
    taldea: [['Gure matxurak', taldearenak], ['Matxura bidali', bezeroa]],
    bezeroa: [['Matxura bidali', bezeroa]],
    irakaslea: [['Entregak', entregak], ['Matxurak', matxurak], ['Matxura bidali', bezeroa]],
  }[ni.rola];
  $('#nab').innerHTML = fitxak.map(([t], i) => `<button data-i="${i}">${t}</button>`).join('') +
    `<span class="ni">${esc(ni.izena)}</span><button id="irten">Irten</button>`;
  $('#nab').querySelectorAll('[data-i]').forEach(b => b.onclick = () => fitxak[b.dataset.i][1]());
  $('#irten').onclick = async () => { await sb.auth.signOut(); location.reload(); };
  fitxak[0][1]();
}

function saioa() {
  $('#nab').innerHTML = '';
  app.innerHTML = `<form id="f" class="txartela saioa">
    <h1>Sartu</h1>
    <label>Erabiltzailea <input name="u" required autocomplete="username" placeholder="t1"></label>
    <label>Pasahitza <input name="p" type="password" required autocomplete="current-password"></label>
    <button>Sartu</button>
  </form>`;
  $('#f').onsubmit = async ev => {
    ev.preventDefault();
    const u = ev.target.u.value.trim().toLowerCase();
    const { error } = await sb.auth.signInWithPassword({ email: u.includes('@') ? u : `${u}@${DOMEINUA}`, password: ev.target.p.value });
    if (error) return mezua('Erabiltzailea edo pasahitza okerra');
    hasi();
  };
}

// ---------- Taldea ----------
async function taldearenak() {
  const n = ++bista;
  const zer = ok(await sb.from('esleipenak').select('*, matxurak(*)').order('esleipen_data', { ascending: false }));
  if (n !== bista) return;
  app.innerHTML = `<h1>Gure matxurak</h1>` + (zer.length ? `<div class="sareta">${zer.map(e => `
    <button class="txartela matxura" data-id="${e.id}">
      <span>${egoera(e.egoera)} ${e.nota != null ? `<b class="nota">${e.nota}</b>` : ''}</span>
      <strong>${esc(e.matxurak.izenburua)}</strong>
      <small>${esc(KATEGORIA[e.matxurak.kategoria] ?? '')} · ${esc(e.matxurak.bezeroa ?? '')}</small>
    </button>`).join('')}</div>` : '<p>Oraindik ez duzue matxurarik. Itxaron irakasleak bat esleitu arte.</p>');
  app.querySelectorAll('[data-id]').forEach(b => b.onclick = () => esleipena(b.dataset.id));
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
    <article class="txartela">
      <p>${egoera(e.egoera)} <small>${esc(m.id)} · ${esc(KATEGORIA[m.kategoria] ?? '')} · ${'●'.repeat(m.zailtasuna ?? 0)}</small></p>
      <h1>${esc(m.izenburua)}</h1>
      ${ira ? `<p><b>Taldea:</b> ${esc(e.profilak.izena)} · <b>Entregatua:</b> ${data(e.entrega_data)}</p>` : ''}
      <blockquote><b>${esc(m.bezeroa ?? 'Bezeroa')}:</b> ${esc(m.deskribapena)}</blockquote>
      ${m.entregagarriak.length ? `<h2>Zer entregatu</h2><ul>${m.entregagarriak.map(x => `<li>${estekatu(x)}</li>`).join('')}</ul>` : ''}
      ${m.vm_behar_da ? `<p class="oharra">Makina birtuala behar da: esportatu <code>.ova</code> gisa, igo zuen Drive edo OneDrive-ra, partekatu irakaslearekin eta itsatsi esteka behean.</p>` : ''}
      ${m.igorredes_eszenatokia ? `<p><a href="https://igorhermoso1.github.io/IGORREDES/?eszenatokia=${encodeURIComponent(m.igorredes_eszenatokia)}" target="_blank" rel="noopener">IGORREDES ireki</a> (esportatu topologia ⬇️ eta igo hemen) · eszenatokia: <code>${esc(m.igorredes_eszenatokia)}</code></p>` : ''}
      ${ebazpena ? `<details class="oharra"><summary>Ebazpen eredua (irakasleentzat)</summary><pre>${esc(ebazpena.ebazpen_eredua)}</pre></details>` : ''}
    </article>
    <form id="f" class="txartela">
      <label>Ebazpen ibilbidea
        <textarea name="ibilbidea" rows="12" ${itxita ? 'readonly' : ''} placeholder="1. Diagnostikoa: zer egiaztatu duzue eta nola&#10;2. Ekintzak: zer egin duzue, urratsez urrats&#10;3. Egiaztapena: nola dakizue konponduta dagoela&#10;4. Bezeroari txostena">${esc(e.ibilbidea)}</textarea></label>
      <label>Estekak (makina birtuala, bideoa…), bat lerro bakoitzeko
        <textarea name="estekak" rows="3" ${itxita ? 'readonly' : ''}>${esc(e.estekak)}</textarea></label>
      ${linkify(e.estekak)}
      <h2>Fitxategiak</h2>
      <ul>${fitx.map((f, i) => `<li><a href="${estekak[i].signedUrl}" target="_blank" rel="noopener">${esc(f.name.replace(/^\d+-/, ''))}</a></li>`).join('') || '<li>Fitxategirik ez</li>'}</ul>
      ${itxita ? '' : `<label>Igo fitxategiak (gehienez 10 MB bakoitza: argazkiak, PDF, txt…)
        <input type="file" name="fitx" multiple></label>
        <div class="botoiak"><button name="ekintza" value="lanean">Gorde</button>
        <button name="ekintza" value="entregatua" class="nagusia">Entregatu</button></div>`}
      ${e.egoera === 'ebaluatua' && !ira ? `<p class="oharra"><b>Nota: ${e.nota}</b><br>${esc(e.iruzkina)}</p>` : ''}
    </form>
    ${ira ? `<form id="eb" class="txartela">
      <label>Nota (0-10) <input name="nota" type="number" min="0" max="10" step="0.25" value="${e.nota ?? ''}" required></label>
      <label>Iruzkina <textarea name="iruzkina" rows="3">${esc(e.iruzkina)}</textarea></label>
      <button class="nagusia">Ebaluatu</button></form>` : ''}`;

  app.querySelector('.atzera').onclick = () => ira ? entregak() : taldearenak();
  if (!itxita) $('#f').onsubmit = async ev => {
    ev.preventDefault();
    const f = ev.target, ekintza = ev.submitter.value;
    if (ekintza === 'entregatua' && !confirm('Entregatu? Irakasleak ebaluatu arte aldatu ahal izango duzue.')) return;
    for (const fi of f.fitx.files) {
      if (fi.size > 10 * 1024 * 1024) { mezua(`${fi.name}: 10 MB baino handiagoa. Igo Drive-ra eta jarri esteka.`); return; }
      ok(await BUCKET.upload(`${karpeta}/${Date.now()}-${fi.name.replace(/[^\w.-]/g, '_')}`, fi));
    }
    ok(await sb.from('esleipenak').update({ ibilbidea: f.ibilbidea.value, estekak: f.estekak.value, egoera: ekintza }).eq('id', e.id));
    mezua(ekintza === 'entregatua' ? 'Entregatuta!' : 'Gordeta', true);
    esleipena(e.id);
  };
  if (ira) $('#eb').onsubmit = async ev => {
    ev.preventDefault();
    ok(await sb.from('esleipenak').update({ nota: ev.target.nota.value, iruzkina: ev.target.iruzkina.value, egoera: 'ebaluatua' }).eq('id', e.id));
    mezua('Ebaluatuta', true);
    entregak();
  };
}
// URLs inside catalogue text (e.g. PC Builder) become links; escaped first, so no markup can sneak in.
const estekatu = t => esc(t).replace(/https?:\/\/[^\s)<]+/g, u => `<a href="${u}" target="_blank" rel="noopener">${u}</a>`);
// Only http(s) links become clickable, so a pasted "javascript:" can't run.
const linkify = t => `<ul>${t.split('\n').map(l => l.trim()).filter(l => /^https?:\/\//.test(l))
  .map(l => `<li><a href="${esc(l)}" target="_blank" rel="noopener">${esc(l)}</a></li>`).join('')}</ul>`;

// ---------- Bezeroa ----------
async function bezeroa() {
  const n = ++bista;
  const nireak = ok(await sb.from('matxurak').select('id, izenburua, egoera, sortze_data').eq('sortzailea', ni.id).order('sortze_data', { ascending: false }));
  if (n !== bista) return;
  app.innerHTML = `<h1>Matxura bidali</h1>
    <form id="f" class="txartela">
      <label>Zure izena <input name="bezeroa" required maxlength="80"></label>
      <label>Laburpena <input name="izenburua" required maxlength="120" placeholder="Adib.: Ordenagailuak ez du pizten"></label>
      <label>Zer gertatzen da?
        <textarea name="deskribapena" rows="6" required placeholder="Zer gertatzen da? Noiztik? Zer egin duzu dagoeneko? Mezurik agertzen da?"></textarea></label>
      <button class="nagusia">Bidali</button>
    </form>
    <h2>Nire matxurak</h2>
    <table><tr><th>Kodea</th><th>Laburpena</th><th>Egoera</th><th>Data</th></tr>
    ${nireak.map(m => `<tr><td>${esc(m.id)}</td><td>${esc(m.izenburua)}</td><td>${egoera(m.egoera)}</td><td>${data(m.sortze_data)}</td></tr>`).join('')}</table>`;
  $('#f').onsubmit = async ev => {
    ev.preventDefault();
    const f = ev.target;
    ok(await sb.from('matxurak').insert({ bezeroa: f.bezeroa.value, izenburua: f.izenburua.value, deskribapena: f.deskribapena.value }));
    mezua('Matxura bidalita. Eskerrik asko!', true);
    bezeroa();
  };
}

// ---------- Irakaslea ----------
async function entregak() {
  const n = ++bista;
  const zer = ok(await sb.from('esleipenak').select('id, egoera, nota, entrega_data, matxurak(id, izenburua), profilak(izena)')
    .order('entrega_data', { ascending: false, nullsFirst: false }));
  if (n !== bista) return;
  app.innerHTML = `<h1>Entregak</h1>
    <table><tr><th>Taldea</th><th>Matxura</th><th>Egoera</th><th>Entregatua</th><th>Nota</th></tr>
    ${zer.map(e => `<tr data-id="${e.id}" class="klik"><td>${esc(e.profilak.izena)}</td><td>${esc(e.matxurak.id)} · ${esc(e.matxurak.izenburua)}</td>
      <td>${egoera(e.egoera)}</td><td>${data(e.entrega_data)}</td><td>${e.nota ?? ''}</td></tr>`).join('')}</table>`;
  app.querySelectorAll('[data-id]').forEach(r => r.onclick = () => esleipena(r.dataset.id));
}

async function matxurak() {
  const n = ++bista;
  const [zer, taldeak] = await Promise.all([
    sb.from('matxurak').select('*, esleipenak(profilak(izena))').order('sortze_data', { ascending: false }).then(ok),
    sb.from('profilak').select('id, izena').eq('rola', 'taldea').order('izena').then(ok),
  ]);
  if (n !== bista) return;
  const aukerak = taldeak.map(t => `<option value="${t.id}">${esc(t.izena)}</option>`).join('');
  app.innerHTML = `<h1>Matxurak</h1>
    <details class="txartela"><summary>+ Matxura berria</summary>
      <form id="f">
        <label>Izenburua <input name="izenburua" required></label>
        <label>Bezeroa <input name="bezeroa" placeholder="Adib.: Miren, administrazioa"></label>
        <label>Deskribapena (bezeroaren hitzak) <textarea name="deskribapena" rows="4" required></textarea></label>
        <label>Kategoria <select name="kategoria">${Object.entries(KATEGORIA).map(([k, v]) => `<option value="${k}">${v}</option>`).join('')}</select></label>
        <label>Zailtasuna <select name="zailtasuna"><option>1</option><option>2</option><option>3</option></select></label>
        <label>Zer entregatu (bat lerro bakoitzeko) <textarea name="entregagarriak" rows="3"></textarea></label>
        <label><input type="checkbox" name="vm"> Makina birtuala behar da</label>
        <label>IGORREDES eszenatokia (aukerakoa) <input name="igorredes"></label>
        <label>Ebazpen eredua (ikasleek ez dute ikusiko) <textarea name="ebazpena" rows="4"></textarea></label>
        <button class="nagusia">Sortu</button>
      </form></details>
    <label class="txartela">Inportatu katalogoa (katalogoa.json) <input type="file" id="kat" accept=".json"></label>
    <table><tr><th>Kodea</th><th>Matxura</th><th>Jatorria</th><th>Egoera</th><th>Taldeak</th><th>Esleitu</th></tr>
    ${zer.map(m => `<tr><td>${esc(m.id)}</td><td>${esc(m.izenburua)}<br><small>${esc(KATEGORIA[m.kategoria] ?? 'kategoriarik gabe')}</small></td>
      <td>${esc(m.jatorria)}</td><td>${egoera(m.egoera)}</td><td>${m.esleipenak.map(e => esc(e.profilak.izena)).join(', ')}</td>
      <td><select data-m="${esc(m.id)}"><option value="">Taldea…</option>${aukerak}</select></td></tr>`).join('')}</table>`;

  $('#f').onsubmit = async ev => {
    ev.preventDefault();
    const f = ev.target;
    const [m] = ok(await sb.from('matxurak').insert({
      jatorria: 'irakaslea', izenburua: f.izenburua.value, bezeroa: f.bezeroa.value, deskribapena: f.deskribapena.value,
      kategoria: f.kategoria.value, zailtasuna: +f.zailtasuna.value, vm_behar_da: f.vm.checked, igorredes_eszenatokia: f.igorredes.value || null,
      entregagarriak: f.entregagarriak.value.split('\n').map(s => s.trim()).filter(Boolean),
    }).select('id'));
    if (f.ebazpena.value.trim()) ok(await sb.from('ebazpenak').insert({ matxura_id: m.id, ebazpen_eredua: f.ebazpena.value }));
    mezua(`${m.id} sortuta`, true);
    matxurak();
  };
  $('#kat').onchange = async ev => {
    let kat;
    try { kat = JSON.parse(await ev.target.files[0].text()); if (!Array.isArray(kat)) throw 0; }
    catch { return mezua('JSON fitxategia ez da zuzena'); }
    ok(await sb.from('matxurak').upsert(kat.map(k => ({
      id: k.matxura_id, jatorria: 'katalogoa', izenburua: k.izenburua, bezeroa: k.bezeroa, deskribapena: k.deskribapena,
      kategoria: k.kategoria, zailtasuna: k.zailtasuna, entregagarriak: k.entregagarriak ?? [], vm_behar_da: !!k.vm_behar_da,
      igorredes_eszenatokia: k.igorredes_eszenatokia ?? null }))));
    ok(await sb.from('ebazpenak').upsert(kat.filter(k => k.ebazpen_eredua?.length)
      .map(k => ({ matxura_id: k.matxura_id, ebazpen_eredua: [].concat(k.ebazpen_eredua).join('\n') }))));
    mezua(`${kat.length} matxura inportatuta`, true);
    matxurak();
  };
  app.querySelectorAll('[data-m]').forEach(s => s.onchange = async () => {
    if (!s.value) return;
    ok(await sb.from('esleipenak').insert({ matxura_id: s.dataset.m, taldea: s.value }));
    mezua('Esleituta', true);
    matxurak();
  });
}

sb.auth.onAuthStateChange(ev => { if (ev === 'SIGNED_OUT') saioa(); });
hasi().catch(e => console.error(e));
