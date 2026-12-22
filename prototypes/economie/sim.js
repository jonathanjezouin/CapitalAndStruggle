// Interface JavaScript du moteur de simulation. Le moteur lui-même est en Rust (crates/sim-core), compilé en
// WebAssembly et intégré à sim-wasm.js (scripts/build-wasm.sh). Ce fichier le charge et présente ses résultats
// sous la forme qu'attendent les pages : objets reliés entre eux, prix et emplois indexés par nom.
// Marche dans le navigateur (charger sim-wasm.js avant) et dans Node (require).
'use strict';
(function (root) {

const b64 = typeof SIM_WASM_B64 !== 'undefined' ? SIM_WASM_B64 : (typeof require !== 'undefined' ? (() => {
  const fs = require('fs'), path = require('path');
  const src = fs.readFileSync(path.join(__dirname, 'sim-wasm.js'), 'utf8');
  return src.slice(src.indexOf("'") + 1, src.lastIndexOf("'"));
})() : null);
if (!b64) throw new Error('sim-wasm.js doit être chargé avant sim.js');
const bytes = typeof atob === 'function' ? Uint8Array.from(atob(b64), c => c.charCodeAt(0)) : Buffer.from(b64, 'base64');
const inst = new WebAssembly.Instance(new WebAssembly.Module(bytes), {});
const X = inst.exports;
const dec = new TextDecoder(), enc = new TextEncoder();
const take = n => JSON.parse(dec.decode(new Uint8Array(X.memory.buffer, X.out_ptr(), n)));

// ---------- constantes ----------
const K = take(X.constants());
const GOODS = K.goods, SECTORS = K.sectors;
const GNAME = Object.fromEntries(GOODS.map((g, i) => [g, K.goodNames[i]]));
const REC = Object.fromEntries(K.rec.map(r => [r.id, r]));
const NODES = K.nodes;
const HH = 5, SPIN = 25, WEAVE = 30;
const MODES = { route: { nom: 'route à péage' }, eau: { nom: "voie d'eau" } };
const DEFAULTS = { seed: 1, years: 15, open: true, coalMult: 1, reservoir: 1, settlement: 1, rochdale: false, rochdaleYear: 1804, badHarvest: false, badHarvestYear: 1803, act: 0.4 };

const byIdx = (arr, keys) => Object.fromEntries(keys.map((k, i) => [k, arr[i]]));
const camel = s => s.replace(/_([a-z0-9])/g, (_, c) => c.toUpperCase());

function adaptHist(h) {
  const t = {}; for (const k in h.t) t[camel(k)] = h.t[k];
  const nodes = {};
  h.nodes.forEach((d, i) => {
    const o = {}; for (const k in d) o[camel(k)] = d[k];
    o.price = byIdx(d.price, GOODS); o.emp = byIdx(d.emp, SECTORS);
    nodes[NODES[i][0]] = o;
  });
  const flows = {}; GOODS.forEach((g, i) => { flows['export_' + g] = h.exports[i]; flows['import_' + g] = h.imports[i]; });
  return { m: h.m, t, nodes, rw: h.rw, flows };
}

// Une partie entière. Réglages : voir DEFAULTS.
function run(par) {
  const p = Object.assign({}, DEFAULTS, par || {});
  const s = enc.encode(JSON.stringify(p)), ptr = X.alloc(s.length);
  new Uint8Array(X.memory.buffer, ptr, s.length).set(s);
  const R = take(X.run(ptr, s.length));
  X.dealloc(ptr, s.length);
  const W = { par: R.par, nodes: R.nodes, byId: {}, rw0: R.rw0 };
  for (const n of W.nodes) W.byId[n.id] = n;
  W.edges = R.edges.map(e => Object.assign({}, e, { a: W.byId[e.a], b: W.byId[e.b] }));
  W.ests = R.ests.map(e => Object.assign({}, e, { node: W.byId[e.node], owner: { name: e.owner } }));
  W.events = R.events;
  W.hist = R.hist.map(adaptHist);
  W.years = R.years.map((flows, i) => ({ year: 1800 + i, flows }));
  return W;
}

// Le banc d'essai des critères : mesures brutes de six parties.
function criteria(seed, years) {
  const c = take(X.criteria(seed || 1, years || 15)), o = {};
  for (const k in c) o[camel(k)] = c[k];
  o.millsHHRef = o.millsHhRef; o.millsHHCanal = o.millsHhCanal;
  return o;
}

const mineQ = (n, e) => REC.mine.q / n.coal * (e ? e.prod : 1);

const API = { GOODS, GNAME, SECTORS, REC, MODES, HH, SPIN, WEAVE, DEFAULTS, NODES, run, criteria, mineQ };
if (typeof module !== 'undefined' && module.exports) module.exports = API; else root.SIM = API;
})(this);
