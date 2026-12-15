// Matxura Simulator · sends each answer of the Google Form «Intzidentzia INFORMATIKOA» to the teachers' panel.
// Install (once, with the Form owner's account):
//   1. Form editor → ⋮ → Apps Script. Paste this whole file, replacing what is there.
//   2. Put in TOKENA the value shown by supabase/migrazioa-03.sql (apps_script_tokena). Never share it.
//   3. Save. Triggers (clock icon) → Add trigger → function «bidali», event source «From form», type «On form submit» → Save → allow access.
//   4. Send a test answer: it appears in the web, tab «🏫 Intzidentziak». Errors show under Executions.
// The answer is always kept in the Form's Sheet as well, so if this fails nothing is lost (import the Sheet's CSV in the panel).

const SUPABASE_URL = 'https://isruuzdsaverhuxpvqmw.supabase.co';
const GAKO_PUBLIKOA = 'sb_publishable_ZTS5qW0E6gZFb36m8Sk9Sw_A62XAtTF'; // public by design (same as config.js)
const TOKENA = 'ITSATSI_HEMEN_TOKENA';

function bidali(e) {
  const r = e.response, erantzunak = {};
  r.getItemResponses().forEach(i => { erantzunak[i.getItem().getTitle().trim().toUpperCase()] = i.getResponse(); });
  const posta = r.getRespondentEmail() || '';
  const fitxategiak = [].concat(erantzunak['ARGAZKIA EDO DOKUMENTUA'] || []); // file-upload answers are Drive file ids
  const datuak = {
    gakoa: TOKENA,
    posta: posta,
    kokapena: erantzunak['KOKAPENA'] || '',
    deskribapena: erantzunak['DESKRIBAPENA'] || '',
    eranskina: fitxategiak.map(id => 'https://drive.google.com/open?id=' + id).join(' '),
    form_id: Math.floor(r.getTimestamp().getTime() / 1000) + '|' + posta, // same key as the panel's CSV import
    jasota: r.getTimestamp().toISOString(),
  };
  const erantzuna = UrlFetchApp.fetch(SUPABASE_URL + '/rest/v1/rpc/intzidentzia_jaso', {
    method: 'post', contentType: 'application/json', headers: { apikey: GAKO_PUBLIKOA },
    payload: JSON.stringify(datuak), muteHttpExceptions: true,
  });
  if (erantzuna.getResponseCode() >= 300) throw new Error(erantzuna.getResponseCode() + ' ' + erantzuna.getContentText());
}
