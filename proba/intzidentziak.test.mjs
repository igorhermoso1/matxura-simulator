// CSV import of the Form's Sheet: quotes, newlines inside a cell, Drive links, and stable form_id.
import assert from 'node:assert/strict';
import { csvIrakurri, csvErrenkadak, KOKAPENAK, solairua } from '../tresnak/intzidentziak.js';

assert.deepEqual(csvIrakurri('a,"b ""c""",d\r\n1,"x\ny",3\n'), [['a', 'b "c"', 'd'], ['1', 'x\ny', '3']]);
assert.deepEqual(csvIrakurri('﻿a;b\n1;2'), [['a', 'b'], ['1', '2']]);

const csv = `Marca temporal,Helbide elektronikoa,KOKAPENA,DESKRIBAPENA,ARGAZKIA EDO DOKUMENTUA
15/12/2026 9:36:54,ane@harrobia.net,4 SOLAIRUA - GELA 401,"Proiektoreak ez du irudirik.
Kablea aldatu dut.","https://drive.google.com/open?id=A, https://drive.google.com/open?id=B"
15/12/2026 10:00:00,jon@harrobia.net,3 SOLAIRUA - IDAZKARITZA,,
bad date,x@y,z,Zerbait,`;
const r = csvErrenkadak(csv);
assert.equal(r.length, 1); // empty description and unreadable date are skipped
assert.equal(r[0].posta, 'ane@harrobia.net');
assert.equal(r[0].kokapena, '4 SOLAIRUA - GELA 401');
assert.match(r[0].deskribapena, /irudirik\.\nKablea/);
assert.equal(r[0].eranskina, 'https://drive.google.com/open?id=A https://drive.google.com/open?id=B');
assert.equal(r[0].form_id, `${Math.floor(new Date(2026, 11, 15, 9, 36, 54).getTime() / 1000)}|ane@harrobia.net`);
assert.throws(() => csvErrenkadak('a,b\n1,2'));

assert.equal(new Set(KOKAPENAK).size, KOKAPENAK.length);
assert.equal(solairua('4 SOLAIRUA - GELA 408 B (ekipoak)'), '4');
assert.equal(solairua('Beste toki bat'), null);
console.log('intzidentziak ok');
