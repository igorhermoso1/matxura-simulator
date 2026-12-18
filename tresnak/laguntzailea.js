// Kubo laguntzailea: FAQ-based helper (rules, no AI API: a static site can't hide a key, and it costs nothing).
// Answers are fixed Basque HTML written here; the user's text is only matched, never rendered as HTML.
import { esc } from './util.js';

// g: keywords (Basque + Spanish, accent-free, lowercase); r: roles that see it (all if missing); e: answer; joan: tab to offer.
export const FAQ = [
  { g: ['entrega', 'entregatu', 'entregar', 'enviar', 'bidali lana'], r: ['taldea'], izena: 'Nola entregatu?',
    e: 'Ireki matxura «Gure matxurak» fitxan → idatzi <b>ebazpen ibilbidea</b> → igo fitxategiak → <b>📤 Entregatu</b>. Irakasleak ebaluatu arte alda dezakezue.', joan: 'Gure matxurak' },
  { g: ['igo', 'fitxategi', 'subir', 'archivo', 'argazki', 'foto', 'pdf', '10 mb', 'tamaina'], r: ['taldea'], izena: 'Fitxategiak igo',
    e: 'Matxuraren barruan: «Igo fitxategiak» → aukeratu (gehienez <b>10 MB</b> bakoitza) → <b>💾 Gorde</b>. Handiagoa bada, igo Drive/OneDrive-ra eta itsatsi esteka «Estekak» eremuan.' },
  { g: ['makina birtual', 'maquina virtual', 'vm', 'ova', 'virtualbox', 'drive', 'onedrive'], r: ['taldea'], izena: 'Makina birtuala',
    e: 'Esportatu makina <code>.ova</code> gisa (VirtualBox: Fitxategia → Esportatu), igo zuen Drive edo OneDrive-ra, partekatu irakaslearekin eta itsatsi esteka matxurako «Estekak» eremuan.' },
  { g: ['simulador', 'simulagailu', 'sare', 'red', 'topologia', 'diagrama', 'packet'], izena: 'Sare-simulagailua',
    e: '1) Arrastatu gailuak ezkerreko paletatik. 2) <b>🔌 Kableatu</b>: sakatu bi gailu. 3) Sakatu gailu bat eta bete IPa eskuineko panelean. 4) Behean: <b>📡 Ping</b>. Gurpilarekin zooma; hondoa arrastatu mugitzeko.', joan: '🧰 Tresnak' },
  { g: ['ping', 'no llega', 'ez dabil', 'no funciona', 'no hay conexion', 'konexio'], izena: 'Ping-ak huts egiten du',
    e: 'Egiaztatu ordenan: ① bi gailuek IP <b>zuzena eta bakarra</b>; ② <b>kablea</b> dago bidean; ③ azpisare desberdinak badira, <b>gatewaya</b> routerraren interfazearen IPa da; ④ <b>VLAN</b> bera; ⑤ WiFian <b>SSID eta pasahitza</b> AParen berdinak. Kontsolak esaten du zein urrats den.' },
  { g: ['gateway', 'atebide', 'puerta de enlace', 'enrutar', 'router', 'subred', 'azpisare'], izena: 'Gateway eta azpisareak',
    e: 'Bi gailu azpisare desberdinetan badaude, biek behar dute <b>gatewaya</b>: beren azpisareko routerraren interfazearen IPa (adib. g0/0 = 192.168.1.1). Routerrean, interfaze bakoitzak bere azpisarea du.' },
  { g: ['vlan'], izena: 'VLANak',
    e: 'Gailu bakoitzaren panelean «VLAN» eremua. VLAN desberdinetako gailuek ezin dute elkarri ping egin (simulagailuak ez du VLAN arteko bideratzerik). Erabili VLAN bera edo kendu.' },
  { g: ['wifi', 'ssid', 'inalambric', 'haririk', 'unifi', 'ubiquiti', 'punto de acceso', 'sarbide'], izena: 'WiFia',
    e: 'AParen panelean jarri <b>SSIDa eta pasahitza</b>. Gero, haririk gabeko gailu bakoitzean (eramangarria, mugikorra…) idatzi SSID eta pasahitz berdinak. Kable marratu urdinak WiFi lotura adierazten du.' },
  { g: ['cable', 'kable', 'cruzado', 'gurutzatu', 'directo', 'zuzen'], izena: 'Kable motak',
    e: 'Automatikoki aukeratzen da: <b>gurutzatua</b> (gorria, marratua) gailu berdinen artean (PC–PC, switch–switch, router–router), <b>zuzena</b> (urdina) bestela, eta <b>WiFi</b> AP eta haririk gabeko gailuen artean.' },
  { g: ['fisic', 'fisiko', 'plano', 'gela', 'sala', 'aula', 'oficina'], izena: 'Diagrama fisikoa',
    e: 'Goiko barran <b>🏗️ Fisikoa</b> → <b>▭ Gela</b> gelak sortzeko. Arrastatu gela edo bere izkina gorria tamaina aldatzeko. Gailuen kokapena ikuspegi bakoitzean bereizia da.' },
  { g: ['pc', 'muntai', 'montar', 'ordenador', 'presupuesto', 'aurrekontu', 'componente', 'osagai', 'pieza'], izena: 'PC muntaia',
    e: 'Kategoria bakoitzean aukeratu pieza (⛔ = bateraezina). Begiratu aurrekontu-barra eta bezeroaren beharrak (💡 Pista). <b>⚖️ Ebaluatu</b> eta, ondo badago, <b>📎 Atxiki entregara</b>: zerrenda prezio eta denda-estekekin.', joan: '🧰 Tresnak' },
  { g: ['socket', 'compatib', 'bateragarri', 'ddr', 'fuente', 'iturri', 'psu', 'watt'], izena: 'Bateragarritasuna',
    e: 'Begiratu: CPU eta plakaren <b>socketa</b> berdina; RAMa plakaren <b>DDR</b> mota; kaxak plakaren <b>formatua</b> (ATX/mATX/ITX) eta GPUaren luzera onartzen ditu; <b>iturria</b> ≥ CPU W + GPU W + 150 W (gomendatua %30 gehiago).' },
  { g: ['atxiki', 'adjunt', 'anexar', 'gehitu entrega'], r: ['taldea'], izena: 'Atxiki entregara',
    e: 'Tresna matxuraren barrutik ireki behar da («🌐 Sare-simulagailua» edo «🖥️ PC muntaia» botoiak). Bukatzean <b>📎 Atxiki entregara</b>: fitxategiak zuen entregan agertzen dira.' },
  { g: ['nota', 'ebaluazio', 'evaluacion', 'calificacion', 'zuzen'], izena: 'Nota',
    e: 'Irakasleak ebaluatzen duenean, matxurak «Ebaluatuta» egoera hartzen du. Ireki matxura nota eta iruzkina ikusteko.' },
  { g: ['matxura bidali', 'reportar', 'incidencia', 'averia', 'arazo', 'problema', 'bezero'], izena: 'Matxura bat jakinarazi',
    e: '<b>📨 Matxura bidali</b> fitxa: idatzi zure izena, laburpena eta zer gertatzen den. Egoera «Nire matxurak» taulan ikusiko duzu: Berria → Esleitua → Konponduta.', joan: '📨 Matxura bidali' },
  { g: ['esleitu', 'asignar', 'taldeak'], r: ['irakaslea'], izena: 'Matxura esleitu',
    e: '«Matxurak» fitxan, lerro bakoitzeko «Esleitu» zutabean aukeratu taldea. Lerroa nabarmentzen da eta «Taldeak» zutabean agertzen da. Matxura bera talde batera baino gehiagotara esleitu daiteke.', joan: 'Matxurak' },
  { g: ['katalogo', 'importar', 'inportatu', 'json'], r: ['irakaslea'], izena: 'Katalogoa inportatu',
    e: '«Matxurak» → <b>📥 Inportatu katalogoa</b> → aukeratu <code>katalogoa.json</code>. Lehendik daudenak eguneratzen dira; ebazpen ereduak ikasleek ez dituzte inoiz ikusten.', joan: 'Matxurak' },
  { g: ['pasahitz', 'contrasena', 'password', 'kontu', 'cuenta', 'usuario', 'erabiltzaile'], izena: 'Kontuak eta pasahitzak',
    e: 'Kontuak irakasleak sortzen ditu. Taldeek <code>t1</code>, <code>t2</code>… idazten dute; besteek posta osoa. Pasahitza ahaztu baduzu, eskatu irakasleari.' },
  { g: ['galdu', 'borrado', 'perdido', 'se borro', 'gorde', 'guardar'], izena: 'Lana gordetzea',
    e: 'Tresnetako lana <b>nabigatzaile honetan</b> gordetzen da automatikoki (beste ordenagailu batean ez dago). Ziurtatzeko: <b>📎 Atxiki entregara</b> edo ⬇️ JSON.' },
  { g: ['praktika', 'practica', 'entrenar', 'ariketa', 'ejercicio'], izena: 'Matxura praktika',
    e: '«🧰 Tresnak» → <b>🛠️ Matxura praktika</b>: 16 kasu urratsez urrats; erabaki bakoitzak azalpena du.', joan: '🧰 Tresnak' },
  { g: ['gida', 'tutorial', 'ayuda', 'laguntza', 'como empiezo', 'nola hasi'], izena: 'Gida ikusi', e: 'Ireki dizut urratsez urratseko gida. 👇', gida: true },
];

const garbi = t => t.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
/** Best FAQ entry for `testua` and role, or null. */
export function erantzun(testua, rola) {
  const t = garbi(testua);
  let onena = null, puntuak = 0;
  for (const f of FAQ) {
    if (f.r && !f.r.includes(rola)) continue;
    const p = f.g.reduce((s, g) => s + (t.includes(g) ? g.length : 0), 0); // longer matches weigh more
    if (p > puntuak) [onena, puntuak] = [f, p];
  }
  return onena;
}

/** Mounts the floating cube helper. opts: { rola, joan(fitxa), gida() } */
export function laguntzailea({ rola, joan, gida, erronka }) { // erronka: { izena, ireki } = the daily surprise challenge
  document.querySelector('.kubo-laguntza')?.remove();
  const nireak = FAQ.filter(f => !f.r || f.r.includes(rola));
  const proposamenak = nireak.slice(0, 6);
  const div = document.createElement('div');
  div.className = 'kubo-laguntza';
  div.innerHTML = `<section class="kubo-leihoa" hidden aria-label="Kubo laguntzailea">
      <header><span class="kuboa kolorea"></span><div><b>Kubo laguntzailea</b><small>Galdetu: entregak, ping, WiFi, PC muntaia…</small></div>
        <button data-itxi aria-label="Itxi">✕</button></header>
      <div class="kubo-mezuak" aria-live="polite"></div>
      <div class="kubo-txipak">${proposamenak.map(f => `<button data-faq="${FAQ.indexOf(f)}">${esc(f.izena)}</button>`).join('')}</div>
      <form><input name="q" placeholder="Idatzi zure galdera…" autocomplete="off" maxlength="200"><button class="nagusia" aria-label="Bidali">➤</button></form>
    </section>
    <button class="kubo-botoia" aria-label="Laguntza: Kubo laguntzailea" title="Laguntza behar?"><span class="kuboa"></span></button>`;
  document.body.append(div);
  const leihoa = div.querySelector('.kubo-leihoa'), mezuak = div.querySelector('.kubo-mezuak'), kubo = div.querySelector('header .kuboa');
  const gehitu = (html, nork) => { mezuak.insertAdjacentHTML('beforeend', `<p class="${nork}">${html}</p>`); mezuak.scrollTop = mezuak.scrollHeight; };
  function erantzunEman(f) {
    kubo.className = 'kuboa taupada'; // pulse while "thinking"
    setTimeout(() => {
      kubo.className = 'kuboa';
      if (!f) return gehitu(`Ez dut ulertu 🤔. Probatu hitz gutxiagorekin, edo aukeratu hauetako bat: ${nireak.slice(0, 8).map(x => `<button data-faq="${FAQ.indexOf(x)}">${esc(x.izena)}</button>`).join(' ')}`, 'kubo');
      gehitu(f.e + (f.joan ? ` <button data-joan="${esc(f.joan)}">➜ ${esc(f.joan)}</button>` : ''), 'kubo');
      if (f.gida) gida();
    }, 450);
  }
  div.querySelector('.kubo-botoia').onclick = () => {
    leihoa.hidden = !leihoa.hidden;
    if (!leihoa.hidden) {
      if (!mezuak.childElementCount) gehitu(`Kaixo! 👋 Ni naiz Harrobiako kuboa. Zertan lagun zaitzaket?`, 'kubo');
      if (erronka && localStorage.getItem('erronka') !== new Date().toDateString()) {
        localStorage.setItem('erronka', new Date().toDateString());
        gehitu(`🎲 <b>Eguneko erronka:</b> ${esc(erronka.izena)}. Diagnostikoa 2 minututan? <button data-erronka>Onartu erronka</button>`, 'kubo');
      }
      kubo.className = 'kuboa kolorea';
      div.querySelector('input').focus();
    }
  };
  div.onclick = ev => {
    const b = ev.target.closest('button');
    if (!b) return;
    if ('itxi' in b.dataset) leihoa.hidden = true;
    if (b.dataset.faq) { const f = FAQ[+b.dataset.faq]; gehitu(esc(f.izena), 'ni'); erantzunEman(f); }
    if (b.dataset.joan) joan(b.dataset.joan);
    if ('erronka' in b.dataset) { leihoa.hidden = true; erronka.ireki(); }
  };
  div.querySelector('form').onsubmit = ev => {
    ev.preventDefault();
    const q = ev.target.q.value.trim();
    if (!q) return;
    gehitu(esc(q), 'ni'); ev.target.q.value = '';
    erantzunEman(erantzun(q, rola));
  };
}
