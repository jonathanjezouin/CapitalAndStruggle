// Régénère les fixtures des tests Rust à partir de la maquette JavaScript (à lancer avec Node depuis la racine) :
//   node crates/sim-core/tests/fixtures/generer.js
// Les nombres sont écrits par leurs bits (entiers sur 64 bits) : la comparaison est exacte.
'use strict';
const fs = require('fs');
const path = require('path');
const SIM = require('../../../../prototypes/economie/sim.js');
const dir = __dirname;
const bits = x => { const f = new Float64Array([x]); return new BigUint64Array(f.buffer)[0].toString(); };

// fonctions mathématiques : entrées tirées d'un générateur fixe, sorties de V8
{
  let s = 12345; const R = () => (s = (s * 1103515245 + 12345) % 2147483648) / 2147483648;
  const L = ['# opération (exp, ln, pow, hypot), x, y, résultat de V8 : en bits'];
  for (let i = 0; i < 800; i++) {
    const op = i % 4;
    const x = op === 0 ? (R() - .5) * 4 : op === 1 ? R() * 100 : op === 2 ? R() * 30 : (R() - .5) * 80;
    const y = op === 2 ? [.4, .6, .5, .8, 2, 1, R() * 3][i % 7] : (R() - .5) * 80;
    const r = op === 0 ? Math.exp(x) : op === 1 ? Math.log(x) : op === 2 ? Math.pow(x, y) : Math.hypot(x, y);
    L.push([['exp', 'ln', 'pow', 'hypot'][op], bits(x), bits(y), bits(r)].join(' '));
  }
  fs.writeFileSync(path.join(dir, 'math_v8.txt'), L.join('\n') + '\n');
}

// parties : chaque mois, quelques grandeurs qui dépendent de tout le reste
const runs = {
  'partie_ref_1.txt': { seed: 1, years: 15 },
  'partie_fermee_3.txt': { seed: 3, years: 15, open: false },
  'partie_canal_2.txt': { seed: 2, years: 15, rochdale: true },
};
for (const [f, par] of Object.entries(runs)) {
  const W = SIM.run(par);
  const L = ['# ' + JSON.stringify(par), '# mois, population, salaire réel moyen, prix du grain à Leeds, du drap à Halifax, loyer à Bradford (bits) ; modules eau, vapeur, mine'];
  for (const h of W.hist) L.push([h.m, bits(h.t.pop), bits(h.rw), bits(h.nodes.leeds.price.grain), bits(h.nodes.halifax.price.drap), bits(h.nodes.bradford.rentT), h.t.water, h.t.steam, h.t.mine].join(' '));
  for (const e of W.events) L.push('! ' + e.m + ' ' + e.t);
  fs.writeFileSync(path.join(dir, f), L.join('\n') + '\n');
}
