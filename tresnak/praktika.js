// Matxura praktika: erabaki-zuhaitza urratsez urrats. Kasuak eta motorra IGORHARDWARE-etik ekarriak
// (Igor Hermoso, github.com/igorhermoso1/IGORHARDWARE «Resolutorio de incidencias»), Matxurara egokituta.
import { INCIDENCES } from './praktika-datuak.js';
import { esc } from './util.js';

const EPAIA = { correct: ['✓ Zuzena', 'ondo'], acceptable: ['⚠ Onargarria', 'abisua'], wrong: ['✗ Okerra', 'kritikoa'] };
const ZAILTASUNA = { basic: 'Oinarrizkoa', intermediate: 'Ertaina', advanced: 'Aurreratua' };

export function praktika(el, { kasua } = {}) { // kasua: index to open straight away (the cube's daily challenge)
  let inc = INCIDENCES[kasua] ?? null, urratsa = 0, zuzenak = 0, okerrak = 0, erantzuna = null;

  function marraztu() {
    if (!inc) {
      el.innerHTML = `<p class="laguntza">Bezero batek arazo bat dakar. Urrats bakoitzean aukeratu zer egingo zenukeen; azalpena berehala ikusiko duzu. (Kasuen testuak gaztelaniaz daude.)</p>
        <div class="sareta">${INCIDENCES.map((x, i) => `<button class="txartela bezero-txartela" data-inc="${i}">
          <span class="avatarra">${x.icon}</span><strong>${esc(x.title)}</strong>
          <small>${esc(ZAILTASUNA[x.difficulty] ?? x.difficulty)} · ${x.steps.length} urrats</small></button>`).join('')}</div>`;
      return;
    }
    if (urratsa >= inc.steps.length) {
      const ehuneko = Math.round(zuzenak / inc.steps.length * 100);
      el.innerHTML = `<div class="txartela ebaluazioa"><h2>${inc.icon} ${esc(inc.title)}</h2>
        <div class="puntuak"><b>${zuzenak}</b>/${inc.steps.length} <span>${ehuneko >= 80 ? '🏆 Bikaina' : ehuneko >= 50 ? '👍 Ona' : '📚 Errepasatu'}</span></div>
        <p>${okerrak} erantzun oker. ${ehuneko < 100 ? 'Berriro egin dezakezu ikasitakoa finkatzeko.' : 'Diagnostiko ordena ezin hobea!'}</p>
        <div class="botoiak"><button data-berriz>🔁 Berriro</button><button data-zerrenda class="nagusia">📋 Beste kasu bat</button></div></div>`;
      return;
    }
    const u = inc.steps[urratsa];
    el.innerHTML = `<div class="praktika">
      <p class="urratsak">${inc.steps.map((_, i) => `<span class="${i === urratsa ? 'orain' : ''}">${i + 1}</span>`).join(' → ')}</p>
      ${urratsa === 0 ? `<blockquote><b>${esc(inc.customer)}:</b> ${esc(inc.presentation)}</blockquote>` : ''}
      <h2>${esc(u.situation)}</h2>
      <div class="aukerak">${u.options.map((o, i) => {
        const ikusi = erantzuna != null && (!u.multi || i === erantzuna), [testua, kl] = EPAIA[o.verdict];
        return `<button data-auk="${i}" class="${ikusi ? kl : ''}" ${erantzuna != null && !u.multi ? 'disabled' : ''}>
          <span>${esc(o.text)}</span>${ikusi ? `<small><b>${testua}</b> ${esc(o.feedback ?? '')}</small>` : ''}</button>`;
      }).join('')}</div>
      ${erantzuna != null ? `<div class="botoiak"><button data-hurrengoa class="nagusia">${urratsa < inc.steps.length - 1 ? 'Hurrengo urratsa →' : 'Bukatu →'}</button></div>` : ''}
      <button data-zerrenda>← Kasuen zerrenda</button></div>`;
  }

  el.onclick = ev => {
    const d = ev.target.closest('button')?.dataset;
    if (!d) return;
    if (d.inc) { inc = INCIDENCES[+d.inc]; urratsa = zuzenak = okerrak = 0; erantzuna = null; }
    else if (d.auk && (erantzuna == null || inc.steps[urratsa].multi)) {
      const v = inc.steps[urratsa].options[+d.auk].verdict;
      if (erantzuna == null) { if (v === 'correct') zuzenak++; else if (v === 'wrong') okerrak++; }
      erantzuna = +d.auk;
    }
    else if ('hurrengoa' in d) { urratsa++; erantzuna = null; }
    else if ('berriz' in d) { urratsa = zuzenak = okerrak = 0; erantzuna = null; }
    else if ('zerrenda' in d) inc = null;
    else return;
    marraztu();
    el.scrollIntoView({ block: 'start', behavior: 'smooth' });
  };
  marraztu();
}
