// Tailerra: the group's isometric pixel-art workshop. Each member's avatar sits where their task is
// (network table, PC workshop, desk, sofa while waiting for a grade); free members wander, snack or farm aura.
// Click an avatar, then the floor or a piece of furniture, to move it; after 45 s it goes back to its task.
// Teachers drop in as random events. Everything runs locally in the browser: no realtime, data refreshed every 60 s.
const W = 20, H = 14, OX = H * 32, OY = 150, CW = (W + H) * 32, CH = OY + (W + H) * 16 + 24, K = 2, WALL = 130;
const P = (i, j) => [OX + (i - j) * 32, OY + (i + j) * 16];
const url = p => new URL(`../irudiak/${p}`, import.meta.url).href;
const kargatu = src => new Promise(r => { const im = new Image(); im.onload = () => r(im); im.onerror = () => r(null); im.src = src; });

// Floor objects: footprint [i, i+fi) x [j, j+fj); seats are tiles an avatar can sit on, with the pose it uses there.
// Poses (sheet row 5): 0 type, 1 snack, 2 console, 3 aura. Flip = mirrored sprite (objects against the right wall).
const ALTZARIAK = [
  { s: 'racka-a', anim: ['racka-a', 'racka-b'], i: 2, j: 0, flip: 1 },
  { s: 'sare-mahaia', i: 5, j: 1, fj: 2 }, { s: 'aulkia', i: 4, j: 2, seat: 0, toki: 'sare' },
  { s: 'landarea', i: 7, j: 0 }, { s: 'landarea', i: 12, j: 0 },
  { s: 'tailer-mahaia', i: 14, j: 1, fj: 2 }, { s: 'aulkia', i: 13, j: 2, seat: 0, toki: 'tailer' },
  { s: 'apalategia', i: 16, j: 0, flip: 1 }, { s: 'tiradera', i: 17, j: 0, flip: 1 }, { s: 'landarea', i: 19, j: 0 },
  { s: 'landarea', i: 0, j: 0 }, { s: 'hozkailua', i: 0, j: 5 }, { s: 'sukaldea', i: 0, j: 6, fj: 2 },
  { s: 'aulki-altua', i: 1, j: 6, seat: 1 }, { s: 'aulki-altua', i: 1, j: 7, seat: 1 },
  { s: 'puf', i: 1, j: 9, seat: 1 }, { s: 'puf', i: 2, j: 9, seat: 1 }, { s: 'apalategia', i: 0, j: 11 },
  { s: 'alfonbra', i: 8, j: 6, fi: 2, fj: 2, lau: 1 },
  { s: 'sofa', i: 15, j: 6, fj: 2, seat: 2, toki: 'sofa' }, { s: 'tb-a', anim: ['tb-a', 'tb-b'], i: 17, j: 6, fj: 2 },
  ...[0, 1, 2, 3, 4].flatMap(k => [{ s: 'mahaia', piztuta: 1, i: 3 + 3 * k, j: 11, fj: 2, mahaia: k },
    { s: 'aulkia', i: 2 + 3 * k, j: 12, seat: 0, toki: 'mahaia', mahaia: k }]),
].map(o => ({ fi: 1, fj: 1, ...o }));
const HORMAKOAK = [{ s: 'taula', horma: 'L', at: 3, h0: 34, taula: 1 }, { s: 'atea', horma: 'R', at: 9.5, h0: 0 }];
const ATEA = [9, 0];
const IZENAK = [...new Set([...ALTZARIAK.flatMap(o => o.anim ?? [o.s]), 'mahaia-itzalita', ...HORMAKOAK.map(o => o.s)])];

// Seats: one per seat tile (the sofa has two). Rug tiles are standing aura spots.
const ESERLEKUAK = ALTZARIAK.filter(o => o.seat !== undefined).flatMap(o =>
  Array.from({ length: o.fi * o.fj }, (_, n) => ({ o, i: o.i + n % o.fi, j: o.j + Math.floor(n / o.fi), pose: o.seat, toki: o.toki, mahaia: o.mahaia })));
const ALFONBRA = ALTZARIAK.find(o => o.lau);
const blokeatuta = new Set(ALTZARIAK.filter(o => !o.lau).flatMap(o =>
  Array.from({ length: o.fi * o.fj }, (_, n) => `${o.i + n % o.fi},${o.j + Math.floor(n / o.fi)}`)));
const objektuaHemen = (i, j) => ALTZARIAK.find(o => !o.lau && i >= o.i && i < o.i + o.fi && j >= o.j && j < o.j + o.fj);
const libreak = [];
for (let i = 0; i < W; i++) for (let j = 0; j < H; j++) if (!blokeatuta.has(`${i},${j}`)) libreak.push([i, j]);

// Shortest 4-way path on the tile grid; the goal may be a seat (blocked for walking through, not for arriving).
function bidea([si, sj], [gi, gj]) {
  const gako = (i, j) => i * H + j, aurrekoa = new Map([[gako(si, sj), null]]), q = [[si, sj]];
  while (q.length) {
    const [i, j] = q.shift();
    if (i === gi && j === gj) break;
    for (const [a, b] of [[i + 1, j], [i - 1, j], [i, j + 1], [i, j - 1]]) {
      if (a < 0 || b < 0 || a >= W || b >= H || aurrekoa.has(gako(a, b))) continue;
      if (blokeatuta.has(`${a},${b}`) && !(a === gi && b === gj)) continue;
      aurrekoa.set(gako(a, b), [i, j]); q.push([a, b]);
    }
  }
  if (!aurrekoa.has(gako(gi, gj))) return [[gi, gj]]; // unreachable: hop straight there rather than freeze
  const out = []; for (let p = [gi, gj]; p && (p[0] !== si || p[1] !== sj); p = aurrekoa.get(gako(...p))) out.unshift(p);
  return out;
}
console.assert(bidea([9, 0], [9, 3]).length === 3 && bidea([3, 10], [2, 12]).at(-1).join() === '2,12', 'tailerra: bidea');

const ausaz = a => a[Math.floor(Math.random() * a.length)];
const NORA = { SE: 0, NE: 1, SW: 2, NW: 3 };

export async function tailerra(el, { datuak, soinua = () => {}, onTaula = () => {}, onTresna = () => {}, irakasleak = ['igor', 'jonathan'] }) {
  el.innerHTML = `<div class="tailer-tresnak" role="toolbar" aria-label="Tailerraren zooma">
      <button data-zoom="-1" title="Txikiagotu" aria-label="Txikiagotu">−</button><output>100 %</output><button data-zoom="1" title="Handiagotu" aria-label="Handiagotu">+</button>
      <button data-zoom="0" title="Doitu">Doitu</button><button data-osoa title="Pantaila osoa">⛶ Pantaila osoa</button></div>
    <div class="tailer-markoa"><canvas class="tailerra-canvas" width="${CW * K}" height="${CH * K}" role="img"
    aria-label="Taldearen tailerra: taldekideen avatarrak euren lanean"></canvas></div>`;
  const cv = el.querySelector('canvas'), ctx = cv.getContext('2d'), markoa = el.querySelector('.tailer-markoa');
  // Zoom = the canvas grows inside a scrolling frame; clicks still map through getBoundingClientRect.
  let zooma = 1, arrastatu = null; const bizia = new AbortController(); // window listeners, dropped when the scene stops
  const zoomJarri = z => {
    const fx = (markoa.scrollLeft + markoa.clientWidth / 2) / markoa.scrollWidth, fy = (markoa.scrollTop + markoa.clientHeight / 2) / markoa.scrollHeight;
    zooma = Math.min(3, Math.max(1, Math.round(z * 4) / 4)); cv.style.width = zooma * 100 + '%';
    el.querySelector('output').textContent = Math.round(zooma * 100) + ' %';
    markoa.scrollLeft = fx * markoa.scrollWidth - markoa.clientWidth / 2; markoa.scrollTop = fy * markoa.scrollHeight - markoa.clientHeight / 2;
  };
  el.querySelectorAll('[data-zoom]').forEach(b => b.onclick = () => zoomJarri(+b.dataset.zoom ? zooma + +b.dataset.zoom * .25 : 1));
  el.querySelector('[data-osoa]').onclick = () => document.fullscreenElement ? document.exitFullscreen() : el.requestFullscreen?.();
  markoa.addEventListener('wheel', ev => { if (ev.ctrlKey) { ev.preventDefault(); zoomJarri(zooma - Math.sign(ev.deltaY) * .25); } }, { passive: false });
  // drag to pan when zoomed in; a short drag is still a click
  markoa.onpointerdown = ev => { if (zooma > 1) arrastatu = { x: ev.clientX, y: ev.clientY, l: markoa.scrollLeft, t: markoa.scrollTop, mugitu: 0 }; };
  addEventListener('pointerup', () => setTimeout(() => { arrastatu = null; }), { signal: bizia.signal });
  const img = Object.fromEntries(await Promise.all(IZENAK.map(async n => [n, await kargatu(url(`lobby/jokoa/${n}.png`))])));
  const orriak = {}, orria = async k => (orriak[k] ??= kargatu(url(`avatarrak/jokoa/${k}.png`)));

  let pertsonak = [], esaldiak = {}, enpresa = '', hautatua = null, gainean = null, bisita = Date.now() + 40e3 + Math.random() * 50e3,
    nestro = Date.now() + 120e3 + Math.random() * 120e3, kea = [];
  const okupatuta = () => new Set(pertsonak.map(p => p.eserlekua).filter(Boolean));

  // Where a member should be right now, from their task (computed by app.js) or a random free-time activity.
  function helburua(p) {
    const lana = p.lana?.toki, hartuta = okupatuta(); hartuta.delete(p.eserlekua);
    const libre = e => !hartuta.has(e);
    if (lana === 'mahaia') { const e = ESERLEKUAK.find(e => e.toki === 'mahaia' && e.mahaia === p.mahaia); if (e && libre(e)) return { e }; }
    if (lana && lana !== 'mahaia') { const e = ESERLEKUAK.find(e => e.toki === lana && libre(e)); if (e) return { e }; }
    if (lana) { const e = ESERLEKUAK.find(e => e.toki === 'mahaia' && libre(e)); if (e) return { e }; }
    const r = Math.random();
    if (r < .3) { const e = ausaz(ESERLEKUAK.filter(e => e.pose === 1 && libre(e))); if (e) return { e }; }
    if (r < .5 && ALFONBRA) return { t: [ALFONBRA.i + (Math.random() * 2 | 0), ALFONBRA.j + (Math.random() * 2 | 0)], pose: 3 };
    return { t: ausaz(libreak) };
  }
  function joan(p, h) {
    p.eserlekua = h.e ?? null; p.pose = h.e ? h.e.pose : h.pose ?? null;
    const t = h.e ? [h.e.i, h.e.j] : h.t;
    p.bidea = bidea([Math.round(p.i), Math.round(p.j)], t);
    p.noiz = Date.now() + (h.e ? 9e9 : 8e3 + Math.random() * 7e3); // seated at a task: stay until the task changes
  }

  async function freskatu() {
    const d = await datuak().catch(() => null);
    if (!d) return;
    esaldiak = d.esaldiak ?? {}; enpresa = d.enpresa ?? '';
    const berriak = [];
    let m = 0;
    for (const k of d.kideak.filter(k => k.avatarra)) {
      let p = pertsonak.find(p => p.id === k.id);
      if (!p) p = { id: k.id, i: ATEA[0], j: ATEA[1], bidea: [], noiz: 0, norabidea: 'SW' };
      const lehen = p.lana?.toki;
      Object.assign(p, { izena: k.izena, lana: k.lana, orria: await orria(k.avatarra) });
      p.mahaia = k.lana?.toki === 'mahaia' ? m++ : -1;
      if (lehen !== p.lana?.toki && !(p.eskuz > Date.now())) p.noiz = 0;
      if (p.orria) berriak.push(p);
    }
    pertsonak = [...berriak, ...pertsonak.filter(p => p.irakaslea)];
  }

  // Teacher visit: in by the door, two or three stops next to members with a speech bubble, out again.
  async function irakasleaSartu() {
    const k = ausaz(irakasleak), orri = await orria(k);
    if (!orri) return; // sheet not generated yet: no visit
    const geldiuneak = pertsonak.filter(p => !p.irakaslea).sort(() => Math.random() - .5).slice(0, 2 + (Math.random() * 2 | 0))
      .map(p => [[1, 0], [0, 1], [-1, 0], [0, -1]].map(([a, b]) => [Math.round(p.i) + a, Math.round(p.j) + b])
        .find(([a, b]) => a >= 0 && b >= 0 && a < W && b < H && !blokeatuta.has(`${a},${b}`)) ?? ausaz(libreak));
    if (!geldiuneak.length) geldiuneak.push(ausaz(libreak), ausaz(libreak));
    const lista = esaldiak[k]?.length ? esaldiak[k] : ['Kaixo, zer moduz?'];
    pertsonak.push({ id: 'ir-' + k, izena: k[0].toUpperCase() + k.slice(1), irakaslea: 1, orria: orri, i: ATEA[0], j: ATEA[1],
      bidea: [], noiz: 0, norabidea: 'SW', geldiuneak: [...geldiuneak, ATEA], lista });
    soinua('irakaslea');
  }
  // Nestro: a chaotic mishap. He teleports (no walking) next to two or three members and knocks each one off their task
  // for 20 s with a random setback. Only the lobby scene changes: no data, marks or deadlines are touched.
  async function nestroSartu() {
    const orri = await orria('nestro'), biktimak = pertsonak.filter(p => !p.irakaslea).sort(() => Math.random() - .5).slice(0, 2 + (Math.random() * 2 | 0));
    if (!orri || !biktimak.length) return;
    pertsonak.push({ id: 'nestro', izena: 'Nestro', irakaslea: 1, nestro: 1, orria: orri, i: ATEA[0], j: ATEA[1] + 2, bidea: [], noiz: 0, norabidea: 'SW', biktimak, kanpoan: 1 });
  }
  const ZORIGAITZAK = ['Bamf! Kablea lapurtu dizut!', 'Pantaila urdina! Hehehe…', 'Kafea teklatuaren gainera!', 'Wifia desagertu da… bamf!',
    'Zure RAMa nirea da orain!', 'Pasahitza aldatu dizut!', 'Inprimagailuak papera jan du!', 'Eguneratzea: % 0… % 1…'];
  function nestroPentsatu(p, orain) {
    if (p.itxaron > orain) return;
    const b = p.biktimak.shift();
    kea.push({ i: p.i, j: p.j, arte: orain + 700 });
    if (!b) { pertsonak = pertsonak.filter(x => x !== p); soinua('nestro'); return; } // bamf out
    const ondoan = [[1, 0], [0, 1], [-1, 0], [0, -1]].map(([a, c]) => [Math.round(b.i) + a, Math.round(b.j) + c])
      .find(([a, c]) => a >= 0 && c >= 0 && a < W && c < H && !blokeatuta.has(`${a},${c}`)) ?? ausaz(libreak);
    [p.i, p.j] = ondoan; p.kanpoan = 0; kea.push({ i: p.i, j: p.j, arte: orain + 700 }); soinua('nestro');
    p.bunbuiloa = { testua: ausaz(ZORIGAITZAK), arte: orain + 3.5e3 }; p.itxaron = orain + 4e3;
    b.bunbuiloa = { testua: 'Ezta posible!', arte: orain + 2.5e3 }; b.zorabioa = orain + 20e3;
    joan(b, { t: ausaz(libreak) }); b.eskuz = b.noiz = orain + 20e3; // knocked off the task; back to it after 20 s
  }
  function irakasleaPentsatu(p, orain) {
    if (p.itxaron > orain) return;
    const hurrengoa = p.geldiuneak.shift();
    if (!hurrengoa) { pertsonak = pertsonak.filter(x => x !== p); return; }
    if (p.etorri) { p.bunbuiloa = { testua: ausaz(p.lista), arte: orain + 4e3 }; p.itxaron = orain + 4.5e3; p.geldiuneak.unshift(hurrengoa); p.etorri = 0; return; }
    p.bidea = bidea([Math.round(p.i), Math.round(p.j)], hurrengoa); p.etorri = p.geldiuneak.length > 0; p.itxaron = 0;
  }

  // ---- drawing ----
  const irudia = (n, x, y, flip) => {
    const im = img[n]; if (!im) return;
    if (!flip) return ctx.drawImage(im, Math.round(x), Math.round(y));
    ctx.save(); ctx.translate(Math.round(x) + im.width, Math.round(y)); ctx.scale(-1, 1); ctx.drawImage(im, 0, 0); ctx.restore();
  };
  const altzariaMarraztu = (o, t) => {
    const n = o.anim ? o.anim[Math.floor(t / 700) % 2] : o.mahaia !== undefined && o.s === 'mahaia' && !pertsonak.some(p => p.eserlekua?.mahaia === o.mahaia && p.eserlekua.toki === 'mahaia' && !p.bidea.length) ? 'mahaia-itzalita' : o.s;
    const im = img[n]; if (!im) return;
    const [x] = P(o.i + o.fi / 2, o.j + o.fj / 2), [, y] = P(o.i + o.fi, o.j + o.fj);
    irudia(n, x - im.width / 2, y - im.height + (o.lau ? -(o.fi + o.fj) * 8 + im.height / 2 : 2), o.flip);
  };
  const hormakoaBox = o => {
    const im = img[o.s]; if (!im) return null;
    const [x, y] = o.horma === 'L' ? P(0, o.at) : P(o.at, 0);
    return [x - im.width / 2, y + im.width / 4 - o.h0 - im.height, im.width, im.height];
  };
  // Room shell drawn by code: warm wood floor, sky walls with a Harrobia red band, two windows with sunlight, the company sign.
  const lauki = (a, b, c, d, kolorea) => { ctx.beginPath(); ctx.moveTo(...a); ctx.lineTo(...b); ctx.lineTo(...c); ctx.lineTo(...d); ctx.closePath(); ctx.fillStyle = kolorea; ctx.fill(); };
  const gora = ([x, y], h) => [x, y - h];
  // A window on a wall: L walls run along j at i=0, R walls along i at j=0. a = centre, w = width in tiles.
  function leihoa(horma, a, w, t) {
    const Q = horma === 'L' ? k => P(0, k) : k => P(k, 0), p0 = Q(a - w / 2), p1 = Q(a + w / 2);
    lauki(gora(p0, 108), gora(p1, 108), gora(p1, 44), gora(p0, 44), '#003082');
    const g = ctx.createLinearGradient(0, p0[1] - 104, 0, p0[1] - 48); g.addColorStop(0, '#7FC4EA'); g.addColorStop(1, '#D6F0FA');
    const m = 5, q0 = Q(a - w / 2 + .12), q1 = Q(a + w / 2 - .12);
    lauki(gora(q0, 108 - m), gora(q1, 108 - m), gora(q1, 44 + m), gora(q0, 44 + m), g);
    const qm = Q(a); ctx.strokeStyle = '#003082'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(...gora(qm, 104)); ctx.lineTo(...gora(qm, 48)); ctx.moveTo(...gora(q0, 76)); ctx.lineTo(...gora(q1, 76)); ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,.55)'; for (let n = 0; n < 2; n++) { const [x, y] = gora(Q(a - w / 4 + n * w / 2), 96); ctx.fillRect(x - 6, y + (horma === 'L' ? 3 : -3), 3, 14); }
    // sunbeam on the floor, breathing slowly
    const al = .16 + .04 * Math.sin(t / 1500), f = horma === 'L' ? k => P(3.5, k) : k => P(k, 3.5);
    ctx.globalAlpha = al; lauki(Q(a - w / 2), Q(a + w / 2), f(a + w / 2 + 1), f(a - w / 2 + 1), '#FFF6C8'); ctx.globalAlpha = 1;
  }
  function errotulua() { // company sign on the right wall, skewed to the wall's slope
    if (!enpresa) return;
    ctx.save(); const [x, y] = P(5.2, 0); ctx.translate(x, y - 116); ctx.transform(1, .5, 0, 1, 0, 0);
    ctx.font = '700 15px "Space Grotesk", system-ui, sans-serif'; const w = Math.min(ctx.measureText(enpresa).width + 24, 260);
    ctx.fillStyle = '#E8183A'; ctx.fillRect(0, 0, w, 24); ctx.fillStyle = '#B3102A'; ctx.fillRect(0, 21, w, 3);
    ctx.fillStyle = '#fff'; ctx.textAlign = 'left'; ctx.fillText(enpresa, 12, 17, w - 24); ctx.restore();
  }
  function lurra(t) {
    const g = ctx.createLinearGradient(0, 0, 0, CH); g.addColorStop(0, '#CFEAF4'); g.addColorStop(1, '#F7FBFD');
    ctx.fillStyle = g; ctx.fillRect(0, 0, CW, CH);
    const horma = (a, b, kolorea) => {
      lauki(a, b, gora(b, WALL), gora(a, WALL), kolorea);
      lauki(gora(a, 30), gora(b, 30), gora(b, 22), gora(a, 22), '#E8183A'); // Harrobia red band
      lauki(gora(a, 8), gora(b, 8), b, a, '#003082');
      ctx.beginPath(); ctx.moveTo(...gora(a, WALL)); ctx.lineTo(...gora(b, WALL)); ctx.lineWidth = 4; ctx.strokeStyle = '#003082'; ctx.stroke();
    };
    horma(P(0, H), P(0, 0), '#BFE6F1'); horma(P(0, 0), P(W, 0), '#A6DAEA');
    for (let i = 0; i < W; i++) for (let j = 0; j < H; j++) // wood planks along i, two tones, staggered joints
      lauki(P(i, j), P(i + 1, j), P(i + 1, j + 1), P(i, j + 1), j % 2 ? ((i + j) % 3 ? '#D9A86C' : '#D19F62') : ((i * 7 + j) % 4 ? '#E3B57B' : '#DBAC71'));
    ctx.strokeStyle = 'rgba(122,72,30,.25)'; ctx.lineWidth = 1; ctx.beginPath();
    for (let j = 1; j < H; j++) { ctx.moveTo(...P(0, j)); ctx.lineTo(...P(W, j)); }
    ctx.stroke();
    leihoa('L', 9, 2.4, t); leihoa('R', 15.5, 2.4, t); errotulua();
    ctx.beginPath(); ctx.moveTo(...P(0, H)); ctx.lineTo(...P(W, H)); ctx.lineTo(...P(W, 0)); ctx.lineWidth = 3; ctx.strokeStyle = '#003082'; ctx.stroke();
  }
  function bunbuiloa(x, y, testua) {
    ctx.font = '600 12px "Space Grotesk", system-ui, sans-serif';
    const hitzak = testua.split(' '), lerroak = [''];
    for (const h of hitzak) { const l = (lerroak.at(-1) + ' ' + h).trim(); if (ctx.measureText(l).width > 170 && lerroak.at(-1)) lerroak.push(h); else lerroak[lerroak.length - 1] = l; }
    const w = Math.max(...lerroak.map(l => ctx.measureText(l).width)) + 16, h = lerroak.length * 15 + 10, bx = Math.round(x - w / 2), by = Math.round(y - h - 10);
    ctx.fillStyle = '#fff'; ctx.strokeStyle = '#003082'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.roundRect(bx, by, w, h, 6); ctx.moveTo(x - 6, by + h); ctx.lineTo(x, by + h + 8); ctx.lineTo(x + 6, by + h); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#fff'; ctx.fillRect(x - 5, by + h - 2, 10, 3);
    ctx.fillStyle = '#14213D'; ctx.textAlign = 'center'; lerroak.forEach((l, n) => ctx.fillText(l, x, by + 16 + n * 15));
  }
  function etiketa(x, y, testua) {
    ctx.font = '600 11px "Space Grotesk", system-ui, sans-serif'; ctx.textAlign = 'center';
    const w = ctx.measureText(testua).width + 12;
    ctx.fillStyle = '#003082'; ctx.beginPath(); ctx.roundRect(Math.round(x - w / 2), y - 13, w, 17, 8); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.fillText(testua, x, y);
  }
  const oinak = p => { const [x, y] = P(p.i + .5, p.j + .5); return [x, y + (p.eserita ? -10 : 0)]; };
  function pertsonaMarraztu(p, t) {
    if (p.kanpoan) return;
    const [x, y] = oinak(p), mugitzen = p.bidea.length > 0;
    let row, col;
    if (mugitzen) { row = 1 + NORA[p.norabidea]; col = Math.floor(t / 125) % 4; }
    else if (p.pose !== null && p.pose !== undefined && p.heldu) { row = 5; col = p.pose; }
    else { row = 0; col = NORA[p.norabidea]; }
    if (p === hautatua) { ctx.strokeStyle = '#E8183A'; ctx.lineWidth = 2; ctx.setLineDash([4, 3]); ctx.beginPath(); ctx.ellipse(x, y - 1, 20, 9, 0, 0, 7); ctx.stroke(); ctx.setLineDash([]); }
    else if (!p.eserita) { ctx.fillStyle = 'rgba(0,48,130,.18)'; ctx.beginPath(); ctx.ellipse(x, y - 1, 16, 6, 0, 0, 7); ctx.fill(); }
    ctx.drawImage(p.orria, col * 64, row * 112, 64, 112, Math.round(x - 32), Math.round(y - 108), 64, 112);
    if (p.pose === 3 && p.heldu && !mugitzen) { // aura sparkle, drawn by code
      ctx.fillStyle = '#98D8E8'; for (let n = 0; n < 5; n++) { const a = t / 600 + n * 1.26; ctx.fillRect(Math.round(x + Math.cos(a) * 24), Math.round(y - 50 + Math.sin(a * 1.3) * 30), 3, 3); }
    }
  }
  function goikoak(p, orain) {
    const [x, y] = oinak(p), burua = y - 100;
    if (p.lana?.larria && !p.irakaslea) {
      ctx.fillStyle = p.lana.larria === 'pasata' ? '#E8183A' : '#F5B700'; ctx.strokeStyle = '#14213D'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.roundRect(Math.round(x + 10), burua - 8, 14, 18, 4); ctx.fill(); ctx.stroke();
      ctx.fillStyle = p.lana.larria === 'pasata' ? '#fff' : '#14213D'; ctx.font = '700 13px system-ui'; ctx.textAlign = 'center'; ctx.fillText('!', x + 17, burua + 6);
    }
    if (p.kanpoan) return;
    if (p.zorabioa > orain) { ctx.fillStyle = '#F5B700'; for (let n = 0; n < 3; n++) { const a = orain / 250 + n * 2.1; ctx.fillRect(Math.round(x + Math.cos(a) * 14) - 2, Math.round(burua + 6 + Math.sin(a) * 4) - 2, 5, 5); } }
    if (p.bunbuiloa?.arte > orain) bunbuiloa(x, burua - 8, p.bunbuiloa.testua);
    else if (p === hautatua || p === gainean || p.irakaslea) etiketa(x, burua - 6, p.izena);
  }

  // ---- loop ----
  let lehen = performance.now(), bizirik = true;
  const tenporizadorea = setInterval(() => { if (!cv.isConnected) return gelditu(); freskatu(); }, 60e3);
  const gelditu = () => { bizirik = false; clearInterval(tenporizadorea); bizia.abort(); };
  function pausoa(dt, orain) {
    if (orain > bisita) { bisita = orain + 240e3 + Math.random() * 240e3; irakasleaSartu(); }
    if (orain > nestro) { nestro = orain + 480e3 + Math.random() * 420e3; nestroSartu(); }
    for (const p of pertsonak) {
      if (p.bidea.length) {
        let v = 2.6 * dt; // tiles this step; may cross several tiles when frames are slow (background tab)
        while (v > 0 && p.bidea.length) {
          const [ti, tj] = p.bidea[0], di = ti - p.i, dj = tj - p.j, d = Math.hypot(di, dj);
          if (d) p.norabidea = Math.abs(di) > Math.abs(dj) ? (di > 0 ? 'SE' : 'NW') : (dj > 0 ? 'SW' : 'NE');
          p.heldu = 0; p.eserita = 0;
          if (d <= v) { p.i = ti; p.j = tj; p.bidea.shift(); v -= d; if (!p.bidea.length) { p.heldu = 1; if (p.eserlekua) { p.norabidea = 'SE'; p.eserita = p.pose !== 3; } } }
          else { p.i += di / d * v; p.j += dj / d * v; v = 0; }
        }
      } else if (p.nestro) nestroPentsatu(p, orain);
      else if (p.irakaslea) irakasleaPentsatu(p, orain);
      else if (orain > p.noiz && !(p.eskuz > orain)) joan(p, helburua(p));
    }
  }
  function marraztu(orain) {
    const t = performance.now();
    ctx.setTransform(K, 0, 0, K, 0, 0); ctx.imageSmoothingEnabled = false;
    lurra(t);
    for (const o of HORMAKOAK) { const b = hormakoaBox(o); if (b) irudia(o.s, b[0], b[1], o.horma === 'R'); }
    if (ALFONBRA) { altzariaMarraztu(ALFONBRA, t); const [x, y] = P(ALFONBRA.i + 1, ALFONBRA.j + 1);
      ctx.fillStyle = `rgba(152,216,232,${.12 + .1 * Math.sin(t / 500)})`; ctx.beginPath(); ctx.ellipse(x, y, 56, 26, 0, 0, 7); ctx.fill(); }
    const gauzak = [...ALTZARIAK.filter(o => !o.lau).map(o => ({ k: o.i + o.fi / 2 + o.j + o.fj / 2, f: () => altzariaMarraztu(o, t) })),
      ...pertsonak.map(p => ({ k: p.eserlekua && p.heldu && !p.bidea.length && p.pose !== 3
        ? p.eserlekua.o.i + p.eserlekua.o.fi / 2 + p.eserlekua.o.j + p.eserlekua.o.fj / 2 + .01 : p.i + p.j + 1, f: () => pertsonaMarraztu(p, t) }))];
    gauzak.sort((a, b) => a.k - b.k).forEach(g => g.f());
    kea = kea.filter(k => k.arte > orain);
    for (const k of kea) { const [x, y] = P(k.i + .5, k.j + .5), f = 1 - (k.arte - orain) / 700; // Nestro's purple smoke puff
      for (let n = 0; n < 7; n++) { const a = n * .9; ctx.fillStyle = `rgba(${n % 2 ? '60,40,110' : '120,90,190'},${.8 * (1 - f)})`;
        ctx.beginPath(); ctx.arc(x + Math.cos(a) * 22 * f, y - 40 + Math.sin(a) * 30 * f, 8 + 10 * f, 0, 7); ctx.fill(); } }
    pertsonak.forEach(p => goikoak(p, orain));
  }
  function begizta(t) {
    if (!bizirik) return;
    if (!cv.isConnected) return gelditu();
    const dt = Math.min(1, (t - lehen) / 1000); lehen = t;
    const orain = Date.now(); pausoa(dt, orain); marraztu(orain);
    requestAnimationFrame(begizta);
  }

  // ---- input ----
  const puntua = ev => { const r = cv.getBoundingClientRect(); return [(ev.clientX - r.left) * CW / r.width, (ev.clientY - r.top) * CH / r.height]; };
  const pertsonaHemen = (x, y) => [...pertsonak].filter(p => !p.irakaslea).reverse().find(p => { const [fx, fy] = oinak(p); return Math.abs(x - fx) < 18 && y < fy + 4 && y > fy - 96; });
  const taulaHemen = (x, y) => HORMAKOAK.filter(o => o.taula).some(o => { const b = hormakoaBox(o); return b && x > b[0] && x < b[0] + b[2] && y > b[1] && y < b[1] + b[3]; });
  const lauza = (x, y) => { const a = (x - OX) / 64, b = (y - OY) / 32; return [Math.floor(b + a), Math.floor(b - a)]; };
  // With no avatar selected, the network table (and rack) opens the network simulator, the workshop table PC muntaia.
  const TRESNA = { 'sare-mahaia': 0, 'racka-a': 0, 'tailer-mahaia': 1 };
  const tresnaHemen = (x, y) => { const o = objektuaHemen(...lauza(x, y)); return o ? TRESNA[o.s] : undefined; };
  cv.onpointermove = ev => {
    if (arrastatu && ev.buttons) { const dx = ev.clientX - arrastatu.x, dy = ev.clientY - arrastatu.y;
      if (Math.hypot(dx, dy) > 6) arrastatu.mugitu = 1;
      if (arrastatu.mugitu) { markoa.scrollLeft = arrastatu.l - dx; markoa.scrollTop = arrastatu.t - dy; cv.style.cursor = 'grabbing'; return; } }
    const [x, y] = puntua(ev); gainean = pertsonaHemen(x, y);
    cv.style.cursor = gainean || taulaHemen(x, y) || hautatua || tresnaHemen(x, y) !== undefined ? 'pointer' : 'default';
  };
  cv.onclick = ev => {
    if (arrastatu?.mugitu) return;
    const [x, y] = puntua(ev), orain = Date.now(), p = pertsonaHemen(x, y);
    if (p) { hautatua = p; soinua('klik'); p.bunbuiloa = { testua: p.lana?.testua ?? 'Atsedenaldia', arte: orain + 4e3 }; return; }
    if (taulaHemen(x, y)) { soinua('klik'); return onTaula(); }
    if (!hautatua) { const t = tresnaHemen(x, y); if (t !== undefined) { soinua('klik'); onTresna(t); } return; }
    const [i, j] = lauza(x, y); if (i < 0 || j < 0 || i >= W || j >= H) { hautatua = null; return; }
    const o = objektuaHemen(i, j), hartuta = okupatuta(); hartuta.delete(hautatua.eserlekua);
    const eserleku = (iragazi) => ESERLEKUAK.filter(e => iragazi(e) && !hartuta.has(e)).sort((a, b) => Math.hypot(a.i - i, a.j - j) - Math.hypot(b.i - i, b.j - j))[0];
    let h;
    if (o?.seat !== undefined) h = { e: eserleku(e => e.o === o) };
    else if (o?.s === 'hozkailua' || o?.s === 'sukaldea') h = { e: eserleku(e => e.pose === 1) };
    else if (o?.s === 'mahaia') h = { e: eserleku(e => e.toki === 'mahaia' && e.mahaia === o.mahaia) };
    else if (o?.s?.startsWith('tb')) h = { e: eserleku(e => e.toki === 'sofa') };
    else if (o?.s === 'sare-mahaia' || o?.s === 'tailer-mahaia') h = { e: eserleku(e => e.toki === (o.s === 'sare-mahaia' ? 'sare' : 'tailer')) };
    else if (!o) h = { t: [i, j], pose: ALFONBRA && i >= ALFONBRA.i && i < ALFONBRA.i + 2 && j >= ALFONBRA.j && j < ALFONBRA.j + 2 ? 3 : null };
    if (!h || (!h.e && !h.t)) return;
    joan(hautatua, h); hautatua.eskuz = orain + 45e3; hautatua.noiz = orain + 45e3; soinua('klik');
  };

  await freskatu();
  requestAnimationFrame(begizta);
  return { freskatu, gelditu, hautatu: id => { hautatua = pertsonak.find(p => String(p.id) === String(id)) ?? null; if (hautatua) hautatua.bunbuiloa = { testua: hautatua.lana?.testua ?? 'Atsedenaldia', arte: Date.now() + 4e3 }; },
    _bisita: () => { bisita = 0; }, _nestro: () => { nestro = 0; } };
}
