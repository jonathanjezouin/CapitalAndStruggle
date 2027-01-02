/* Vérifie la carte, le peuplement et le sol calculé. Usage : node app/verifier.mjs */
import fs from 'node:fs';
import { createHash } from 'node:crypto';
import { Monde } from './js/monde.js';

const C = JSON.parse(fs.readFileSync(new URL('./donnees/carte.json', import.meta.url))), P = JSON.parse(fs.readFileSync(new URL('./donnees/peuplement.json', import.meta.url))), M = Monde(C, P); let rates = 0;
const verifie = (nom, ok, detail = '') => { if (!ok) rates++; console.log(`${ok ? 'ok   ' : 'RATÉ '} ${nom}${detail ? ' : ' + detail : ''}`); };
const empreinte = m => { const h = createHash('sha256'); for (const t of [m.Z, m.N, m.V, m.B]) h.update(new Uint8Array(t.buffer, t.byteOffset, t.byteLength)); return h.digest('hex').slice(0, 12); };

verifie('taille de la carte', M.n === C.colonnes * C.rangs && M.alt.length === M.n && M.sol.length === M.n, `${M.n} tuiles`);
let faux = 0; for (let i = 0; i < M.n; i++) if (M.tuile(...M.centre(i)) !== i) faux++;
verifie('une tuile se retrouve par son centre', !faux, `${faux} erreur`);
faux = 0; for (let i = 0; i < M.n; i++) for (const j of M.voisines(i)) if (j >= 0 && !M.voisines(j).includes(i)) faux++;
verifie('le voisinage est réciproque', !faux, `${faux} erreur`);
const voisins = e => e.tuiles.every((t, i) => !i || M.voisines(e.tuiles[i - 1]).includes(t));
verifie('les cours d’eau vont de tuile voisine en tuile voisine', C.eaux.every(voisins), C.eaux.filter(e => !voisins(e)).map(e => e.nom).join(', ') || `${C.eaux.length} cours d’eau`);
const monte = M.eaux.filter(e => e.courbe.some((p, i) => i && p[2] > e.courbe[i - 1][2] + .01));
verifie('l’eau ne remonte jamais', !monte.length, monte.map(e => e.nom).join(', '));
verifie('les lieux sont sur la carte', C.lieux.every(l => l.tuile >= 0 && l.tuile < M.n), `${C.lieux.length} lieux`);

/* ---------- le peuplement ---------- */
const B = P.batiments, lien = (a, b) => Math.min(a, b) * 1e6 + Math.max(a, b), liens = L => L.flatMap(e => e.tuiles.slice(1).map((t, i) => [e.tuiles[i], t])), R1 = liens(P.voies), eau = new Set(liens(C.eaux).map(l => lien(...l)));
verifie('les routes vont de tuile voisine en tuile voisine', P.voies.every(voisins), `${R1.length / 10} km`);
verifie('une direction ne porte qu’une voie', R1.every(l => !eau.has(lien(...l))) && new Set(R1.map(l => lien(...l))).size === R1.length);
verifie('aucune route ne franchit une falaise', R1.every(([a, b]) => Math.abs(M.alt[a] - M.alt[b]) <= C.rupture));
verifie('un seul bâtiment par tuile, jamais sur le fleuve', new Set(B.map(b => b.tuile)).size === B.length && B.every(b => M.sol[b.tuile] !== 4), `${B.length} bâtiments`);
const vois = new Map(); for (const [a, b] of R1) for (const [x, y] of [[a, b], [b, a]]) vois.set(x, [...vois.get(x) || [], y]);
const depuis = a => { const D = new Map([[a, 0]]), Q = [a]; for (const t of Q) for (const u of vois.get(t) || []) if (!D.has(u)) { D.set(u, D.get(t) + 1); Q.push(u); } return D; }, memo = new Map(), dist = (a, b) => { if (!memo.has(a)) memo.set(a, depuis(a)); return memo.get(a).get(b) ?? Infinity; };
const trajets = P.pops.filter(p => p.travail !== null).map(p => dist(B[p.travail].tuile, B[p.logement].tuile)), marches = P.pops.map(p => dist(B[p.marche].tuile, B[p.logement].tuile)), max = a => a.reduce((m, v) => Math.max(m, v), 0);
verifie('chaque pop rejoint son travail en une heure au plus', max(trajets) <= 40, `${P.pops.length} pops, au plus ${max(trajets)} tuiles`);
verifie('chaque pop a un marché à 20 tuiles', max(marches) <= 20, `${B.filter(b => b.genre === 'marche').length} marchés`);
verifie('50 pops clientes au plus par marché', B.every(b => P.pops.filter(p => p.marche === b.id).length <= 50));
verifie('les places de travail sont toutes prises, sans dépasser', B.every(b => !b.places || P.pops.filter(p => p.travail === b.id).length === b.places));
const pavee = new Set(liens(P.voies.filter(v => v.type === 'pavee')).flat()), places = b => Math.min([2, 6, 10, 9, 8, 7, 6][(vois.get(b.tuile) || []).length], pavee.has(b.tuile) ? 10 : vois.has(b.tuile) ? 4 : 2), serres = B.filter(b => b.habitants > places(b));
verifie('aucun logement ne dépasse ses places', !serres.length, serres.map(b => b.nom).join(', '));
let hors = 0; for (let i = 0; i < M.n; i++) if (M.ferme[i] >= 0 && (M.sol[i] > 1 || M.bati[i] >= 0 || !['hameau', 'ferme'].includes(B[M.ferme[i]].genre))) hors++;
verifie('les champs sont sur des labours ou des prairies', !hors);

const t0 = performance.now(); for (const _ of M.calculer()); const ms = performance.now() - t0;
let nan = 0; for (const z of M.Z) if (!Number.isFinite(z)) nan++; verifie('le sol est calculé partout', !nan, `${Math.round(ms)} ms`);
const ec = []; for (let i = 0; i < M.n; i++) ec.push(Math.abs(M.altitude(...M.centre(i)) - M.alt[i])); ec.sort((a, b) => a - b);
verifie('le sol dessiné suit l’altitude des tuiles', ec[Math.floor(M.n * .99)] < 15, `écart médian ${ec[M.n >> 1].toFixed(1)} m, 99 % sous ${ec[Math.floor(M.n * .99)].toFixed(1)} m`);
/* ce que voit le joueur doit dire la règle : une falaise là où ça ne passe pas */
const N = [0, 0], V = [0, 0]; for (let i = 0; i < M.n; i++) for (const j of M.voisines(i)) if (j > i) { const r = Math.abs(M.alt[i] - M.alt[j]) >= C.rupture ? 1 : 0, [a, b] = M.centre(i), [c, d] = M.centre(j); let m = 0; for (let k = 0; k <= 20; k++) m = Math.max(m, M.roche(a + (c - a) * k / 20, b + (d - b) * k / 20)); N[r]++; if (m > .5) V[r]++; }
const part = r => `${V[r]} sur ${N[r]}, ${(100 * V[r] / N[r]).toFixed(1)} %`;
verifie('un passage en rupture montre de la roche', V[1] / N[1] > .9, part(1)); verifie('un passage libre n’en montre presque jamais', V[0] / N[0] < .1, part(0));
const M2 = Monde(C, P); for (const _ of M2.calculer()); verifie('deux calculs donnent le même sol', empreinte(M) === empreinte(M2), empreinte(M));
console.log(rates ? `\n${rates} vérification(s) ratée(s)` : '\nTout est bon.'); process.exit(rates ? 1 : 0);
