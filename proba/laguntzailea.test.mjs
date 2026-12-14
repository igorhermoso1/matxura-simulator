// Cube helper matching (no DOM): node laguntzailea.test.mjs
import assert from 'node:assert/strict';
import { erantzun } from '../tresnak/laguntzailea.js';
const izena = (q, r = 'taldea') => erantzun(q, r)?.izena;
assert.equal(izena('ping-ak ez dabil'), 'Ping-ak huts egiten du');
assert.equal(izena('¿Cómo subo un archivo?'), 'Fitxategiak igo');
assert.equal(izena('No sé qué es la puerta de enlace'), 'Gateway eta azpisareak');
assert.equal(izena('nola esleitu matxura bat', 'irakaslea'), 'Matxura esleitu');
assert.notEqual(izena('nola esleitu matxura bat', 'bezeroa'), 'Matxura esleitu'); // teacher-only entry hidden
assert.equal(izena('el socket de la cpu'), 'Bateragarritasuna');
assert.equal(erantzun('qwerty zzz', 'taldea'), null);
console.log('laguntzailea ok');
