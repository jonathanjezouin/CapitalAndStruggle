// Maquette économique, West Riding vers 1800. Moteur de simulation, sans affichage.
// Jetable : valeurs de départ à régler. Voir docs/economie-minimale.md.
'use strict';
(function (root) {

// ---------- outils ----------
function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const clamp = (x, a, b) => x < a ? a : x > b ? b : x;
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

// ---------- biens et unités (unités humaines, voir § 5) ----------
// grain : nourrit une personne un an ; laine, filé : de quoi vêtir une personne un an ;
// drap : les vêtements d'une personne un an ; charbon : chauffe un foyer un an.
const GOODS = ['grain', 'laine', 'file', 'drap', 'charbon'];
const GNAME = { grain: 'grain', laine: 'laine', file: 'filé', drap: 'drap', charbon: 'charbon' };
const WEIGHT = { grain: .6, laine: .35, file: .15, drap: .1, charbon: 1 };   // poids relatif au transport
const TSTOCK = { grain: 3, laine: 2, file: 2, drap: 2, charbon: 2 };        // stock visé, en mois de demande
const LOSS = { grain: .02, laine: .005, file: .005, drap: .005, charbon: .005 }; // pertes et frais de garde, par mois
const MODES = { route: { c: .025, toll: .002, nom: 'route à péage' }, eau: { c: .005, toll: .003, nom: "voie d'eau" } };
const HH = 5;          // personnes par foyer
const AG = 5, AL = 8;  // productivité agricole : grain = AG·L^0,4·N^0,6 ; laine = AL·P^0,5·N^0,5 (L, P en hectares)
const SPIN = 25, WEAVE = 30; // filé et drap par travailleur à domicile et par an (jenny, métier à bras)
// Le travail à domicile a des rendements décroissants : plus on étend le réseau de fileuses et de tisserands
// d'un marchand, plus il coûte (distance, main-d'œuvre moins habile). Production = TAUX · Nref^0,3 · N^0,7.
const DOMREF = { spin: [.2, .25], weave: [.3, .3] };   // [bourg, campagne] : part de la main-d'œuvre de référence
const nref = (z, k, act) => DOMREF[k][z.kind] * act * z.pop;
const FLEX = ['grain', 'laine', 'spin', 'weave', 'serv'];
const DE = .5;     // élasticité de la production à domicile au nombre de travailleurs
const SERV = .6;   // part du reste du budget des ménages dépensée en services locaux

const REC = {
  water: { nom: 'Filature hydraulique', court: 'eau', postes: 40, out: 'file', q: 1500, inp: 'laine', coal: 0, cap: 2000, build: 9, zone: 1, rent: 40 },
  steam: { nom: 'Filature à vapeur', court: 'vapeur', postes: 40, out: 'file', q: 1700, inp: 'laine', coal: 140, cap: 3500, build: 12, zone: 0, rent: 30 },
  mine: { nom: 'Houillère', court: 'mine', postes: 40, out: 'charbon', q: 4000, inp: null, coal: 0, cap: 1200, build: 12, zone: 1, rent: 0 },
};

// ---------- le scénario ----------
// Positions approximatives en km (x vers l'est, y vers le nord). Populations : ordres de grandeur
// inspirés du recensement de 1801, à ne pas lire comme des données.
// [id, nom, x, y, pop. du bourg, pop. de la campagne, ha de grain, ha de pâture, sites de moulin (modules), difficulté du charbon (0 : pas de charbon)]
const NODES = [
  ['leeds', 'Leeds', 33, 33, 30000, 20000, 9000, 4000, 2, 1.0],
  ['bradford', 'Bradford', 20, 33, 8000, 20000, 5000, 8000, 2, 1.1],
  ['halifax', 'Halifax', 12.5, 25, 9000, 30000, 4000, 18000, 6, 1.5],
  ['hebden', 'Hebden Bridge', 2.6, 26.6, 2000, 12000, 1000, 15000, 6, 0],
  ['huddersfield', 'Huddersfield', 17.8, 16.1, 7000, 20000, 4000, 12000, 6, 1.4],
  ['holmfirth', 'Holmfirth', 17.2, 7.8, 2000, 11000, 1500, 12000, 5, 0],
  ['dewsbury', 'Dewsbury', 27.7, 21.1, 5000, 15000, 6000, 3000, 2, 1.1],
  ['wakefield', 'Wakefield', 36.3, 20.3, 9000, 12000, 12000, 3000, 1, 1.0],
  ['barnsley', 'Barnsley', 37.6, 5.6, 4000, 8000, 8000, 3000, 1, 0.9],
  ['pontefract', 'Pontefract', 48.8, 21.1, 4000, 7000, 12000, 2000, 0, 0],
  ['keighley', 'Keighley', 9.2, 40.7, 5000, 8000, 2000, 12000, 5, 0],
  ['otley', 'Otley', 23.8, 45, 3000, 6000, 5000, 6000, 2, 0],
];
// Marchés aux limites : prix fixés par le scénario.
const BOUNDARY = [
  ['hull', 'Hull et East Riding', 72, 24, { grain: 3.9, laine: 1.0, file: 2.6, drap: 3.2, charbon: 1.0 }],
  ['lancs', 'Lancashire', -22, 22, { grain: 4.3, laine: 1.1, file: 2.5, drap: 3.3, charbon: 0.9 }],
];
// Un marché aux limites est grand mais pas infini : son prix baisse quand on lui vend beaucoup,
// et monte quand on lui achète beaucoup. Échelle : quantité mensuelle qui déplace le prix d'un facteur e.
const BQ = { grain: 60000, laine: 50000, file: 20000, drap: 60000, charbon: 15000 };
// [a, b, mode, longueur forcée en km (sinon distance × sinuosité)]
const EDGES = [
  ['leeds', 'wakefield', 'eau'], ['wakefield', 'dewsbury', 'eau'], ['dewsbury', 'halifax', 'eau'], ['dewsbury', 'huddersfield', 'eau'],
  ['leeds', 'bradford', 'eau'], ['leeds', 'keighley', 'eau'], ['wakefield', 'barnsley', 'eau'],
  ['leeds', 'hull', 'eau', 80], ['wakefield', 'hull', 'eau', 75], ['pontefract', 'hull', 'eau', 60],
  ['leeds', 'bradford', 'route'], ['bradford', 'halifax', 'route'], ['halifax', 'huddersfield', 'route'], ['huddersfield', 'wakefield', 'route'],
  ['huddersfield', 'dewsbury', 'route'], ['leeds', 'dewsbury', 'route'], ['dewsbury', 'bradford', 'route'], ['bradford', 'keighley', 'route'],
  ['keighley', 'otley', 'route'], ['otley', 'leeds', 'route'], ['otley', 'bradford', 'route'], ['halifax', 'hebden', 'route'],
  ['huddersfield', 'holmfirth', 'route'], ['holmfirth', 'barnsley', 'route'], ['barnsley', 'wakefield', 'route'], ['wakefield', 'pontefract', 'route'],
  ['leeds', 'pontefract', 'route'], ['leeds', 'wakefield', 'route'], ['halifax', 'keighley', 'route'], ['wakefield', 'dewsbury', 'route'],
  ['hebden', 'lancs', 'route', 35], ['huddersfield', 'lancs', 'route', 40], ['keighley', 'lancs', 'route', 35],
];
// Le canal de Rochdale (ouvert en 1804) : interrupteur pour le critère C8.
const ROCHDALE = [['halifax', 'hebden', 'eau'], ['hebden', 'lancs', 'eau', 38]];

// Établissements de départ [nœud, recette, modules]
const START_ESTS = [
  ['halifax', 'water', 2], ['halifax', 'water', 2], ['hebden', 'water', 2], ['hebden', 'water', 1], ['huddersfield', 'water', 2], ['huddersfield', 'water', 1],
  ['holmfirth', 'water', 2], ['keighley', 'water', 2], ['keighley', 'water', 1], ['bradford', 'water', 1], ['dewsbury', 'water', 1], ['leeds', 'water', 1], ['otley', 'water', 1],
  ['leeds', 'steam', 2],
  ['leeds', 'mine', 2], ['leeds', 'mine', 2], ['bradford', 'mine', 3], ['wakefield', 'mine', 2], ['wakefield', 'mine', 2], ['barnsley', 'mine', 3],
  ['dewsbury', 'mine', 2], ['huddersfield', 'mine', 2], ['halifax', 'mine', 2],
];
const SURN = ['Hirst', 'Sykes', 'Crowther', 'Haigh', 'Brook', 'Lockwood', 'Ackroyd', 'Firth', 'Holroyd', 'Wormald', 'Pollard', 'Sugden', 'Rhodes', 'Gaunt', 'Marsden',
  'Armitage', 'Beaumont', 'Dyson', 'Shaw', 'Walker', 'Kitson', 'Hey', 'Midgley', 'Greenwood', 'Sutcliffe', 'Uttley', 'Brear', 'Priestley', 'Booth', 'Taylor',
  'Hinchliffe', 'Moorhouse', 'Ramsden', 'Senior', 'Wilby', 'Learoyd', 'Wade', 'Thackray', 'Exley', 'Garside'];
const FORM = ['& fils', 'frères', '& Cie', '', '& gendre', ''];

const WARM = 36;
const DEFAULTS = {
  seed: 1, years: 15, open: true,
  coalMult: 1,        // C6 : difficulté d'extraction du charbon (×)
  reservoir: 1,       // C7 : salaire réel qu'exige un migrant de l'extérieur (× ; plus bas = main-d'œuvre abondante)
  settlement: 1,      // Settlement Laws : coût de départ (×)
  rochdale: false, rochdaleYear: 1804,
  badHarvest: false, badHarvestYear: 1803,
  act: 0.4,           // taux d'activité
};

// ---------- création du monde ----------
function makeWorld(par0) {
  const par = Object.assign({}, DEFAULTS, par0 || {});
  const R = rng(par.seed * 7919 + 17);
  const W = { par, tq: {}, flowY: {}, m: 0, nodes: [], byId: {}, zones: [], ests: [], actors: [], edges: [], hist: [], years: [], events: [], adj: null, flows: {} };
  for (const d of NODES) {
    const hinter = par.open ? 1 : 2.2;   // fermée, la région doit se nourrir : on lui rattache son arrière-pays agricole
    const n = { id: d[0], name: d[1], x: d[2], y: d[3], L: d[6] * hinter, P: d[7] * hinter, sites: d[8], coal: d[9] ? d[9] * par.coalMult : 0, boundary: false,
      price: {}, stock: {}, dm: {}, avg: {}, pool: 3000, zones: [] };
    W.nodes.push(n); W.byId[n.id] = n;
    [[d[4], 0], [d[5], 1]].forEach(([pop, k]) => {
      const z = { node: n, kind: k, name: n.name + (k ? ' (campagne)' : ''), pop, housing: Math.round(pop / HH * 1.03), rent: k ? 3 : 4, wage: 20,
        sav: pop / HH * 3, income: 0, flex: { grain: 0, laine: 0, spin: 0, weave: 0, serv: 0 }, emp: { grain: 0, laine: 0, spin: 0, weave: 0, serv: 0, mill: 0 }, servRev: 0,
        unemp: 0, va: { grain: 0, laine: 0, spin: 0, weave: 0 }, acc: { rw: 0, gf: 0, n: 0 }, rw: 1.2, gf: 1, idx: W.zones.length };
      n.zones.push(z); W.zones.push(z);
    });
  }
  for (const d of BOUNDARY) { const n = { id: d[0], name: d[1], x: d[2], y: d[3], boundary: true, p0: Object.assign({}, d[4]), price: Object.assign({}, d[4]), net: {}, stock: {}, dm: {}, avg: {}, zones: [] }; for (const g of GOODS) n.net[g] = 0; W.nodes.push(n); W.byId[n.id] = n; }
  for (const e of EDGES) addEdge(W, e, false);
  buildAdj(W);

  // prix et stocks de départ
  for (const n of W.nodes) if (!n.boundary) {
    const pop = n.zones[0].pop + n.zones[1].pop;
    const base = { grain: 4.2, laine: 1.24, file: 2.2, drap: 3.1, charbon: n.coal ? .3 * n.coal : .8 };
    for (const g of GOODS) { n.price[g] = base[g]; n.avg[g] = [base[g]]; }
  }
  // acteurs : marchands-fabricants, répartis selon la population des bourgs
  const used = new Set();
  const nameFor = () => { for (;;) { const s = SURN[Math.floor(R() * SURN.length)], f = FORM[Math.floor(R() * FORM.length)]; const nm = (s + ' ' + f).trim(); if (!used.has(nm)) { used.add(nm); return nm; } } };
  for (const n of W.nodes) if (!n.boundary) {
    const k = Math.max(1, Math.round(n.zones[0].pop / 4000));
    for (let i = 0; i < k; i++) W.actors.push({ id: W.actors.length, name: nameFor(), home: n, capital: Math.round(1500 + R() * 4500), done: -1 });
  }
  for (const [nid, r, mods] of START_ESTS) {
    const n = W.byId[nid]; let a = W.actors.find(a => a.home === n && !W.ests.some(e => e.owner === a));
    if (!a) a = W.actors.find(a => a.home === n);
    newEst(W, a, n, r, mods, -1);
  }
  // emploi de départ : agriculture et travail à domicile se partagent la main-d'œuvre libre
  for (const z of W.zones) {
    const S = par.act * z.pop - millDemand(W, z, true);
    if (z.kind === 1) { const n = z.node; z.flex.grain = Math.min(S * .5, n.L * .3); z.flex.laine = Math.min(S * .2, n.P * .06); }
    z.flex.serv = S * (z.kind ? .1 : .35); const r = Math.max(0, S - z.flex.grain - z.flex.laine - z.flex.serv); z.flex.spin = r * .4; z.flex.weave = r * .6;
    z.income = par.act * z.pop * 20 / 12;
  }
  // demande et stocks de départ cohérents avec l'emploi de départ
  for (const n of W.nodes) if (!n.boundary) {
    const pop = n.zones[0].pop + n.zones[1].pop, d = { grain: pop / 12, drap: pop / 12, charbon: pop / HH / 12, laine: 0, file: 0 };
    for (const z of n.zones) { d.laine += z.flex.spin * SPIN / 12; d.file += z.flex.weave * WEAVE / 12; }
    for (const e of W.ests) if (e.node === n && e.rec !== 'mine') { d.laine += REC[e.rec].q * e.modules / 12; d.charbon += REC[e.rec].coal * e.modules / 12; }
    for (const g of GOODS) { n.dm[g] = d[g]; n.dr = n.dr || {}; n.dr[g] = d[g]; n.stock[g] = d[g] * TSTOCK[g]; }
  }
  // rodage : trois ans où seuls les prix, les salaires et l'emploi s'ajustent (population, fabriques et
  // logements figés), pour partir d'un état cohérent plutôt que de chiffres posés à la main
  W.warm = true;
  for (let i = 0; i < WARM; i++) { step(W); W.m = 0; }
  W.warm = false; W.hist = []; W.events = []; W.flows = {}; W.flowY = {};
  for (const z of W.zones) { z.acc = { rw: 0, gf: 0, n: 0 }; z.housing = Math.max(z.housing, z.pop / HH * 1.02); }
  for (const e of W.ests) e.profit = [];
  return W;
}

function addEdge(W, e, project) {
  const a = W.byId[e[0]], b = W.byId[e[1]], mode = e[2];
  const len = e[3] || dist(a, b) * (mode === 'eau' ? 1.4 : 1.3);
  W.edges.push({ a, b, mode, len, project });
}
function buildAdj(W) {
  // pour chaque paire reliée : le coût le plus bas par bien, et le mode utilisé
  const m = new Map();
  for (const e of W.edges) {
    const key = e.a.id < e.b.id ? e.a.id + '|' + e.b.id : e.b.id + '|' + e.a.id;
    let p = m.get(key); if (!p) { p = { a: e.a.id < e.b.id ? e.a : e.b, b: e.a.id < e.b.id ? e.b : e.a, cost: {}, mode: {}, edges: [] }; m.set(key, p); }
    p.edges.push(e);
    for (const g of GOODS) { const c = e.len * (MODES[e.mode].c + MODES[e.mode].toll) * WEIGHT[g]; if (!(g in p.cost) || c < p.cost[g]) { p.cost[g] = c; p.mode[g] = e.mode; } }
  }
  W.adj = [...m.entries()].sort((x, y) => x[0] < y[0] ? -1 : 1).map(x => x[1]);
}

function newEst(W, owner, n, r, mods, startM) {
  const R = REC[r];
  const e = { id: W.ests.length, owner, node: n, zone: n.zones[R.zone], rec: r, modules: mods, ready: startM < 0 ? -1 : startM + R.build, start: startM,
    end: null, prod: 1, op: true, fill: 1, profit: [], hist: [[Math.max(startM, 0), mods]], out: 0 };
  // petit écart de rendement propre à chaque établissement
  e.prod = 0.94 + ((e.id * 2654435761) >>> 0) % 1000 / 1000 * .12;
  W.ests.push(e); return e;
}
const active = (W, e) => e.end === null && e.ready <= W.m && e.modules > 0;
function millDemand(W, z, init) { let s = 0; for (const e of W.ests) if (e.zone === z && (init ? e.end === null : active(W, e) && e.op)) s += REC[e.rec].postes * e.modules; return s; }
function sitesUsed(W, n) { let s = 0; for (const e of W.ests) if (e.node === n && e.rec === 'water' && e.end === null) s += e.modules; return s; }
const mineQ = (n, e) => REC.mine.q / n.coal * (e ? e.prod : 1);

// ---------- un mois ----------
function step(W) {
  const par = W.par, m = W.m, year = 1800 + Math.floor(m / 12), mo = m % 12;
  const internal = W.nodes.filter(n => !n.boundary);
  if (par.rochdale && year === par.rochdaleYear && mo === 0) {
    for (const e of ROCHDALE) addEdge(W, e, true); buildAdj(W);
    W.events.push({ m, t: 'Ouverture du canal de Rochdale : Halifax et Hebden Bridge reliés au Lancashire par l\'eau' });
  }
  const harvest = par.badHarvest && year === par.badHarvestYear ? 0.6 : 1;
  if (harvest < 1 && mo === 0) W.events.push({ m, t: 'Mauvaise récolte dans tout le West Riding' });

  // 1. décision de marche des fabriques et des mines (marge variable aux prix du moment)
  for (const e of W.ests) if (active(W, e)) {
    const R = REC[e.rec], n = e.node, w = e.zone.wage;
    const q = e.rec === 'mine' ? mineQ(n, e) : R.q * e.prod;
    const marg = q * n.price[R.out] - (R.inp ? q * n.price[R.inp] : 0) - R.coal * n.price.charbon - R.postes * w;
    e.op = marg > 0;
  }
  // 2. le travail
  for (const z of W.zones) {
    const S = par.act * z.pop, md = millDemand(W, z);
    const memp = Math.min(md, S * .95); z.millFill = md ? memp / md : 1;
    const rem = S - memp, fd = z.flex.grain + z.flex.laine + z.flex.spin + z.flex.weave + z.flex.serv;
    const sc = fd > rem ? rem / fd : 1;
    for (const k of FLEX) z.emp[k] = z.flex[k] * sc;
    z.emp.mill = memp; z.unemp = Math.max(0, rem - fd * sc); z.labEx = (md + fd - S) / S;
  }
  // 3. demandes (production et ménages)
  const req = {}; for (const n of internal) { req[n.id] = {}; for (const g of GOODS) req[n.id][g] = 0; }
  const plan = [];
  for (const z of W.zones) {
    const n = z.node, r = req[n.id];
    if (z.kind === 1) {
      plan.push({ z, k: 'grain', out: 'grain', q: AG * Math.pow(n.L, .4) * Math.pow(Math.max(z.emp.grain, 1), .6) / 12 * harvest, inp: null });
      plan.push({ z, k: 'laine', out: 'laine', q: AL * Math.sqrt(n.P * Math.max(z.emp.laine, 1)) / 12, inp: null });
    }
    const qs = SPIN * Math.pow(nref(z, 'spin', par.act), 1 - DE) * Math.pow(z.emp.spin, DE) / 12, qw = WEAVE * Math.pow(nref(z, 'weave', par.act), 1 - DE) * Math.pow(z.emp.weave, DE) / 12;
    plan.push({ z, k: 'spin', out: 'file', q: qs, inp: 'laine' }); r.laine += qs;
    plan.push({ z, k: 'weave', out: 'drap', q: qw, inp: 'file' }); r.file += qw;
  }
  for (const e of W.ests) {
    e.out = 0; e.mq = 0;
    if (!active(W, e) || !e.op) continue;
    const R = REC[e.rec], n = e.node, f = e.zone.millFill;
    const q = (e.rec === 'mine' ? mineQ(n, e) : R.q * e.prod) * e.modules * f / 12;
    e.mq = q; if (R.inp) req[n.id][R.inp] += q; if (R.coal) req[n.id].charbon += R.coal * e.modules * f / 12;
  }
  for (const z of W.zones) {
    const n = z.node, r = req[n.id], hh = z.pop / HH;
    let B = z.income + .1 * z.sav; const want = {};
    const buy = (g, q) => { const c = q * n.price[g]; const qq = c <= B ? q : Math.max(0, B / n.price[g]); B -= qq * n.price[g]; return qq; };
    want.grain = buy('grain', z.pop / 12);
    z.rentPaid = Math.min(Math.max(B, 0), hh * z.rent / 12); B -= z.rentPaid;
    want.charbon = buy('charbon', hh / 12);
    want.drap = buy('drap', z.pop / 12);
    z.servSpend = Math.max(0, B) * SERV;   // le reste va en partie aux services du lieu, le solde est épargné
    z.want = want; for (const g in want) r[g] += want[g];
  }
  // 4. remplissage et ventes
  const fill = {};
  for (const n of internal) {
    fill[n.id] = {};
    for (const g of GOODS) { const d = req[n.id][g]; const f = d > 0 ? Math.min(1, n.stock[g] / d) : 1; fill[n.id][g] = f; n.stock[g] -= d * f; n.dm[g] = .85 * n.dm[g] + .15 * d; n.dr[g] = .85 * n.dr[g] + .15 * d; }
  }
  // 5. production
  const inc = new Map(W.zones.map(z => [z, 0]));
  for (const p of plan) {
    const n = p.z.node, f = p.inp ? fill[n.id][p.inp] : 1, q = p.q * f;
    n.stock[p.out] += q;
    const va = q * n.price[p.out] - (p.inp ? q * n.price[p.inp] : 0);
    // tous sont payés au salaire du lieu ; le reste va au propriétaire de la terre ou au marchand-fabricant
    const wages = p.z.emp[p.k] * p.z.wage / 12; inc.set(p.z, inc.get(p.z) + wages); n.pool += va - wages;
    p.z.va[p.k] = .8 * p.z.va[p.k] + .2 * (p.z.emp[p.k] > 0 ? va * 12 / p.z.emp[p.k] : 0);
  }
  for (const e of W.ests) {
    if (!active(W, e)) { if (e.end === null) e.profit.push(0); continue; }
    const R = REC[e.rec], n = e.node, z = e.zone;
    let prof = -R.cap * e.modules * .05 / 12 - R.rent * e.modules / 12;
    n.pool += R.rent * e.modules / 12;
    if (e.op) {
      const fi = R.inp ? fill[n.id][R.inp] : 1, fc = R.coal ? fill[n.id].charbon : 1, q = e.mq * Math.min(fi, fc);
      n.stock[R.out] += q; e.out = q;
      const wages = R.postes * e.modules * z.millFill * z.wage / 12;
      prof += q * n.price[R.out] - (R.inp ? q * n.price[R.inp] : 0) - (R.coal ? R.coal * e.modules * z.millFill / 12 * fc * n.price.charbon : 0) - wages;
      inc.set(z, inc.get(z) + wages);
    }
    e.profit.push(prof); if (e.profit.length > 12) e.profit.shift();
    e.owner.capital += prof;
  }
  // 6. revenus des ménages, secours aux chômeurs (loi des pauvres), loyers
  for (const z of W.zones) {
    const n = z.node, relief = z.unemp * z.wage * .25 / 12;
    n.pool -= relief;
    const spent = (z.want.grain * fill[n.id].grain) * n.price.grain + z.rentPaid + z.want.charbon * fill[n.id].charbon * n.price.charbon + z.want.drap * fill[n.id].drap * n.price.drap + z.servSpend;
    z.sav = Math.max(0, z.sav + z.income - spent);
    n.pool += z.rentPaid;
    z.income = inc.get(z) + relief;
    z.acc.gf += z.want.grain * fill[n.id].grain / (z.pop / 12);
  }
  // les propriétaires et les marchands dépensent : services du bourg, et « autres » achetés au dehors
  for (const n of internal) {
    const s = Math.max(0, n.pool) * .04; n.pool -= s;
    n.zones[0].servRev += par.open ? s * .35 : s;   // une bonne part de la rente se dépense au dehors (Londres…)
  }
  // les services : l'emploi suit la dépense ; le reste va aux maîtres (dans le pool)
  for (const z of W.zones) {
    z.servRev += z.servSpend;
    // artisans, boutiquiers, domestiques : payés au salaire du lieu ; l'écart va aux maîtres (pool)
    const wages = z.emp.serv * z.wage / 12;
    z.income += wages; z.node.pool += z.servRev - wages;
    z.servTgt = z.servRev * 12 / z.wage; z.servRev = 0;
    // salaire réel du mois : revenu du foyer rapporté au coût de son panier de base
    const n = z.node, hh = z.pop / HH, basket = (HH * n.price.grain + HH * n.price.drap + n.price.charbon + z.rent) / 12;
    z.acc.rw += (z.income / hh) / basket; z.acc.n++;
  }
  // 7. échanges entre marchés
  const flowsM = {};
  for (const n of internal) { n.out = { grain: 0, laine: 0, file: 0, drap: 0, charbon: 0 }; n.inn = { grain: 0, laine: 0, file: 0, drap: 0, charbon: 0 }; }
  for (const n of W.nodes) if (n.boundary) n.mq = { grain: 0, laine: 0, file: 0, drap: 0, charbon: 0 };
  for (const p of W.adj) {
    const open = !p.a.boundary && !p.b.boundary || par.open;
    if (!open) continue;
    for (const g of GOODS) {
      for (const [i, j] of [[p.a, p.b], [p.b, p.a]]) {
        const c = p.cost[g], gap = j.price[g] - i.price[g] - c;
        if (gap <= 0) continue;
        let q;
        // les marchands arbitrent vite : un petit écart suffit à déplacer beaucoup de marchandise
        if (i.boundary) q = Math.min(2 * j.dm[g], Math.max(0, TSTOCK[g] * j.dm[g] - j.stock[g]) + j.dm[g]) * Math.min(1, 30 * gap / j.price[g]);
        else q = Math.max(0, i.stock[g] - i.dr[g]) * Math.min(.6, 10 * gap / i.price[g]);   // on garde un mois de consommation locale
        const tk = p.a.id + p.b.id + g + (i === p.a ? 1 : 0);
        q = .5 * (W.tq[tk] || 0) + .5 * q; if (!i.boundary) q = Math.min(q, .9 * i.stock[g]); W.tq[tk] = q;
        if (q <= 0) continue;
        if (!i.boundary) { i.stock[g] -= q; i.out[g] += q; } if (!j.boundary) { j.stock[g] += q; j.inn[g] += q; }
        // le marchand garde l'écart de prix ; le voiturier ou le batelier est payé du transport
        const home = i.boundary ? j : i;
        home.pool += q * Math.min(gap, .01 * j.price[g]); home.zones[0].servRev += q * c;
        const key = p.a.id + '|' + p.b.id; flowsM[key] = (flowsM[key] || 0) + q * WEIGHT[g];
        if (j.boundary) { W.flows['export_' + g] = (W.flows['export_' + g] || 0) + q; j.mq[g] -= q; }
        if (i.boundary) { W.flows['import_' + g] = (W.flows['import_' + g] || 0) + q; i.mq[g] += q; }
      }
    }
  }
  W.flowsM = flowsM;
  for (const n of W.nodes) if (n.boundary) for (const g of GOODS) {
    n.net[g] = .95 * n.net[g] + .05 * n.mq[g];
    n.price[g] = n.p0[g] * Math.exp(clamp(n.net[g] / BQ[g], -1.5, 1.5));
  }
  // 8. prix, salaires, loyers, emploi à domicile et agricole
  for (const n of internal) for (const g of GOODS) {
    n.stock[g] *= 1 - LOSS[g];
    // ce que les marchands emportent (en net) compte dans la demande du marché ; le transit s'annule
    n.dm[g] += .15 * n.out[g];
    n.dx = n.dx || {}; n.dx[g] = .85 * (n.dx[g] || 0) + .15 * (n.out[g] - n.inn[g]);
    const cov = n.stock[g] / (TSTOCK[g] * Math.max(n.dr[g] + Math.max(0, n.dx[g]), 1));
    n.price[g] = Math.max(.05, n.price[g] * Math.exp(clamp(.06 * (1 - cov), -.03, .03)));
    n.avg[g].push(n.price[g]); if (n.avg[g].length > 12) n.avg[g].shift();
  }
  for (const z of W.zones) {
    z.wage *= Math.exp(clamp(.05 * z.labEx, -.008, .01));
    const occ = z.pop / HH / z.housing;
    z.rent = Math.max(z.kind ? 1.2 : 1.8, z.rent * Math.exp(clamp(.04 * (occ - .97) / .05, -.01, .02)));   // plancher : l'entretien
    const n = z.node, w = z.wage;
    // emploi visé : on embauche tant que le dernier travailleur rapporte son salaire
    const S = par.act * z.pop, tgt = { grain: 0, laine: 0, spin: 0, weave: 0 };
    // les paysans raisonnent sur l'année écoulée, pas sur le prix du mois
    const pa = g => n.avg[g].reduce((a, b) => a + b, 0) / n.avg[g].length;
    // et la main-d'œuvre agricole bouge lentement : quelques pour cent par mois au plus
    if (z.kind) {
      const mg = .6 * AG * Math.pow(n.L / Math.max(z.flex.grain, 1), .4) * pa('grain'), ml = .5 * AL * Math.sqrt(n.P / Math.max(z.flex.laine, 1)) * pa('laine');
      tgt.grain = z.flex.grain * Math.exp(clamp(.4 * Math.log(mg / w), -.15, .15));
      tgt.laine = z.flex.laine * Math.exp(clamp(.4 * Math.log(ml / w), -.15, .15));
    }
    const dsp = n.price.file - n.price.laine, dwv = n.price.drap - n.price.file;
    if (dsp > 0) tgt.spin = nref(z, 'spin', par.act) * Math.pow(DE * SPIN * dsp / w, 1 / (1 - DE));
    if (dwv > 0) tgt.weave = nref(z, 'weave', par.act) * Math.pow(DE * WEAVE * dwv / w, 1 / (1 - DE));
    tgt.serv = z.servTgt || 0;
    for (const k in tgt) z.flex[k] = Math.max(1, z.flex[k] + (k === 'grain' || k === 'laine' ? .1 : .15) * (Math.min(tgt[k], S) - z.flex[k]));
  }
  if (W.warm) return;
  record(W);
  if (mo === 11) annual(W, year);
  W.m++;
}

// ---------- une fois par an ----------
function annual(W, year) {
  const par = W.par, internal = W.nodes.filter(n => !n.boundary);
  for (const z of W.zones) { z.rw = z.acc.rw / z.acc.n; z.gf = z.acc.gf / z.acc.n; z.acc = { rw: 0, gf: 0, n: 0 }; }
  // démographie
  for (const z of W.zones) {
    const occ = z.pop / HH / z.housing;
    const g = .012 + .03 * clamp(z.rw - .85, -.4, .3) - .3 * Math.max(0, 1 - z.gf) - .03 * Math.max(0, occ - 1.1);
    z.pop *= 1 + g;
  }
  // migrations : on va là où le salaire réel attendu est meilleur, moins le coût du départ
  const U = W.zones.map(z => z.rw - .3 * Math.max(0, z.pop / HH / z.housing - 1));
  const out = W.zones.map(() => 0), moves = [];
  for (const a of W.zones) for (const b of W.zones) if (a !== b) {
    const d = a.node === b.node ? 3 : dist(a.node, b.node);
    const gap = U[b.idx] - U[a.idx] - (.04 + .006 * d) * par.settlement;
    if (gap > 0) { const f = a.pop * Math.min(.25 * gap, .04); out[a.idx] += f; moves.push([a, b, f]); }
  }
  // au plus 10 % de départs par an et par zone ; ce qui part arrive
  const sc = W.zones.map((z, i) => out[i] > z.pop * .1 ? z.pop * .1 / out[i] : 1);
  for (const [a, b, f] of moves) { const k = f * sc[a.idx]; a.pop -= k; b.pop += k; W.migr = (W.migr || 0) + k; }
  if (par.open) for (const z of W.zones) {
    const gap = U[z.idx] - .95 * par.reservoir;
    if (gap > 0) z.pop += z.pop * Math.min(.03, .15 * gap);
  }
  // logement : on bâtit quand le loyer paie la construction
  for (const z of W.zones) {
    const n = z.node, cost = z.kind ? 38 : 65, hh = z.pop / HH;
    z.housing *= .995;
    if (z.rent > cost * .07 && hh / z.housing > .97 && n.pool > 0) {
      const want = hh * 1.04 - z.housing, k = Math.max(0, Math.min(want, n.pool / cost));
      z.housing += k; n.pool -= k * cost;
    }
  }
  // fermetures
  for (const e of W.ests) if (e.end === null && e.ready <= W.m) {
    const py = e.profit.reduce((s, x) => s + x, 0), R = REC[e.rec];
    if (py < 0 && (e.owner.capital < 0 || py < -.1 * R.cap * e.modules)) {
      e.modules--; e.owner.capital += .3 * R.cap; e.hist.push([W.m, e.modules]);
      if (e.modules <= 0) { e.end = W.m; W.events.push({ m: W.m, t: `${e.owner.name} ferme ${R.nom.toLowerCase()} de ${e.node.name}` }); }
      else W.events.push({ m: W.m, t: `${e.owner.name} arrête un module de ${R.nom.toLowerCase()} à ${e.node.name}` });
    }
  }
  // investissements : un projet par acteur et par an, au meilleur rendement attendu
  const announced = {};
  const avg = (n, g) => n.avg[g].reduce((s, x) => s + x, 0) / n.avg[g].length;
  for (const a of W.actors) {
    a.capital = a.capital > 0 ? a.capital * .9 : a.capital;   // l'acteur vit de son capital
    let best = null;
    for (const n of internal) for (const r of ['water', 'steam', 'mine']) {
      const R = REC[r], z = n.zones[R.zone], w = z.wage * 1.05;
      if (r === 'water' && sitesUsed(W, n) >= n.sites) continue;
      if (r === 'mine' && !n.coal) continue;
      // pas d'investissement là où une installation du même type est à l'arrêt
      if (W.ests.some(e => e.node === n && e.rec === r && e.end === null && e.ready <= W.m && !e.op)) continue;
      // l'acteur anticipe que sa production fera baisser le prix sur ce marché
      const out = R.out, q = r === 'mine' ? mineQ(n) : R.q, mk = (n.dr[out] + Math.max(0, n.dx[out] || 0)) * 12 + 1;
      const pOut = avg(n, out) * (1 - .5 * Math.min(1, (q * (1 + (announced[n.id + r] || 0))) / mk));
      let pr;
      if (r === 'mine') pr = q * pOut - R.postes * w;
      else pr = q * (pOut - avg(n, 'laine')) - R.postes * w - R.coal * avg(n, 'charbon');
      pr -= R.cap * .05 + R.rent;
      const roi = pr / R.cap, thr = .08 + .004 * dist(a.home, n) + .03 * (announced[n.id + r] || 0);
      if (roi > thr && R.cap <= a.capital && (!best || roi - thr > best.marg)) best = { n, r, roi, marg: roi - thr };
    }
    if (!best) continue;
    const R = REC[best.r];
    let k = Math.min(3, Math.floor(a.capital * .8 / R.cap)); if (k < 1) k = 1;
    if (best.r === 'water') k = Math.min(k, best.n.sites - sitesUsed(W, best.n));
    a.capital -= k * R.cap;
    announced[best.n.id + best.r] = (announced[best.n.id + best.r] || 0) + k;
    const ex = W.ests.find(e => e.owner === a && e.node === best.n && e.rec === best.r && e.end === null);
    if (ex) { ex.modules += k; ex.hist.push([W.m + R.build, ex.modules]); W.events.push({ m: W.m, t: `${a.name} agrandit ${R.nom.toLowerCase()} de ${best.n.name} (+${k} module${k > 1 ? 's' : ''})` }); }
    else { newEst(W, a, best.n, best.r, k, W.m); W.events.push({ m: W.m, t: `${a.name} lance ${R.nom === 'Houillère' ? 'une houillère' : 'une ' + R.nom.toLowerCase()} à ${best.n.name} (${k} module${k > 1 ? 's' : ''})` }); }
  }
  W.years.push(snapshot(W, year));
}

// ---------- mesures ----------
function totals(W) {
  const t = { pop: 0, town: 0, mill: 0, spin: 0, weave: 0, grain: 0, laine: 0, unemp: 0, water: 0, steam: 0, mine: 0, fileMill: 0, fileHome: 0, work: 0 };
  for (const z of W.zones) {
    t.pop += z.pop; if (!z.kind) t.town += z.pop;
    t.spin += z.emp.spin; t.weave += z.emp.weave; t.grain += z.emp.grain; t.laine += z.emp.laine; t.mill += z.emp.mill; t.unemp += z.unemp; t.work += W.par.act * z.pop;
    t.fileHome += z.emp.spin * SPIN;
  }
  for (const e of W.ests) if (active(W, e)) { t[e.rec] += e.modules; if (e.rec !== 'mine') t.fileMill += e.out * 12; }
  return t;
}
function record(W) {
  const t = totals(W), h = { m: W.m, t, nodes: {} }; let rwS = 0, popS = 0;
  for (const n of W.nodes) if (!n.boundary) {
    const [a, b] = n.zones;
    const emp = {}; for (const k of ['grain', 'laine', 'spin', 'weave', 'serv', 'mill']) emp[k] = a.emp[k] + b.emp[k];
    const rwz = z => { const hh = z.pop / HH; return (z.income / hh) / ((HH * n.price.grain + HH * n.price.drap + n.price.charbon + z.rent) / 12); };
    h.nodes[n.id] = { price: Object.assign({}, n.price), popT: a.pop, popC: b.pop, wageT: a.wage, wageC: b.wage, rentT: a.rent, rentC: b.rent,
      emp, unemp: a.unemp + b.unemp, rwT: rwz(a), rwC: rwz(b), housT: a.housing, housC: b.housing };
    rwS += (rwz(a) * a.pop + rwz(b) * b.pop); popS += a.pop + b.pop;
  }
  h.rw = rwS / popS;
  h.flows = Object.assign({}, W.flows);   // cumul des échanges avec l'extérieur
  for (const k in W.flowsM) W.flowY[k] = (W.flowY[k] || 0) + W.flowsM[k];
  W.hist.push(h);
}
function snapshot(W, year) {
  const flows = W.flowY; W.flowY = {};
  return { year, m: W.m, flows,
    ests: W.ests.filter(e => e.end === null && e.ready <= W.m).map(e => ({ id: e.id, node: e.node.id, rec: e.rec, modules: e.modules })) };
}

function run(par) {
  const W = makeWorld(par), n = W.par.years * 12;
  for (let i = 0; i < n; i++) step(W);
  return W;
}

const API = { GOODS, GNAME, REC, MODES, HH, SPIN, WEAVE, DEFAULTS, ROCHDALE, makeWorld, step, run, totals, active, mineQ };
if (typeof module !== 'undefined' && module.exports) module.exports = API; else root.SIM = API;
})(this);
