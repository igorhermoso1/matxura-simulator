// Real incidents of the ikastola: the Form's location list and the CSV import of the Form's Google Sheet (history).

// The «KOKAPENA» drop-down of the Google Form «Intzidentzia INFORMATIKOA», in its order. Used as suggestions and for the floor filter.
const L = (solairua, ...gelak) => gelak.map(g => `${solairua} SOLAIRUA - ${g}`);
export const KOKAPENAK = [
  ...L(0, 'SARRERA-ROKODROMOA', 'ESKAILERAK', 'DUTXAK', 'IGERILEKUA', 'KOMUNAK', 'IGOGAILU GELA'),
  ...L(1, 'FITNESS', 'BILTEGIA', 'ALDAGELAK', 'TATAMIA', 'SPINNING', 'ESKAILERAK', 'IKASGELA'),
  ...L(3, 'BULEGO 301 (ZUZENDARITZA)', 'BULEGO 302 (BILERA GELA)', 'BULEGO 303 (GRABAZIO GELA)', 'SARRERA NAGUSIA', 'BILTEGIA 1 (KIROLA)',
    'IDAZKARITZA', 'IDAZKARITZA ZAHARRA', 'LARRIALDI IRTEERA', 'GARBIKETA BILTEGIA', 'KOMUNIKAZIO GELA', 'KOMUNAK', 'ARETO NAGUSIA',
    'BILTEGIA 2 (IDAZKARITZA)', 'BILTEGIA 3 (IDAZKARITZA)', 'A BULEGOA', 'B BULEGOA', 'C BULEGOA', 'ORIENTABIDE GELA', 'KAFETEGIA', 'ESKAILERAK'),
  ...L(4, 'GELA 401', 'GELA 402', 'GELA 403', 'GELA 404', 'GELA 405', 'GELA 406', 'GELA 407', 'GELA 408 A', 'GELA 408 B (ekipoak)',
    'GELA 409', 'GELA 410', 'PASABIDEA', 'KOMUNAK', 'JANTOKIA'),
  ...L(5, '501 - irakasle gela', '502 - txokoa', '503 - espezializazioa', '504 - 3D1', '505 - 3D2', 'GALDARA', 'KIK TAILERRA', 'BILTEGIA'),
  ...L(2, 'GELA 201', 'GELA 203', 'GELA 204', 'GELA 205', 'GELA 206', 'GELA 207', 'GELA 208', 'GELA 209', 'GELA 210', 'GELA 211', 'KOMUNAK', 'PASABIDEA'),
];
export const solairua = kokapena => kokapena.match(/^(\d) SOLAIRUA/)?.[1] ?? null;

// RFC 4180 CSV (quotes, "" escapes, newlines inside quotes): what Google Sheets exports. Separator auto-detected (, or ;).
export function csvIrakurri(testua) {
  testua = testua.replace(/^﻿/, '');
  const sep = (testua.split('\n')[0].match(/;/g) ?? []).length > (testua.split('\n')[0].match(/,/g) ?? []).length ? ';' : ',';
  const lerroak = [];
  let lerroa = [], gelaxka = '', komatxoetan = false;
  for (let i = 0; i < testua.length; i++) {
    const c = testua[i];
    if (komatxoetan) {
      if (c === '"' && testua[i + 1] === '"') { gelaxka += '"'; i++; }
      else if (c === '"') komatxoetan = false;
      else gelaxka += c;
    } else if (c === '"') komatxoetan = true;
    else if (c === sep) { lerroa.push(gelaxka); gelaxka = ''; }
    else if (c === '\n' || c === '\r') {
      if (c === '\r' && testua[i + 1] === '\n') i++;
      lerroa.push(gelaxka); lerroak.push(lerroa); lerroa = []; gelaxka = '';
    } else gelaxka += c;
  }
  if (gelaxka || lerroa.length) { lerroa.push(gelaxka); lerroak.push(lerroa); }
  return lerroak.filter(l => l.some(g => g.trim()));
}

// "15/12/2026 9:36:54" (Sheets, es/eu locale, local time) or anything Date understands.
function data(s) {
  const m = s.trim().match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})[ ,]+(\d{1,2}):(\d{2})(?::(\d{2}))?/);
  const d = m ? new Date(+m[3], m[2] - 1, +m[1], +m[4], +m[5], +(m[6] ?? 0)) : new Date(s);
  return isNaN(d) ? null : d;
}

// Sheet rows → intzidentziak rows. Columns found by their question title, the first one is the timestamp.
// form_id = '<unix seconds>|<email>', the same key the Apps Script sends, so re-importing never duplicates.
export function csvErrenkadak(testua) {
  const [goiburua, ...lerroak] = csvIrakurri(testua);
  if (!goiburua) return [];
  const zut = re => goiburua.findIndex(g => re.test(g.toLowerCase()));
  const [p, k, d, e] = [zut(/helbide|e-?mail|posta|correo/), zut(/kokapen/), zut(/deskribapen/), zut(/argazki|dokumentu/)];
  if (d < 0) throw new Error('CSVak ez du DESKRIBAPENA zutaberik');
  return lerroak.map(l => {
    const jasota = data(l[0] ?? ''), posta = (l[p] ?? '').trim();
    return jasota && l[d]?.trim() ? {
      form_id: `${Math.floor(jasota.getTime() / 1000)}|${posta}`, jasota: jasota.toISOString(), posta,
      kokapena: (l[k] ?? '').trim(), deskribapena: l[d].trim().slice(0, 5000), eranskina: (l[e] ?? '').replace(/,\s*/g, ' ').trim() || null,
    } : null;
  }).filter(Boolean);
}
