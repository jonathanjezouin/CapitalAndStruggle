// Régénère math_v8.txt : des calculs de exp, log, pow et hypot faits par V8 (lancer avec Node, depuis la racine) :
//   node crates/sim-core/tests/fixtures/generer.js
// Les nombres sont écrits par leurs bits (entiers sur 64 bits) : la comparaison est exacte.
'use strict';
const fs = require('fs');
const path = require('path');
const bits = x => { const f = new Float64Array([x]); return new BigUint64Array(f.buffer)[0].toString(); };
let s = 12345; const R = () => (s = (s * 1103515245 + 12345) % 2147483648) / 2147483648;
const L = ['# opération (exp, ln, pow, hypot), x, y, résultat de V8 : en bits'];
for (let i = 0; i < 800; i++) {
  const op = i % 4;
  const x = op === 0 ? (R() - .5) * 4 : op === 1 ? R() * 100 : op === 2 ? R() * 30 : (R() - .5) * 80;
  const y = op === 2 ? [.4, .6, .5, .8, 2, 1, R() * 3][i % 7] : (R() - .5) * 80;
  const r = op === 0 ? Math.exp(x) : op === 1 ? Math.log(x) : op === 2 ? Math.pow(x, y) : Math.hypot(x, y);
  L.push([['exp', 'ln', 'pow', 'hypot'][op], bits(x), bits(y), bits(r)].join(' '));
}
fs.writeFileSync(path.join(__dirname, 'math_v8.txt'), L.join('\n') + '\n');
