// PC muntaia. Katalogoa, bezeroak eta bateragarritasun/ebaluazio arauak IGORHARDWARE-etik ekarriak
// (Igor Hermoso, github.com/igorhermoso1/IGORHARDWARE), Matxurara egokituta.
import { PC_CATALOG, PC_CLIENTS } from './pc-datuak.js';
import { esc, deskargatu } from './util.js';

export const KATEGORIAK = [['cpu', '🧠 Prozesadorea (CPU)'], ['mobo', '🔌 Plaka nagusia'], ['ram', '💾 RAM memoria'], ['storage', '💿 Biltegiratzea'],
  ['gpu', '🎮 Txartel grafikoa (GPU)'], ['psu', '🔋 Elikatze-iturria'], ['cooler', '❄️ CPU hozkailua'], ['case', '📦 Kaxa']];
export let PREZIO_DATA = '2026'; // catalogue prices are approximate, as of the IGORHARDWARE catalogue
// The teacher's price list (ezarpenak «pc_prezioak»: { data, prezioak: { id: €, … } }) overrides the catalogue in memory.
export function prezioakEzarri(e) {
  if (!e?.prezioak) return;
  for (const p of Object.values(PC_CATALOG).flat()) if (+e.prezioak[p.id] > 0) p.price = +e.prezioak[p.id];
  PREZIO_DATA = e.data;
}
const denda = izena => `https://www.pccomponentes.com/buscar/?query=${encodeURIComponent(izena.replace(/\(.*?\)/g, '').trim())}`;

/** Warnings for choosing `item` in category `k` given the current build `b` (port of checkPieceCompatibility). */
export function abisuak(b, k, item) {
  const w = [], n = [];
  if (k === 'cpu' && b.mobo && item.socket !== b.mobo.socket) w.push(`Socketa ez dator bat plakarekin (${b.mobo.socket})`);
  if (k === 'mobo' && b.cpu && item.socket !== b.cpu.socket) w.push(`Socketa ez dator bat CPUarekin (${b.cpu.socket})`);
  if (k === 'mobo' && b.ram && item.ram !== b.ram.type) w.push(`Zure RAMa ${b.ram.type} da; plaka honek ${item.ram}`);
  if (k === 'mobo' && b.case && !b.case.factor.includes(item.factor)) w.push(`${item.factor} plaka ez da sartzen kaxan (${b.case.factor.join('/')})`);
  if (k === 'ram' && b.mobo && item.type !== b.mobo.ram) w.push(`RAM hau ${item.type} da; plakak ${b.mobo.ram} behar du`);
  if (k === 'ram' && b.mobo && item.size > b.mobo.maxRam) w.push(`Plakaren gehienekoa gainditzen du (${b.mobo.maxRam} GB)`);
  if (k === 'gpu' && b.case && item.length > b.case.maxGpuLen) w.push(`GPUa (${item.length} mm) ez da kaxan sartzen (gehienez ${b.case.maxGpuLen} mm)`);
  if (k === 'gpu' && b.psu && item.tdp > 0) {
    const min = item.tdp + (b.cpu?.tdp || 100) + 150, gom = Math.round(min * 1.3);
    if (b.psu.watt < min) w.push(`Iturria (${b.psu.watt} W) eskasa: gutxienez ~${min} W`);
    else if (b.psu.watt < gom) n.push(`Iturria justu: ${gom} W gomendatua`);
  }
  if (k === 'gpu' && item.tier === 'none' && b.cpu && !b.cpu.igpu) w.push('CPUak ez du iGPUrik: GPU dedikatua behar da');
  if (k === 'cooler' && b.cpu && item.tdpMax < b.cpu.tdp) w.push(`Hozkailua (${item.tdpMax} W) ez da nahikoa CPUrako (${b.cpu.tdp} W)`);
  if (k === 'cooler' && b.case && item.type === 'air' && item.height > b.case.maxCoolerH) w.push(`Hozkailua (${item.height} mm) ez da kaxan sartzen (gehienez ${b.case.maxCoolerH} mm)`);
  if (k === 'cooler' && b.case && item.type === 'aio' && item.radSize > b.case.maxRad) w.push(`${item.radSize} mm-ko erradiadorea ez da kaxan sartzen (gehienez ${b.case.maxRad} mm)`);
  if (k === 'case' && b.mobo && !item.factor.includes(b.mobo.factor)) w.push(`Zure plaka ${b.mobo.factor} da; kaxa honek ${item.factor.join('/')} onartzen ditu`);
  if (k === 'case' && b.gpu?.length > item.maxGpuLen) w.push(`Zure GPUa (${b.gpu.length} mm) ez da sartzen (gehienez ${item.maxGpuLen} mm)`);
  if (k === 'psu' && b.cpu) {
    const min = b.cpu.tdp + (b.gpu?.tdp || 0) + 150;
    if (item.watt < min) w.push(`Eskasa muntaia honetarako: gutxienez ${min} W`);
  }
  return { w, n };
}

export const guztira = b => Object.values(b).reduce((s, p) => s + (p?.price || 0), 0);

/** Port of IGORHARDWARE evaluate(): { puntuak, maila, arazoak: [[mota, testua]], onak } */
export function ebaluatu(c, b) {
  const ar = [], onak = [], r = c.requirements, tot = guztira(b), kr = t => ar.push(['kritikoa', t]), ab = t => ar.push(['abisua', t]);
  const falta = KATEGORIAK.filter(([k]) => !b[k]).map(([, l]) => l.replace(/^\S+\s/, ''));
  if (falta.length) kr(`Piezak falta dira: ${falta.join(', ')}`);
  if (b.cpu && b.mobo && b.cpu.socket !== b.mobo.socket) kr(`CPUa (${b.cpu.socket}) eta plaka (${b.mobo.socket}) ez dira bateragarriak`);
  if (b.mobo && b.ram && b.mobo.ram !== b.ram.type) kr(`Plakak ${b.mobo.ram} behar du, baina RAMa ${b.ram.type} da`);
  if (b.ram && b.mobo && b.ram.size > b.mobo.maxRam) kr(`Plakak gehienez ${b.mobo.maxRam} GB; aukeratutako RAMa ${b.ram.size} GB`);
  if (b.case && b.mobo && !b.case.factor.includes(b.mobo.factor)) kr(`${b.mobo.factor} plaka ez da sartzen ${b.case.factor.join('/')} kaxan`);
  if (b.case && b.gpu?.length > b.case.maxGpuLen) kr(`GPUak ${b.gpu.length} mm, kaxak gehienez ${b.case.maxGpuLen} mm`);
  if (b.cooler && b.cpu && b.cooler.tdpMax < b.cpu.tdp) kr(`Hozkailua (${b.cooler.tdpMax} W) ez da nahikoa CPUrako (${b.cpu.tdp} W)`);
  if (b.cooler && b.case && b.cooler.type === 'air' && b.cooler.height > b.case.maxCoolerH) kr(`Hozkailua (${b.cooler.height} mm) ez da kaxan sartzen`);
  if (b.cooler && b.case && b.cooler.type === 'aio' && b.cooler.radSize > b.case.maxRad) kr(`Erradiadorea (${b.cooler.radSize} mm) ez da kaxan sartzen`);
  if (b.psu && b.cpu) {
    const min = b.cpu.tdp + (b.gpu?.tdp || 0) + 150, gom = Math.ceil(min * 1.3);
    if (b.psu.watt < min) kr(`Iturria (${b.psu.watt} W) eskasa. Gutxienez ${min} W`);
    else if (b.psu.watt < gom) ab(`Iturria justu. ${gom} W gomendatua, tartearekin`);
    else onak.push(`Iturria ${b.psu.watt} W, tarte egokiarekin`);
  }
  if (b.cpu && b.gpu?.tier === 'none' && !b.cpu.igpu) kr('CPUak ez du iGPUrik eta ez dago GPU dedikaturik: ez da irudirik egongo');
  if (tot > r.maxBudget) kr(`Aurrekontua ${tot - r.maxBudget} € gainditu duzu (gehienez ${r.maxBudget} €)`);
  else if (tot < c.budget * 0.8) ab(`${c.budget - tot} € gelditu zaizu. Osagai hobeetan inbertitu zenezake?`);
  else onak.push(`Aurrekontua ondo aprobetxatuta: ${tot} € / ${c.budget} €`);
  if (b.ram && r.minRam && b.ram.size < r.minRam) ab(`RAMa (${b.ram.size} GB) gomendatutik behera (${r.minRam} GB)`);
  else if (b.ram && r.minRam) onak.push(`RAMa nahikoa: ${b.ram.size} GB ≥ ${r.minRam} GB`);
  if (b.storage && r.minStorage && b.storage.size < r.minStorage) ab(`Biltegiratzea (${b.storage.size} GB) gomendatutik behera (${r.minStorage} GB)`);
  if (r.needsGPU && (!b.gpu || b.gpu.tier === 'none')) kr(`${c.name}-k GPU dedikatua BEHAR du (${c.context})`);
  if (r.minGpuPerf && b.gpu && b.gpu.perfGaming < r.minGpuPerf) ab(`GPUa eskasa bere beharretarako (${b.gpu.perfGaming}/${r.minGpuPerf})`);
  if (r.minVRAM && b.gpu && b.gpu.vram < r.minVRAM) ab(`VRAMa (${b.gpu.vram} GB) behar dena baino gutxiago (${r.minVRAM} GB)`);
  if (r.minCores && b.cpu && b.cpu.cores < r.minCores) ab(`CPUak nukleo gutxi (${b.cpu.cores}); gomendatua: ${r.minCores}+`);
  if (r.preferIGPU && b.gpu && b.gpu.tier !== 'none') ar.push(['oharra', `${c.name}-k ez du GPU dedikaturik behar: dirua aurreztu zenezakeen`]);
  const puntuak = Math.max(0, 100 - ar.reduce((s, [m]) => s + (m === 'kritikoa' ? 30 : m === 'abisua' ? 10 : 5), 0));
  const maila = puntuak >= 90 ? '🏆 Bikaina' : puntuak >= 70 ? '👍 Ona' : puntuak >= 50 ? '😐 Erdipurdikoa' : puntuak >= 30 ? '😬 Txarra' : '💀 Hondamendia';
  return { puntuak, maila, arazoak: ar, onak, guztira: tot };
}

const ezaugarriak = (k, p) => ({
  cpu: () => `${p.socket} · ${p.cores} nukleo · ${p.tdp} W · iGPU ${p.igpu ? 'bai' : 'ez'}`,
  mobo: () => `${p.socket} · ${p.ram} · ${p.factor} · gehienez ${p.maxRam} GB`,
  ram: () => `${p.type} · ${p.size} GB`, storage: () => `${p.type} · ${p.size} GB`,
  gpu: () => p.tier === 'none' ? 'CPUaren iGPUa erabili' : `${p.vram} GB · ${p.tdp} W · ${p.length} mm`,
  psu: () => `${p.watt} W · ${p.cert}`, cooler: () => `${p.type === 'aio' ? `AIO ${p.radSize} mm` : `airea ${p.height} mm`} · ${p.tdpMax} W arte`,
  case: () => `${p.factor.join('/')} · GPU ${p.maxGpuLen} mm arte`,
}[k]());

export function txostena(c, b) {
  const e = ebaluatu(c, b);
  return [`PC MUNTAIA · Bezeroa: ${c.name} (${c.context}) · Aurrekontua ${c.budget} € (gehienez ${c.requirements.maxBudget} €)`,
    `Data: ${new Date().toLocaleDateString('eu')} · Prezioak gutxi gorabeherakoak (IGORHARDWARE katalogoa, ${PREZIO_DATA}); egiaztatu dendan erosi aurretik.`, '',
    ...KATEGORIAK.map(([k, l]) => b[k] ? `${l.replace(/^\S+\s/, '')}: ${b[k].name} · ${b[k].price} €\n    ${ezaugarriak(k, b[k])}\n    ${denda(b[k].name)}` : `${l.replace(/^\S+\s/, '')}: — (falta da)`),
    '', `GUZTIRA: ${e.guztira} €`, `Ebaluazioa: ${e.puntuak}/100 ${e.maila}`,
    ...e.arazoak.map(([m, t]) => `  [${m}] ${t}`), ...e.onak.map(t => `  [ondo] ${t}`)].join('\n');
}

/** Simulated invoice as a standalone HTML page. f: { zenbakia, data (yyyy-mm-dd), hornitzailea, enpresa: { izena, logoa (data URL) } } */
export function faktura(c, b, f) {
  const d = v => new Date(v).toLocaleDateString('eu'), lerroak = KATEGORIAK.filter(([k]) => b[k]);
  const tot = guztira(b), oinarria = tot / 1.21; // catalogue prices include 21 % VAT
  return `<!DOCTYPE html><html lang="eu"><meta charset="utf-8"><title>Faktura ${esc(f.zenbakia)}</title>
<style>body{font:15px/1.5 system-ui,sans-serif;color:#003082;max-width:820px;margin:32px auto;padding:0 24px}
header{display:flex;justify-content:space-between;align-items:flex-start;gap:24px;border-bottom:3px solid #003082;padding-bottom:16px}
header img{max-height:90px;max-width:220px}h1{margin:0;font-size:34px;font-weight:500;letter-spacing:-.5px}
table{width:100%;border-collapse:collapse;margin:24px 0}th,td{border:1px solid #003082;padding:8px 10px;text-align:left}th{background:#98D8E8}
td.z,th.z{text-align:right}.guztira td{font-weight:700}small{color:#515C74}button{font:inherit;padding:8px 16px;border:1px solid #003082;background:#fff;border-radius:4px;cursor:pointer}
@media print{button{display:none}}</style>
<header><div>${f.enpresa?.logoa ? `<img src="${esc(f.enpresa.logoa)}" alt="">` : ''}<p><b>${esc(f.enpresa?.izena ?? '')}</b></p></div>
<div style="text-align:right"><h1>FAKTURA</h1><p>Zenbakia: <b>${esc(f.zenbakia)}</b><br>Igorpen data: <b>${d(Date.now())}</b></p></div></header>
<p><b>Bezeroa:</b> ${esc(c.name)} · ${esc(c.context)}</p>
<table><tr><th>Pieza</th><th>Erosketa data</th><th class="z">Kopurua</th><th>Hornitzailea</th><th class="z">Prezioa</th></tr>
${lerroak.map(([k, l]) => `<tr><td>${esc(b[k].name)}<br><small>${esc(l.replace(/^\S+\s/, ''))}</small></td><td>${d(f.data)}</td><td class="z">1</td><td>${esc(f.hornitzailea)}</td><td class="z">${b[k].price.toFixed(2)} €</td></tr>`).join('')}
<tr><td colspan="4" class="z">Zerga-oinarria</td><td class="z">${oinarria.toFixed(2)} €</td></tr>
<tr><td colspan="4" class="z">BEZa (% 21)</td><td class="z">${(tot - oinarria).toFixed(2)} €</td></tr>
<tr class="guztira"><td colspan="4" class="z">GUZTIRA</td><td class="z">${tot.toFixed(2)} €</td></tr></table>
<p><small>Faktura simulatua (Matxura Simulator, Harrobia Ikastola). Prezioak gutxi gorabeherakoak (${PREZIO_DATA}).</small></p>
<button onclick="print()">🖨️ Inprimatu / PDF</button></html>`;
}

// Teacher-made client (table pc_bezeroak) → the shape of PC_CLIENTS, so evaluation rules apply unchanged.
export const bezeroBihurtu = r => ({ id: r.id, avatar: r.avatarra || '🧑', name: r.izena, context: r.testuingurua || 'Irakaslearen bezeroa',
  budget: r.aurrekontua, needs: r.beharrak, requirements: { maxBudget: r.gehienez ?? Math.round(r.aurrekontua * 1.1),
    minRam: r.min_ram ?? undefined, minStorage: r.min_biltegia ?? undefined, needsGPU: r.gpu_behar, preferIGPU: !r.gpu_behar, hint: r.pista } });

/** Renders the builder into `el`. opts: { bezeroa (client id), gakoa (localStorage), atxiki(fitxategiak), bezeroak (extra clients), aldatu(gakoa, json) } */
export function pc(el, { bezeroa, gakoa = 'librea', atxiki, bezeroak = [], aldatu, enpresa } = {}) {
  const gorde = `pc-${gakoa}`, BEZEROAK = [...PC_CLIENTS, ...bezeroak];
  let c = null, b = {}, irekita = null, emaitza = false;
  try { // stored as ids so catalogue price updates apply
    const s = JSON.parse(localStorage.getItem(gorde));
    c = BEZEROAK.find(x => x.id === s.bezeroa) ?? null;
    for (const [k, id] of Object.entries(s.b ?? {})) { const p = PC_CATALOG[k]?.find(x => x.id === id); if (p) b[k] = p; }
  } catch { /* nothing saved yet */ }
  if (!c && bezeroa) c = BEZEROAK.find(x => x.id === bezeroa) ?? null;
  const gordeOrain = () => {
    const json = JSON.stringify({ bezeroa: c?.id, b: Object.fromEntries(Object.entries(b).map(([k, p]) => [k, p.id])) });
    if (json !== localStorage.getItem(gorde)) { localStorage.setItem(gorde, json); aldatu?.(gorde, json); }
  };

  function marraztu() {
    gordeOrain();
    if (!c) {
      el.innerHTML = `<div class="pc"><p class="laguntza">Bezero bat dator eskaera eta aurrekontu batekin. Aukeratu bezeroa eta munta iezaiozu PC egokia: bateragarritasuna, aurrekontua eta benetako beharrak.</p>
        <div class="sareta">${BEZEROAK.map(x => `<button class="txartela bezero-txartela" data-bez="${esc(x.id)}">
          <span class="avatarra">${x.avatar}</span><strong>${esc(x.name)}</strong><small>${esc(x.context)} · 💰 ${x.budget} €</small><small>${esc(x.needs)}</small></button>`).join('')}</div></div>`;
      return;
    }
    const tot = guztira(b), max = c.requirements.maxBudget, ehuneko = Math.min(100, Math.round(tot / max * 100));
    const e = emaitza && ebaluatu(c, b);
    if (e && !e.arazoak.some(([m]) => m === 'kritikoa')) el.dispatchEvent(new CustomEvent('pc-ondo', { bubbles: true })); // badge «PC sin errores»
    el.innerHTML = `<div class="pc">
      <div class="txartela pc-bezeroa"><span class="avatarra">${c.avatar}</span>
        <div><strong>${esc(c.name)}</strong> <small>${esc(c.context)}${c.job ? ' · ' + esc(c.job) : ''}</small>
        <blockquote>${esc(c.longText ?? c.needs)}</blockquote>
        <details><summary>💡 Pista</summary>${esc(c.requirements.hint ?? '')}</details></div>
        <div class="aurrekontua"><b>${tot} €</b> / ${c.budget} € <small>(gehienez ${max} €)</small>
          <div class="barra ${tot > max ? 'gainditua' : ''}"><span style="width:${ehuneko}%"></span></div></div></div>
      <div class="sarea-barra">
        <button data-ebal class="nagusia">⚖️ Ebaluatu</button><button data-txt>⬇️ Zerrenda (.txt)</button>
        ${atxiki ? '<button data-atxiki class="nagusia"><img class="ik" src="irudiak/ikonoak/atxiki.png" alt=""> Atxiki entregara</button>' : ''}
        <details class="faktura-aukerak"><summary class="botoia"><img class="ik" src="irudiak/ikonoak/faktura.png" alt=""> Faktura</summary><form data-faktura>
          <label>Zenbakia <input name="zenbakia" required maxlength="20" value="F-${new Date().getFullYear()}-001"></label>
          <label>Erosketa data <input name="data" type="date" required value="${new Date().toISOString().slice(0, 10)}"></label>
          <label>Hornitzailea <input name="hornitzailea" required maxlength="60" value="PcComponentes"></label>
          <p class="laguntza">${enpresa?.izena ? `Logoa eta izena: <b>${esc(enpresa.izena)}</b> (taldearen «🏢 Enpresa» atalean aldatzen dira).` : 'Logoa eta enpresaren izena taldearen «🏢 Enpresa» atalean jartzen dira.'}</p>
          <button class="nagusia">⬇️ Deskargatu faktura</button></form></details>
        <span class="tartea"></span><button data-hustu>🧹 Hustu</button>${bezeroa ? '' : '<button data-aldatu>👥 Beste bezero bat</button>'}</div>
      ${e ? `<div class="txartela ebaluazioa"><div class="puntuak"><b>${e.puntuak}</b>/100 <span>${e.maila}</span></div>
        <ul>${e.arazoak.map(([m, t]) => `<li class="${m}">${{ kritikoa: '🔴', abisua: '🟡', oharra: '🔵' }[m]} ${esc(t)}</li>`).join('')}
        ${e.onak.map(t => `<li class="ondo">✅ ${esc(t)}</li>`).join('')}</ul></div>` : ''}
      <div class="pc-zerrenda">${KATEGORIAK.map(([k, l]) => `<section class="txartela pc-kat ${b[k] ? 'beteta' : ''}">
        <button class="pc-goiburua" data-ireki="${k}" aria-expanded="${irekita === k}">
          <span><img src="irudiak/piezak/${k}.png" alt="" class="pieza-irudia" onerror="this.replaceWith(this.dataset.e)" data-e="${l.split(' ')[0]}">${l.replace(/^\S+\s/, '')}</span><span>${b[k] ? `<b>${esc(b[k].name)}</b> · ${b[k].price} €` : '<i>Aukeratu…</i>'}</span></button>
        ${irekita === k ? `<ul class="aukerak">${PC_CATALOG[k].map(p => { const { w, n } = abisuak(b, k, p); return `
          <li><button data-hartu="${esc(p.id)}" class="${w.length ? 'txarto' : ''} ${b[k]?.id === p.id ? 'hautatua' : ''}">
            <span><b>${esc(p.name)}</b><small>${esc(ezaugarriak(k, p))}</small>
            ${w.map(t => `<small class="kritikoa">⛔ ${esc(t)}</small>`).join('')}${n.map(t => `<small class="abisua">⚠️ ${esc(t)}</small>`).join('')}</span>
            <b>${p.price} €</b></button></li>`; }).join('')}
          ${b[k] ? '<li><button data-kendu>✕ Kendu pieza</button></li>' : ''}</ul>` : ''}</section>`).join('')}</div></div>`;
  }

  el.onsubmit = ev => {
    if (!ev.target.matches('[data-faktura]')) return;
    ev.preventDefault();
    if (!Object.keys(b).length) return alert('Aukeratu piezak lehenik.');
    const f = Object.fromEntries(new FormData(ev.target));
    deskargatu(new Blob([faktura(c, b, { ...f, enpresa })], { type: 'text/html;charset=utf-8' }), `faktura-${f.zenbakia.replace(/[^\w-]/g, '_')}.html`);
  };
  el.onclick = async ev => {
    const t = ev.target.closest('button');
    if (!t) return;
    const d = t.dataset;
    if (d.bez) { c = BEZEROAK.find(x => x.id === d.bez); b = {}; emaitza = false; }
    else if (d.ireki) irekita = irekita === d.ireki ? null : d.ireki;
    else if (d.hartu) { b[irekita] = PC_CATALOG[irekita].find(p => p.id === d.hartu); irekita = KATEGORIAK[KATEGORIAK.findIndex(([k]) => k === irekita) + 1]?.[0] ?? null; emaitza = false; }
    else if ('kendu' in d) { delete b[irekita]; emaitza = false; }
    else if ('ebal' in d) emaitza = true;
    else if ('txt' in d) return deskargatu(new Blob([txostena(c, b)], { type: 'text/plain;charset=utf-8' }), `pc-muntaia-${c.id}.txt`);
    else if ('atxiki' in d) { emaitza = true; marraztu(); return atxiki([[`pc-muntaia-${c.id}.txt`, new Blob([txostena(c, b)], { type: 'text/plain;charset=utf-8' })],
      ...(Object.keys(b).length ? [[`faktura-${c.id}.html`, new Blob([faktura(c, b, { zenbakia: 'F-' + c.id, data: Date.now(), hornitzailea: 'PcComponentes', enpresa })], { type: 'text/html;charset=utf-8' })]] : [])]); }
    else if ('hustu' in d) { if (!confirm('Pieza guztiak kendu?')) return; b = {}; emaitza = false; }
    else if ('aldatu' in d) { c = null; b = {}; emaitza = false; }
    else return;
    marraztu();
    if (d.ireki || d.hartu) el.querySelector('[aria-expanded="true"]')?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  };
  marraztu();
}
