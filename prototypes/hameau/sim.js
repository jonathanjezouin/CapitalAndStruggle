// Maquette « le geste » : un hameau du West Riding, minute par minute.
// Des maisons, des habitants, des lieux de travail, des marchandises qui sont des choses.
//
// Règles (chacune en une phrase) :
//  - Toute marchandise est une unité entière : une pierre de laine (14 livres) ou une pièce de drap.
//    Chaque unité est dans un bâtiment, dans les bras d'un porteur ou dans un convoi, et garde son histoire.
//  - Un poste n'avance que si son ouvrier y est, pendant les heures de travail, avec sa matière.
//  - Les ouvriers des fabriques vont à pied de leur maison à leur poste, par les chemins.
//  - La matière appartient au marchand du bout à l'autre ; ses porteurs la mènent là où un poste en manque.
//  - Le travail à la maison est payé à l'unité, le travail en fabrique à l'heure.
//
// Maquette jetable, en JavaScript seul. Marche dans le navigateur et dans Node.
'use strict';
(function (root) {

// ---------- hasard à graine ----------
function rng(seed) { let s = (seed >>> 0) || 1; return () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; }

// ---------- temps (en minutes, t = 0 : lundi minuit de la première semaine) ----------
const MJ = 1440, MS = 10080, V = 67; // vitesse de marche : 67 m par minute, 4 km/h
const JOURS = ['lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi', 'dimanche'];
const jourDe = t => Math.floor(t / MJ) % 7, hDe = t => (t % MJ) / 60, semDe = t => Math.floor(t / MS) + 1;
function hm(t) { const m = ((t % MJ) + MJ) % MJ, h = Math.floor(m / 60), mn = m % 60; return h + ' h' + (mn ? ' ' + String(mn).padStart(2, '0') : ''); }
function quand(t) { return `${JOURS[jourDe(t)]} ${hm(t)}, semaine ${semDe(t)}`; }
function argent(d) {
  d = Math.round(d); if (d <= 0) return '0';
  const l = Math.floor(d / 240), s = Math.floor(d % 240 / 12), p = d % 12, out = [];
  if (l) out.push(l + ' £'); if (s) out.push(s + ' s'); if (p && !l) out.push(p + ' d');
  return out.join(' ');
}

const H5 = [6, 20], HS = [6, 14];
const HORAIRES = {
  maison: [H5, H5, H5, H5, H5, HS, null],
  fabrique: [[6, 19], [6, 19], [6, 19], [6, 19], [6, 19], [6, 13], null],
  porteur: [[6, 18], [6, 18], [6, 18], [6, 18], [6, 18], [6, 14], null],
};
const plage = (k, t) => HORAIRES[k][jourDe(t)];
function ouvert(k, t) { const p = plage(k, t); if (!p) return false; const h = hDe(t); return h >= p[0] && h < p[1]; }

// ---------- biens ----------
const BIENS = {
  brute:  { nom: 'laine brute',  court: 'laine', unite: 'pierre', cap: 6 },
  cardee: { nom: 'laine cardée', court: 'cardée', unite: 'pierre', cap: 6 },
  fil:    { nom: 'fil',          court: 'fil', unite: 'pierre', cap: 6 },
  ecru:   { nom: 'pièce écrue',  court: 'écrue', unite: 'pièce', cap: 3 },
  foule:  { nom: 'pièce foulée', court: 'foulée', unite: 'pièce', cap: 3 },
};

// ---------- postes : une recette, une durée en minutes de travail, une paie ----------
// paie : piece = pence par unité faite ; heure = pence par semaine pleine (72 h), payés à l'heure de présence
const H = s => s === 'H', F = s => s === 'F';
const POSTES = {
  cardes:    { nom: 'cardes à main', a: 'aux cardes à main', ent: 'brute',  k: 1, sort: 'cardee', dur: 12 * 60, piece: 3,   buf: 2, maison: true,  verbe: 'cardée' },
  rouet:     { nom: 'rouet', a: 'au rouet', ent: 'cardee', k: 1, sort: 'fil',    dur: 48 * 60, piece: 12,  buf: 2, maison: true,  verbe: 'filée' },
  metier:    { nom: 'métier à bras', a: 'au métier à bras', ent: 'fil',    k: 3, sort: 'ecru',   dur: 56 * 60, piece: 144, buf: 3, maison: true,  verbe: 'tissée' },
  maillets:  { nom: 'maillets à fouler', a: 'aux maillets', ent: 'ecru',   k: 1, sort: 'foule',  dur: 3 * 60,  heure: 168, buf: 3, verbe: 'foulée',
               elig: p => H(p.sexe) && p.age >= 16 && p.age <= 60 },
  carde_m:   { nom: 'machine à carder', a: 'à la machine à carder', ent: 'brute',  k: 1, sort: 'cardee', dur: 100,     heure: 36,  buf: 6, verbe: 'cardée',
               elig: p => p.age >= 8 && p.age <= 14 },
  jenny:     { nom: 'mule-jenny', a: 'à la mule-jenny', ent: 'cardee', k: 1, sort: 'fil',    dur: 5 * 60,  heure: 72,  buf: 4, verbe: 'filée',
               elig: p => (F(p.sexe) && p.age >= 13 && p.age <= 35) || (H(p.sexe) && p.age >= 13 && p.age <= 17) },
  mecanique: { nom: 'métier mécanique', a: 'au métier mécanique', ent: 'fil',    k: 3, sort: 'ecru',   dur: 15 * 60, heure: 96,  buf: 5, verbe: 'tissée',
               elig: p => (F(p.sexe) && p.age >= 14 && p.age <= 30) || (H(p.sexe) && p.age >= 14 && p.age <= 17) },
};

// ---------- les époques (un demi-siècle resserré en quelques semaines) ----------
const EPOQUES = [
  { id: 'A', debut: 0,      annee: 'vers 1795', titre: 'Tout se fait à la maison',
    texte: "Le marchand apporte la laine. Les enfants cardent, les femmes filent, les hommes tissent, à la maison. Seul le foulage se fait au moulin, au bord du ruisseau.", laine: 54 },
  { id: 'B', debut: 2 * MS, annee: 'vers 1805', titre: 'Le moulin à carder',
    texte: "Le marchand ouvre un moulin à carder sur le ruisseau. Les cardes à main sont rangées ; quelques enfants descendent chaque matin au moulin.", laine: 54 },
  { id: 'C', debut: 4 * MS, annee: 'vers 1815', titre: 'La filature',
    texte: "Une filature de mule-jennies ouvre en aval. Les rouets se taisent. Le fil abonde : c'est l'âge d'or des tisserands à bras, et les maisons montent un second métier.", laine: 105 },
  { id: 'D', debut: 7 * MS, annee: 'vers 1830', titre: 'Le tissage mécanique',
    texte: "Le marchand bâtit un tissage mécanique. Il sert d'abord ses métiers à vapeur ; le fil qui reste ne suffit plus aux métiers à bras, et la pièce tissée à la maison est payée moitié moins.", laine: 110 },
];

// ---------- la géographie (en mètres ; le ruisseau coule d'ouest en est, Halifax est à l'est) ----------
const GEO = {
  W: 2000, H: 1200,
  ruisseau: [[0, 640], [250, 655], [500, 690], [750, 700], [950, 700], [1100, 705], [1300, 730], [1500, 760], [1700, 780], [2000, 795]],
  bief: [[960, 697], [1060, 686], [1160, 686], [1236, 694]],
  routes: [
    { type: 'route', nom: 'route de Halifax', pts: [[0, 880], [260, 872], [500, 880], [800, 890], [1100, 880], [1400, 900], [1700, 915], [2000, 925]] },
    { type: 'chemin', pts: [[1100, 880], [1100, 800], [1100, 705], [1100, 640]] },
    { type: 'chemin', pts: [[1100, 640], [1250, 660], [1400, 672]] },
    { type: 'chemin', pts: [[1400, 672], [1390, 744], [1385, 820], [1400, 900]] },
    { type: 'chemin', pts: [[1100, 640], [1050, 560], [980, 480], [900, 420]] },
    { type: 'chemin', pts: [[900, 420], [780, 440], [700, 460], [560, 420], [450, 350], [380, 260], [300, 180]] },
    { type: 'chemin', pts: [[900, 420], [1000, 400], [1150, 360], [1300, 300], [1450, 260]] },
    { type: 'chemin', pts: [[1450, 260], [1500, 420], [1470, 560], [1400, 672]] },
    { type: 'chemin', pts: [[560, 420], [420, 520], [320, 580], [280, 655], [260, 872]] },
    { type: 'sentier', pts: [[300, 180], [240, 160]] },
  ],
  ponts: [[1100, 705], [1390, 744], [280, 655]],
  lieux: [
    { nom: 'Hollin Fold', x: 898, y: 378 }, { nom: 'Hill Top', x: 288, y: 148 }, { nom: 'Height', x: 1450, y: 205 },
    { nom: 'Lower Clough', x: 345, y: 535 }, { nom: 'Hollin Beck', x: 640, y: 728, eau: true },
    { nom: 'vers Halifax →', x: 1905, y: 952 }, { nom: '← vers Sowerby', x: 90, y: 905 },
  ],
  est: [2000, 925],
};

// Bâtiments : x, y au centre, w × h en mètres.
const BATIS = [
  // Hollin Fold
  { id: 'F1', kind: 'maison', x: 878, y: 404, w: 12, h: 8, hameau: 'Hollin Fold' },
  { id: 'F2', kind: 'maison', x: 890, y: 404, w: 12, h: 8, hameau: 'Hollin Fold' },
  { id: 'F3', kind: 'maison', x: 902, y: 404, w: 12, h: 8, hameau: 'Hollin Fold' },
  { id: 'F4', kind: 'maison', x: 922, y: 397, w: 8, h: 12, hameau: 'Hollin Fold' },
  { id: 'F5', kind: 'maison', x: 937, y: 429, w: 12, h: 8, hameau: 'Hollin Fold' },
  { id: 'F6', kind: 'maison', x: 893, y: 442, w: 12, h: 8, hameau: 'Hollin Fold' },
  { id: 'F7', kind: 'maison', x: 869, y: 439, w: 12, h: 8, hameau: 'Hollin Fold' },
  { id: 'F8', kind: 'maison', x: 860, y: 405, w: 10, h: 8, hameau: 'Hollin Fold' },
  { id: 'chapelle', kind: 'chapelle', x: 700, y: 438, w: 16, h: 11, nom: 'Chapelle méthodiste', a: 'à la chapelle', le: 'la chapelle' },
  // Hill Top
  { id: 'H1', kind: 'maison', x: 276, y: 166, w: 12, h: 8, hameau: 'Hill Top' },
  { id: 'H2', kind: 'maison', x: 288, y: 166, w: 12, h: 8, hameau: 'Hill Top' },
  { id: 'H3', kind: 'maison', x: 316, y: 177, w: 12, h: 8, hameau: 'Hill Top' },
  { id: 'H4', kind: 'maison', x: 290, y: 197, w: 12, h: 8, hameau: 'Hill Top' },
  { id: 'H5', kind: 'maison', x: 263, y: 187, w: 12, h: 8, hameau: 'Hill Top' },
  // Height
  { id: 'T1', kind: 'maison', x: 1474, y: 240, w: 20, h: 8, hameau: 'Height', ferme: true },
  { id: 'T2', kind: 'maison', x: 1430, y: 244, w: 12, h: 8, hameau: 'Height' },
  { id: 'T3', kind: 'maison', x: 1418, y: 281, w: 12, h: 8, hameau: 'Height' },
  // Lower Clough
  { id: 'C1', kind: 'maison', x: 366, y: 586, w: 20, h: 8, hameau: 'Lower Clough', ferme: true },
  { id: 'C2', kind: 'maison', x: 326, y: 616, w: 12, h: 8, hameau: 'Lower Clough' },
  // Fond de vallée
  { id: 'meunier', kind: 'maison', x: 1210, y: 676, w: 12, h: 8, hameau: 'Hollin Beck' },
  { id: 'foulon', kind: 'fabrique', x: 1240, y: 695, w: 14, h: 9, nom: 'Moulin à foulon', a: 'au moulin à foulon', le: 'le moulin à foulon' },
  { id: 'carde', kind: 'fabrique', x: 1283, y: 703, w: 18, h: 10, nom: 'Moulin à carder', a: 'au moulin à carder', le: 'le moulin à carder', epoque: 'B' },
  { id: 'filature', kind: 'fabrique', x: 1340, y: 712, w: 34, h: 14, nom: 'Filature de Brook Mill', a: 'à la filature', le: 'la filature', epoque: 'C', cheminee: [1352, 721] },
  { id: 'tissage', kind: 'fabrique', x: 1352, y: 790, w: 30, h: 20, nom: 'Tissage mécanique', a: 'au tissage mécanique', le: 'le tissage mécanique', epoque: 'D', cheminee: [1338, 802], shed: true },
  { id: 'magasin', kind: 'magasin', x: 1140, y: 905, w: 16, h: 10, nom: "Magasin d'Ackroyd", a: "au magasin d'Ackroyd", le: "le magasin d'Ackroyd" },
  { id: 'marchand', kind: 'maison', x: 1066, y: 908, w: 14, h: 10, hameau: 'Hollin Beck', bourgeois: true },
];

const NOMS = ['Sutcliffe', 'Greenwood', 'Crossley', 'Holroyd', 'Wadsworth', 'Mitchell', 'Pickles', 'Horsfall', 'Riley', 'Shackleton',
  'Uttley', 'Barker', 'Firth', 'Priestley', 'Bairstow', 'Helliwell', 'Haigh', 'Stansfield', 'Gaukroger', 'Lumb', 'Midgley', 'Normanton'];
const PRENOMS_H = ['John', 'William', 'James', 'Thomas', 'Joseph', 'Samuel', 'Abraham', 'Jonas', 'Richard', 'Benjamin', 'George', 'Robert', 'Isaac', 'Jonathan', 'David', 'Edmund', 'Eli'];
const PRENOMS_F = ['Mary', 'Sarah', 'Hannah', 'Ann', 'Martha', 'Elizabeth', 'Susannah', 'Grace', 'Betty', 'Nancy', 'Alice', 'Ellen', 'Sally', 'Esther', 'Phoebe', 'Lydia'];

// ---------- le graphe des chemins ----------
function construireGraphe(routes, batis) {
  const nodes = [], adj = [], key = new Map();
  const node = (x, y) => { const k = x.toFixed(2) + ',' + y.toFixed(2); if (key.has(k)) return key.get(k); const i = nodes.length; nodes.push([x, y]); adj.push([]); key.set(k, i); return i; };
  const lien = (a, b) => { const d = Math.hypot(nodes[a][0] - nodes[b][0], nodes[a][1] - nodes[b][1]); adj[a].push({ to: b, d }); adj[b].push({ to: a, d }); };
  const delier = (a, b) => { adj[a] = adj[a].filter(e => e.to !== b); adj[b] = adj[b].filter(e => e.to !== a); };
  for (const r of routes) for (let i = 1; i < r.pts.length; i++) lien(node(...r.pts[i - 1]), node(...r.pts[i]));
  const spurs = [];
  for (const b of batis) {
    // point le plus proche sur un segment du réseau
    let best = null;
    for (let a = 0; a < nodes.length; a++) for (const e of adj[a]) {
      if (e.to < a) continue;
      const [ax, ay] = nodes[a], [bx, by] = nodes[e.to], dx = bx - ax, dy = by - ay;
      const u = Math.max(0, Math.min(1, ((b.x - ax) * dx + (b.y - ay) * dy) / (dx * dx + dy * dy)));
      const px = ax + u * dx, py = ay + u * dy, d = Math.hypot(b.x - px, b.y - py);
      if (!best || d < best.d) best = { d, a, b: e.to, u, px, py };
    }
    let n;
    if (best.u < 0.02) n = best.a; else if (best.u > 0.98) n = best.b;
    else { n = node(best.px, best.py); delier(best.a, best.b); lien(best.a, n); lien(n, best.b); }
    // porte : sur le bord du bâtiment, vers le chemin
    const [nx, ny] = nodes[n], dx = nx - b.x, dy = ny - b.y;
    const s = Math.min(Math.abs(dx) > 1e-9 ? (b.w / 2) / Math.abs(dx) : 1e9, Math.abs(dy) > 1e-9 ? (b.h / 2) / Math.abs(dy) : 1e9, 1);
    const porte = node(b.x + dx * s, b.y + dy * s);
    lien(porte, n);
    b.porte = porte; b.porteXY = nodes[porte];
    spurs.push([nodes[porte], nodes[n]]);
  }
  return { nodes, adj, spurs };
}

function dijkstra(G, src) {
  const n = G.nodes.length, dist = new Float64Array(n).fill(Infinity), prev = new Int32Array(n).fill(-1), done = new Uint8Array(n);
  dist[src] = 0;
  for (;;) {
    let u = -1, best = Infinity;
    for (let i = 0; i < n; i++) if (!done[i] && dist[i] < best) { best = dist[i]; u = i; }
    if (u < 0) break; done[u] = 1;
    for (const e of G.adj[u]) if (dist[u] + e.d < dist[e.to]) { dist[e.to] = dist[u] + e.d; prev[e.to] = u; }
  }
  return { dist, prev };
}

// ---------- le monde ----------
function creer(seed = 1800) {
  const r = rng(seed), pick = a => a[Math.floor(r() * a.length)];
  POSTES.metier.piece = 144;
  const W = {
    seed, t: 0, epoque: 0, journal: [], unites: 0, nPierre: 0, nPiece: 0,
    batis: BATIS.map(b => ({ ...b, postes: [], stock: { brute: [], cardee: [], fil: [], ecru: [], foule: [] }, reserve: {}, attendu: {}, attente: {}, prio: 0, foyers: [], ouvert: !b.epoque })),
    foyers: [], gens: [], convois: [], expediees: [], semaines: [], semaine: { pieces: 0, laine: 0 },
  };
  W.b = Object.fromEntries(W.batis.map(b => [b.id, b]));
  const G = construireGraphe(GEO.routes, W.batis);
  W.G = G;
  const estNode = G.nodes.findIndex(p => p[0] === GEO.est[0] && p[1] === GEO.est[1]);
  W.estNode = estNode;
  W.dj = {};
  for (const b of W.batis) W.dj[b.id] = dijkstra(G, b.porte);
  W.dj.est = dijkstra(G, estNode);

  // ----- les foyers -----
  const noms = NOMS.slice(); for (let i = noms.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [noms[i], noms[j]] = [noms[j], noms[i]]; }
  let pid = 0;
  const personne = (f, prenom, sexe, age, lien) => {
    const p = { id: pid++, prenom, nom: f.nom, sexe, age, foyer: f.id, home: f.bld, lien, poste: null, role: 'aucun', loc: f.bld, walk: null, carry: [], tache: null,
      gainSem: 0, gainPrec: 0, faits: 0, chapelle: f.chapelle, minutesMarche: 0 };
    W.gens.push(p); f.membres.push(p.id); return p;
  };
  const prenomsPris = new Set();
  const unPrenom = (sexe, f) => { const liste = sexe === 'H' ? PRENOMS_H : PRENOMS_F; for (let k = 0; k < 20; k++) { const n = pick(liste); if (!prenomsPris.has(f.id + n)) { prenomsPris.add(f.id + n); return n; } } return pick(liste); };
  const nouveauFoyer = (bld, nom) => { const f = { id: W.foyers.length, nom, bld, membres: [], gainSem: 0, gainPrec: 0, hist: [], chapelle: r() < 0.75 }; W.foyers.push(f); W.b[bld].foyers.push(f.id); return f; };
  const famille = (f, opts = {}) => {
    const veuve = !opts.couple && r() < 0.12;
    const ageH = opts.ageH || 24 + Math.floor(r() * 30);
    let ageF = ageH - 1 - Math.floor(r() * 5);
    if (!veuve) personne(f, unPrenom('H', f), 'H', ageH, 'chef');
    if (veuve || r() < 0.93) personne(f, unPrenom('F', f), 'F', veuve ? ageF + 6 : ageF, veuve ? 'chef' : 'épouse'); else ageF = ageH - 3;
    let a = (veuve ? ageF + 6 : ageF) - 20 - Math.floor(r() * 3), n = 0;
    while (a >= 0 && n < 7) { if (r() < 0.72) { const s = r() < 0.5 ? 'H' : 'F'; personne(f, unPrenom(s, f), s, a, s === 'H' ? 'fils' : 'fille'); n++; } a -= 2 + Math.floor(r() * 2); }
    if (r() < 0.18) { const s = r() < 0.7 ? 'F' : 'H'; personne(f, unPrenom(s, f), s, 62 + Math.floor(r() * 12), s === 'F' ? 'grand-mère' : 'grand-père'); }
  };
  let ni = 0;
  for (const b of W.batis) {
    if (b.kind !== 'maison') continue;
    if (b.id === 'marchand') { const f = nouveauFoyer(b.id, 'Ackroyd'); f.bourgeois = true; personne(f, 'Jeremiah', 'H', 48, 'chef'); personne(f, 'Rachel', 'F', 44, 'épouse'); personne(f, 'Edward', 'H', 17, 'fils'); personne(f, 'Charlotte', 'F', 12, 'fille'); f.membres.forEach(i => W.gens[i].role = 'maître'); continue; }
    if (b.id === 'meunier') { const f = nouveauFoyer(b.id, 'Hartley'); famille(f, { couple: true, ageH: 46 }); continue; }
    famille(nouveauFoyer(b.id, noms[ni++]));
  }
  for (const p of W.gens) p.chapelle = W.foyers[p.foyer].chapelle;

  // ----- les postes de départ -----
  for (const b of W.batis) if (b.kind === 'maison' && !b.bourgeois && b.id !== 'meunier') posteMaison(W, b);
  // le moulin à foulon : le meunier et l'homme le plus proche
  const foulon = W.b.foulon;
  for (let i = 0; i < 2; i++) { foulon.postes.push(nouveauPoste(W, foulon, 'maillets')); }
  const meunier = W.gens.find(p => p.foyer === W.b.meunier.foyers[0] && p.lien === 'chef');
  assigner(W, foulon.postes[0], meunier, 'fabrique');
  embaucher(W, foulon, foulon.postes.slice(1), true);
  // deux porteurs au service du marchand
  recruterPorteurs(W, 2);

  // ----- les stocks de départ -----
  const neuve = (g, ou) => unite(W, g, -1, `déjà là au début de la maquette, ${ou}`);
  for (let i = 0; i < 40; i++) W.b.magasin.stock.brute.push(neuve('brute', "au magasin d'Ackroyd"));
  for (const b of W.batis) for (const po of b.postes) {
    const P = POSTES[po.type];
    for (let i = 0; i < P.k; i++) b.stock[P.ent].push(neuve(P.ent, aBati(W, b)));
    po.prog = Math.floor(r() * P.dur * 0.8);
  }
  journal(W, `Le hameau : ${W.gens.length} habitants dans ${W.foyers.length} foyers. ${EPOQUES[0].texte}`, 'epoque');
  W.r = r;
  return W;
}

function nomBati(W, b) {
  if (b.nom) return b.nom;
  if (b.foyers.length) return `chez les ${W.foyers[b.foyers[0]].nom}`;
  return b.id;
}
function aBati(W, b) { return b.a || nomBati(W, b); }
function leBati(W, b) { return b.le || (b.foyers.length ? `la maison des ${W.foyers[b.foyers[0]].nom}` : b.id); }
function nomPers(p) { return `${p.prenom} ${p.nom}`; }

function unite(W, g, t, txt) {
  const id = ++W.unites, u = { id, g, n: BIENS[g].unite === 'pièce' ? ++W.nPiece : ++W.nPierre, hist: [], parts: null };
  u.hist.push([t, txt]); return u;
}
function nomUnite(u) { return BIENS[u.g].unite === 'pièce' ? `Pièce n° ${u.n}` : `Pierre n° ${u.n}`; }

function nouveauPoste(W, b, type) { return { id: (W.nPoste = (W.nPoste || 0) + 1), type, bld: b.id, occ: null, prog: 0, lot: null, etat: 'vide' }; }

function posteMaison(W, b) {
  const f = W.foyers[b.foyers[0]], m = f.membres.map(i => W.gens[i]);
  const libres = () => m.filter(p => !p.poste);
  // le métier : l'homme de 16 à 64 ans, sinon la femme chef de foyer
  const tisserand = libres().filter(p => H(p.sexe) && p.age >= 16 && p.age <= 64).sort((a, b) => b.age - a.age)[0] || libres().find(p => p.lien === 'chef' && p.age < 65);
  if (tisserand) { const po = nouveauPoste(W, b, 'metier'); b.postes.push(po); assigner(W, po, tisserand, 'domestique'); }
  // les rouets : les femmes et filles de 11 ans et plus
  for (const p of libres().filter(p => F(p.sexe) && p.age >= 11)) { const po = nouveauPoste(W, b, 'rouet'); b.postes.push(po); assigner(W, po, p, 'domestique'); }
  // les cardes : les enfants de 6 à 13 ans, les vieux
  for (const p of libres().filter(p => (p.age >= 7 && p.age <= 12) || (H(p.sexe) && p.age >= 62))) { const po = nouveauPoste(W, b, 'cardes'); b.postes.push(po); assigner(W, po, p, 'domestique'); }
}

function assigner(W, po, p, role) {
  if (p.poste && p.poste !== po) p.poste.occ = null;
  po.occ = p.id; p.poste = po; p.role = role;
}

function dist(W, a, b) {
  if (a === b) return 0;
  const B = W.b[b];
  return W.dj[a].dist[B.porte];
}
function minutesMarche(W, a, b) { return Math.ceil(dist(W, a, b) / V); }

// embauche : les plus proches parmi ceux qui sont libres et qui conviennent, à moins de 40 minutes de marche
function embaucher(W, b, postes, silence) {
  const embauches = [];
  for (const po of postes) {
    const P = POSTES[po.type];
    const cands = W.gens.filter(p => !p.poste && p.role !== 'porteur' && p.role !== 'maître' && P.elig(p) && minutesMarche(W, p.home, b.id) <= 40)
      .sort((x, y) => dist(W, x.home, b.id) - dist(W, y.home, b.id) || x.id - y.id);
    if (!cands.length) break;
    assigner(W, po, cands[0], 'fabrique');
    cands[0].minutesMarche = minutesMarche(W, cands[0].home, b.id);
    embauches.push(cands[0]);
  }
  if (!silence && embauches.length) {
    const desc = embauches.map(p => `${nomPers(p)} (${p.age} ans, ${p.minutesMarche} min à pied)`);
    journal(W, `${nomBati(W, b)} embauche ${embauches.length > 1 ? embauches.length + ' personnes' : 'une personne'} : ${desc.join(', ')}.`, 'embauche', b.id);
  }
  return embauches;
}

function recruterPorteurs(W, n) {
  const cands = W.gens.filter(p => p.role === 'aucun' && !p.poste && H(p.sexe) && p.age >= 15 && p.age <= 45)
    .sort((x, y) => dist(W, x.home, 'magasin') - dist(W, y.home, 'magasin'));
  const pris = [];
  for (const p of cands.slice(0, n)) { p.role = 'porteur'; pris.push(p); }
  // s'il en manque, on prend des fils tisserands ou fileurs
  if (pris.length < n) {
    const autres = W.gens.filter(p => p.role === 'domestique' && p.lien === 'fils' && p.age >= 15 && p.age <= 30)
      .sort((x, y) => dist(W, x.home, 'magasin') - dist(W, y.home, 'magasin'));
    for (const p of autres.slice(0, n - pris.length)) { retirerPoste(W, p.poste); p.role = 'porteur'; pris.push(p); }
  }
  return pris;
}

function retirerPoste(W, po) {
  const b = W.b[po.bld];
  if (po.lot) { for (const u of po.lot) b.stock[u.g].push(u); po.lot = null; }
  if (po.occ != null) { const p = W.gens[po.occ]; p.poste = null; if (p.role !== 'porteur') p.role = 'aucun'; }
  b.postes = b.postes.filter(x => x !== po);
}

function journal(W, txt, type, ref) { W.journal.push({ t: W.t, txt, type, ref }); if (W.journal.length > 300) W.journal.shift(); }

// ---------- les changements d'époque ----------
function changerEpoque(W, i) {
  W.epoque = i; const E = EPOQUES[i];
  journal(W, `${E.annee} : ${E.titre}. ${E.texte}`, 'epoque');
  const maisons = W.batis.filter(b => b.kind === 'maison');
  if (E.id === 'B') {
    let n = 0; for (const b of maisons) for (const po of b.postes.filter(p => p.type === 'cardes')) { retirerPoste(W, po); n++; }
    const c = W.b.carde; c.ouvert = true;
    for (let k = 0; k < 4; k++) c.postes.push(nouveauPoste(W, c, 'carde_m'));
    journal(W, `On range ${n} paires de cardes à main dans les maisons.`, 'perte');
    embaucher(W, c, c.postes);
  }
  if (E.id === 'C') {
    let n = 0; for (const b of maisons) for (const po of b.postes.filter(p => p.type === 'rouet')) { retirerPoste(W, po); n++; }
    const f = W.b.filature; f.ouvert = true;
    for (let k = 0; k < 9; k++) f.postes.push(nouveauPoste(W, f, 'jenny'));
    journal(W, `${n} rouets se taisent dans les maisons.`, 'perte');
    embaucher(W, f, f.postes);
    // l'âge d'or : un second métier là où quelqu'un est libre
    let m = 0;
    for (const b of maisons) {
      if (b.bourgeois || b.id === 'meunier') continue;
      const metiers = b.postes.filter(p => p.type === 'metier').length;
      if (metiers >= 2) continue;
      const f2 = W.foyers[b.foyers[0]];
      const libre = f2.membres.map(k => W.gens[k]).filter(p => !p.poste && p.role === 'aucun' && p.age >= 15 && p.age <= 55).sort((x, y) => (H(y.sexe) - H(x.sexe)) || y.age - x.age)[0];
      if (libre) { const po = nouveauPoste(W, b, 'metier'); b.postes.push(po); assigner(W, po, libre, 'domestique'); m++; }
    }
    journal(W, `${m} maisons montent un nouveau métier à bras : le fil ne manque plus.`, 'embauche');
    const fo = W.b.foulon, pf = nouveauPoste(W, fo, 'maillets'); fo.postes.push(pf); embaucher(W, fo, [pf]);
    const p = recruterPorteurs(W, 1);
    if (p.length) journal(W, `${nomPers(p[0])} devient le troisième porteur d'Ackroyd.`, 'embauche');
  }
  if (E.id === 'D') {
    const t = W.b.tissage; t.ouvert = true; t.prio = 1;
    for (let k = 0; k < 6; k++) t.postes.push(nouveauPoste(W, t, 'mecanique'));
    embaucher(W, t, t.postes);
    POSTES.metier.piece = 72;
    journal(W, 'Ackroyd ne paie plus la pièce tissée à la maison que 6 s, au lieu de 12 s.', 'perte');
  }
}

// ---------- la logistique : un poste qui manque de matière la fait venir ----------
function besoinDe(b, g) { // ce qu'un bâtiment voudrait recevoir
  if (b.id === 'magasin') return g === 'foule' ? 999 : 0;
  let buf = 0;
  for (const po of b.postes) { const P = POSTES[po.type]; if (P.ent === g && po.occ != null) buf += P.buf; }
  return buf;
}
function manque(b, g) { const buf = besoinDe(b, g); if (!buf) return 0; return buf - b.stock[g].length - (b.attendu[g] || 0); }
function disponible(b, g) { // ce qu'on peut emporter sans priver ses propres postes
  if (b.id === 'magasin' && g === 'foule') return 0;
  const garde = b.id === 'magasin' ? 0 : besoinDe(b, g);
  return b.stock[g].length - (b.reserve[g] || 0) - garde;
}

function choisirTache(W, p) {
  let best = null;
  for (const dst of W.batis) {
    if (!dst.ouvert) continue;
    for (const g of Object.keys(BIENS)) {
      const m = manque(dst, g); if (m <= 0) continue;
      const attente = W.t - (dst.attente[g] ?? W.t);
      for (const src of W.batis) {
        if (src === dst) continue;
        const d = disponible(src, g); if (d <= 0) continue;
        const q = Math.min(BIENS[g].cap, m, d);
        const score = dist(W, p.loc, src.id) + dist(W, src.id, dst.id) - attente * 3 - dst.prio * 5000 - q * 60;
        if (!best || score < best.score) best = { score, src, dst, g, q };
      }
    }
  }
  if (!best) return null;
  best.src.reserve[best.g] = (best.src.reserve[best.g] || 0) + best.q;
  best.dst.attendu[best.g] = (best.dst.attendu[best.g] || 0) + best.q;
  return { src: best.src.id, dst: best.dst.id, g: best.g, q: best.q, phase: 'aller' };
}

// ---------- les déplacements ----------
function cheminPts(W, a, b) {
  const pts = [];
  const A = a === 'est' ? null : W.b[a], B = b === 'est' ? null : W.b[b];
  const dj = W.dj[a], cible = B ? B.porte : W.estNode;
  const seq = []; for (let n = cible; n !== -1; n = dj.prev[n]) seq.push(n);
  seq.reverse();
  if (A) pts.push([A.x, A.y]);
  for (const n of seq) pts.push(W.G.nodes[n]);
  if (B) pts.push([B.x, B.y]);
  const cum = [0]; for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  return { pts, cum, L: cum[cum.length - 1] };
}
const cacheChemins = new Map();
function chemin(W, a, b) { const k = W.seed + ':' + a + '>' + b; if (!cacheChemins.has(k)) cacheChemins.set(k, cheminPts(W, a, b)); return cacheChemins.get(k); }
function posSur(c, d) {
  d = Math.max(0, Math.min(c.L, d));
  let i = 1; while (i < c.cum.length - 1 && c.cum[i] < d) i++;
  const a = c.pts[i - 1], b = c.pts[i], s = c.cum[i] - c.cum[i - 1], u = s ? (d - c.cum[i - 1]) / s : 0;
  return [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, Math.atan2(b[1] - a[1], b[0] - a[0])];
}
function partir(W, p, dest) { p.walk = { c: chemin(W, p.loc, dest), d: 0, dest, from: p.loc }; p.loc = null; }

// ---------- où chacun veut être ----------
function cible(W, p) {
  const t = W.t, j = jourDe(t), h = hDe(t);
  if (j === 6 && p.chapelle && p.age >= 5 && p.role !== 'maître') {
    const m = minutesMarche(W, p.home, 'chapelle') / 60;
    if (h >= 10.5 - m - 0.1 && h < 12) return 'chapelle';
  }
  if (p.role === 'fabrique' && p.poste) {
    const pl = plage('fabrique', t);
    if (pl) { const m = (p.minutesMarche + 4) / 60; if (h >= pl[0] - m && h < pl[1]) return p.poste.bld; }
  }
  return p.home;
}

function stepPorteur(W, p) {
  const enService = ouvert('porteur', W.t);
  if (p.walk) return;
  if (!p.tache && enService && W.t % 2 === 0) p.tache = choisirTache(W, p);
  const T = p.tache;
  if (T) {
    const lieu = T.phase === 'aller' ? T.src : T.dst;
    if (p.loc !== lieu) { partir(W, p, lieu); return; }
    const src = W.b[T.src], dst = W.b[T.dst];
    if (T.phase === 'aller') {
      const pris = src.stock[T.g].splice(0, T.q);
      src.reserve[T.g] -= T.q;
      for (const u of pris) u.hist.push([W.t, `prise ${aBati(W, src)} par ${nomPers(p)}, porteur, pour ${leBati(W, dst)}`]);
      p.carry = pris; T.phase = 'livrer';
      if (pris.length < T.q) dst.attendu[T.g] -= T.q - pris.length;
      partir(W, p, T.dst);
    } else {
      for (const u of p.carry) { dst.stock[u.g].push(u); u.hist.push([W.t, `livrée ${aBati(W, dst)}`]); }
      dst.attendu[T.g] -= p.carry.length; p.carry = []; p.tache = null;
    }
    return;
  }
  const base = enService ? 'magasin' : p.home;
  if (p.loc !== base) partir(W, p, base);
}

// ---------- une minute ----------
function pas(W) {
  const t = W.t;
  // changement d'époque
  if (W.epoque + 1 < EPOQUES.length && t === EPOQUES[W.epoque + 1].debut) changerEpoque(W, W.epoque + 1);
  const j = jourDe(t), m = t % MJ;
  // lundi, 8 h : le convoi de laine arrive de Halifax
  if (j === 0 && m === 8 * 60) {
    const n = EPOQUES[W.epoque].laine, load = [];
    for (let i = 0; i < n; i++) load.push(unite(W, 'brute', t, `achetée à Halifax, chargée sur le convoi de Joseph Firth, conducteur de chevaux de bât`));
    W.convois.push({ kind: 'convoi', c: chemin(W, 'est', 'magasin'), d: 0, sens: 1, load, v: 70 });
  }
  // samedi, 14 h : la charrette emporte les pièces foulées à la halle de Halifax
  if (j === 5 && m === 14 * 60) {
    const mag = W.b.magasin, load = mag.stock.foule.splice(0);
    if (load.length) {
      for (const u of load) u.hist.push([t, `chargée sur la charrette d'Ackroyd pour la halle de Halifax`]);
      W.convois.push({ kind: 'charrette', c: chemin(W, 'magasin', 'est'), d: 0, load, v: 60 });
      journal(W, `La charrette d'Ackroyd part pour Halifax avec ${load.length} pièces.`, 'expedition', 'magasin');
    }
  }
  // dimanche, minuit moins une : on clôt la semaine
  if (j === 6 && m === MJ - 1) {
    const s = { n: semDe(t), pieces: W.semaine.pieces, laine: W.semaine.laine, foyers: {}, epoque: W.epoque };
    for (const f of W.foyers) { f.gainPrec = f.gainSem; f.hist.push(f.gainSem); s.foyers[f.id] = f.gainSem; f.gainSem = 0; }
    for (const p of W.gens) { p.gainPrec = p.gainSem; p.gainSem = 0; }
    W.semaines.push(s); W.semaine = { pieces: 0, laine: 0 };
  }

  // convois
  for (const c of W.convois) {
    c.d += c.v;
    if (c.d >= c.c.L && !c.fini) {
      c.fini = true;
      if (c.kind === 'convoi') {
        for (const u of c.load) { u.hist.push([t, "déchargée au magasin d'Ackroyd"]); W.b.magasin.stock.brute.push(u); }
        W.semaine.laine += c.load.length;
        journal(W, `Le convoi de laine arrive au magasin : ${c.load.length} pierres.`, 'arrivee', 'magasin');
      } else {
        for (const u of c.load) { u.hist.push([t, 'vendue à la halle de Halifax']); W.expediees.push(u); }
        W.semaine.pieces += c.load.length;
        if (W.expediees.length > 200) W.expediees.splice(0, W.expediees.length - 200);
      }
    }
  }
  W.convois = W.convois.filter(c => !c.fini);

  // les gens
  for (const p of W.gens) {
    if (p.walk) {
      p.walk.d += V;
      if (p.walk.d >= p.walk.c.L) { p.loc = p.walk.dest; p.walk = null; }
      continue;
    }
    if (p.role === 'porteur') { stepPorteur(W, p); continue; }
    const c = cible(W, p);
    if (c !== p.loc) partir(W, p, c);
  }

  // les postes
  for (const b of W.batis) {
    if (!b.postes.length) continue;
    const kind = b.kind === 'fabrique' ? 'fabrique' : 'maison';
    const heures = ouvert(kind, t);
    for (const po of b.postes) {
      const P = POSTES[po.type];
      if (po.occ == null) { po.etat = 'vide'; continue; }
      const o = W.gens[po.occ];
      if (!heures) { po.etat = 'repos'; continue; }
      if (o.loc !== b.id) { po.etat = 'absent'; continue; }
      if (P.heure) { const g = P.heure / (72 * 60); o.gainSem += g; W.foyers[o.foyer].gainSem += g; }
      if (!po.lot) {
        const st = b.stock[P.ent];
        if (st.length - (b.reserve[P.ent] || 0) >= P.k) {
          po.lot = st.splice(0, P.k);
        } else { po.etat = 'attend'; continue; }
      }
      po.etat = 'travaille';
      if (++po.prog >= P.dur) {
        po.prog = 0;
        const desc = `${P.verbe} par ${nomPers(o)}, ${o.age} ans, ${P.a}, ${aBati(W, b)}`;
        let u;
        if (P.k === 1) { u = po.lot[0]; u.g = P.sort; u.hist.push([t, desc]); }
        else { u = unite(W, P.sort, t, desc); u.parts = po.lot; }
        b.stock[P.sort].push(u);
        po.lot = null; o.faits++;
        if (P.piece) { o.gainSem += P.piece; W.foyers[o.foyer].gainSem += P.piece; }
      }
    }
  }

  // l'attente de chaque manque, pour servir aussi les maisons éloignées
  if (t % 10 === 0) for (const b of W.batis) for (const g of Object.keys(BIENS)) {
    if (manque(b, g) > 0) { if (b.attente[g] == null) b.attente[g] = t; } else b.attente[g] = null;
  }
  W.t++;
}

function avancer(W, n) { for (let i = 0; i < n; i++) pas(W); }

// ---------- lecture ----------
function position(W, p) {
  if (p.walk) return posSur(p.walk.c, p.walk.d);
  const b = W.b[p.loc]; return [b.x, b.y, 0];
}
function activite(W, p) {
  if (p.walk) {
    const dest = p.walk.dest === 'est' ? 'Halifax' : nomBati(W, W.b[p.walk.dest]);
    if (p.role === 'porteur' && p.carry.length) return `porte ${p.carry.length} ${p.carry.length > 1 ? BIENS[p.carry[0].g].unite + 's' : BIENS[p.carry[0].g].unite} de ${BIENS[p.carry[0].g].nom} vers ${dest}`;
    return `marche vers ${dest}`;
  }
  const b = W.b[p.loc];
  if (p.poste && p.poste.bld === p.loc) {
    const po = p.poste, P = POSTES[po.type];
    if (po.etat === 'travaille') return `travaille ${P.a}`;
    if (po.etat === 'attend') return `attend ${{ brute: 'de la laine', cardee: 'de la laine cardée', fil: 'du fil', ecru: 'des pièces' }[P.ent]} ${P.a}`;
  }
  if (p.loc === 'chapelle') return 'à la chapelle';
  if (p.role === 'porteur' && p.loc === 'magasin') return "attend une course au magasin";
  if (p.loc === p.home) {
    if (p.age < 6) return 'à la maison (trop jeune pour travailler)';
    if (p.role === 'maître') return 'à la maison';
    if (!p.poste && p.role !== 'porteur') return 'à la maison, sans ouvrage';
    return 'à la maison';
  }
  return nomBati(W, b);
}

// L'histoire d'une unité : la sienne et celle de ses parties, dans l'ordre du temps.
function histoire(u) {
  const lignes = [];
  const visite = (x, prof) => { for (const [t, txt] of x.hist) lignes.push({ t, txt, qui: nomUnite(x), prof }); if (x.parts) x.parts.forEach(y => visite(y, prof + 1)); };
  visite(u, 0);
  lignes.sort((a, b) => a.t - b.t || b.prof - a.prof);
  return lignes;
}

function stats(W) {
  const s = { habitants: W.gens.length, maison: 0, fabrique: 0, porteurs: 0, sans: 0, enfants: 0, marcheTot: 0, marcheN: 0 };
  for (const p of W.gens) {
    if (p.role === 'domestique') s.maison++;
    else if (p.role === 'fabrique') { s.fabrique++; s.marcheTot += p.minutesMarche; s.marcheN++; }
    else if (p.role === 'porteur') s.porteurs++;
    else if (p.role === 'aucun' && p.age >= 6 && p.age < 65) s.sans++;
  }
  s.marcheMoy = s.marcheN ? s.marcheTot / s.marcheN : 0;
  s.stocks = {}; for (const g of Object.keys(BIENS)) s.stocks[g] = W.batis.reduce((a, b) => a + b.stock[g].length, 0);
  return s;
}

const API = { aBati, leBati, creer, avancer, pas, position, activite, histoire, stats, nomUnite, nomBati, nomPers, quand, hm, argent, minutesMarche, posSur,
  JOURS, BIENS, POSTES, EPOQUES, GEO, MJ, MS, jourDe, hDe, semDe, ouvert };
if (typeof module !== 'undefined' && module.exports) module.exports = API; else root.Hameau = API;
})(typeof globalThis !== 'undefined' ? globalThis : this);
