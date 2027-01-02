/* L'application : elle réunit le monde, le sol, les arbres et la caméra, et tient l'écran. */
import * as T from '../lib/three.module.min.js';
import { Monde } from './monde.js';
import { Sol, SOLEIL } from './sol.js';
import { Arbres } from './arbres.js';
import { Maisons } from './maisons.js';
import { Fiches } from './fiches.js';
import { Camera } from './camera.js';

export const VERSION = '0.0.1', ETAPE = 'étape 2';
const $ = i => document.getElementById(i), cv = $('c'), doigts = matchMedia('(pointer:coarse)').matches, calme = matchMedia('(prefers-reduced-motion:reduce)').matches;
const nombre = (v, d = 0) => v.toLocaleString('fr-FR', { maximumFractionDigits: d }), dire = t => { $('p').hidden = false; $('p').textContent = t; };
$('ve').textContent = `V${VERSION} · ${ETAPE}`;

async function lancer() {
  const [C, P] = await Promise.all(['carte', 'peuplement'].map(async f => (await fetch(`donnees/${f}.json`)).json())), M = Monde(C, P), t0 = performance.now();
  const rd = new T.WebGLRenderer({ canvas: cv, antialias: true, powerPreference: 'high-performance' }), sc = new T.Scene(), cam = new T.PerspectiveCamera(24, 1, 1, 1e5), BRUME = '#dfe3dc'; sc.background = new T.Color(BRUME);
  rd.outputColorSpace = T.LinearSRGBColorSpace; // les couleurs des dessins sont déjà celles de l'écran
  const brume = new T.Color(); brume.setStyle(BRUME, T.LinearSRGBColorSpace); sc.background.copy(brume);
  const communs = { uSoleil: { value: SOLEIL }, uBrume: { value: new T.Vector3(brume.r, brume.g, brume.b) }, uLoin: { value: new T.Vector2(1, 2) } };
  const sol = Sol(M, sc, communs), maisons = Maisons(M, sc, sol.U), arbres = Arbres(M, sc, sol.U, maisons), Cam = Camera(cv, M);
  $('cr').textContent = C.sources;

  /* ---------- les vues ---------- */
  const ou = n => { const [x, y] = M.centre(C.lieux.find(l => l.nom === n).tuile); return { x, y }; }, haut = () => innerWidth < innerHeight;
  const VUES = { tout: () => Cam.tout(), rive: () => ({ ...ou('Rive-de-Gier'), D: haut() ? 2900 : 2300, yaw: -.45, pit: .6 }), givors: () => ({ x: ou('Givors').x + 300, y: ou('Givors').y - 300, D: haut() ? 4200 : 3400, yaw: -.5, pit: .5 }), hauts: () => ({ ...ou('Riverie'), D: haut() ? 5200 : 4200, yaw: .35, pit: .42 }), pres: () => { const [x, y] = M.centre(P.batiments.find(b => b.genre === 'quai').tuile); return { x, y, D: 330, yaw: 2.5, pit: .4 }; } };
  const choix = v => $('ou').querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === v)), aide = () => $('a').style.opacity = 0;
  $('ou').onclick = e => { const v = e.target.closest('[data-v]')?.dataset.v; if (v) { Cam.aller(VUES[v](), calme); choix(v); aide(); } };
  $('a').textContent = doigts ? 'Un doigt pour se déplacer, deux pour zoomer et tourner, deux de haut en bas pour incliner.' : 'Glisser pour se déplacer, clic droit pour tourner, molette pour zoomer.';
  let gestes = 0; Cam.quandGeste(() => { choix(''); if (++gestes === 60) aide(); });

  /* ---------- la tuile touchée, et le calque des exploitations ---------- */
  const F = Fiches(M); let calque = false;
  const fermer = () => { sol.U.uChoix.value.set(-9, -9); $('t').hidden = true; sol.teinter(calque ? F.exploitations() : []); };
  function montrer(i) {
    const f = F.fiche(i); aide(); sol.U.uChoix.value.set(i % M.NC, Math.floor(i / M.NC)); sol.teinter(f.teintes); $('t').hidden = false; $('t').replaceChildren(...[['b', f.titre], ['p', f.phrase], ...f.lignes.map(l => ['span', l])].filter(x => x[1]).map(([e, x]) => { const n = document.createElement(e); n.textContent = x; return n; }));
  }
  Cam.quandTape((x, y) => { $('rg').hidden = true; const p = Cam.touche(x, y); p ? montrer(M.tuile(...p)) : fermer(); });
  addEventListener('keydown', e => { if (e.key === 'Escape') fermer(); });
  $('k').onclick = () => { calque = !calque; $('k').setAttribute('aria-pressed', calque); fermer(); };

  /* ---------- les noms : bourgs, puis lieux de travail et hameaux quand on s'approche ---------- */
  const LOIN = [7500, 24000, 48000, 1e9], GENRE = { mine: 3e4, atelier: 9000, depot: 7000, entrepot: 7000, quai: 7000, ferme: 7500, hameau: 6000, maitre: 2600, marche: 2200, logement: 2200 };
  const nom = (t, texte, classe, loin, pres) => { const s = document.createElement('span'), [x, y] = M.centre(t); s.textContent = texte; s.className = classe; $('l').append(s); return { s, x, y, w: 0, loin, pres }; }, v3 = new T.Vector3();
  const noms = [...C.lieux.map(l => nom(l.tuile, l.nom, 'r' + l.rang, LOIN[l.rang], 900)), ...P.batiments.filter(b => !b.nom.startsWith('Paysans')).sort((a, b) => GENRE[b.genre] - GENRE[a.genre]).map(b => nom(b.tuile, b.nom, 'g ' + b.genre, GENRE[b.genre], 0))];
  function nommer(D) {
    const pris = [...document.querySelectorAll('#h,nav .b,#t:not([hidden])')].map(e => e.getBoundingClientRect());
    for (const n of noms) {
      if (D > n.loin || D < n.pres) { n.s.style.visibility = 'hidden'; continue; }
      n.w ||= n.s.offsetWidth; v3.set(n.x, M.altitude(n.x, n.y) + 14, n.y).project(cam); const x = (v3.x + 1) / 2 * innerWidth, y = (1 - v3.y) / 2 * innerHeight, r = { left: x - n.w / 2 - 4, right: x + n.w / 2 + 4, top: y - 38, bottom: y - 6 };
      const ok = v3.z < 1 && x > 0 && x < innerWidth && y > 30 && y < innerHeight && !pris.some(q => q.left < r.right && q.right > r.left && q.top < r.bottom && q.bottom > r.top);
      n.s.style.visibility = ok ? 'visible' : 'hidden'; if (ok) { pris.push(r); n.s.style.transform = `translate(${Math.round(x - n.w / 2)}px,${Math.round(y - 38)}px)`; }
    }
  }

  /* ---------- finesse : pleine, ou légère pour comparer ---------- */
  let leger = false, dens = 1;
  const dim = () => { dens = leger ? Math.min(1.25, devicePixelRatio || 1) : Math.min(2, devicePixelRatio || 1); rd.setPixelRatio(dens); rd.setSize(innerWidth, innerHeight, false); cam.aspect = innerWidth / innerHeight; Cam.taille(innerWidth, innerHeight); };
  const regler = l => { leger = l; sol.finesse(l ? 130 : doigts ? 194 : 258); $('q').setAttribute('aria-pressed', l); dim(); };
  addEventListener('resize', dim); $('q').onclick = () => regler(!leger); $('g').onclick = () => { const o = !sol.U.uGrille.value; sol.U.uGrille.value = o ? 1 : 0; $('g').setAttribute('aria-pressed', o); };
  $('rb').onclick = () => { $('rg').hidden = !$('rg').hidden; $('rb').setAttribute('aria-expanded', !$('rg').hidden); };

  /* ---------- une image ---------- */
  function image(dt) {
    const v = Cam.avance(dt), av = .2 * v.D * Math.cos(Cam.E.pit), x = v.cible[0] + Math.sin(Cam.E.yaw) * av, y = v.cible[2] + Math.cos(Cam.E.yaw) * av; // le plus fin, un peu en avant de ce qu'on regarde : là où le sol est le plus près de l'œil
    cam.fov = v.fov; cam.near = Math.max(.5, v.D / 60); cam.far = v.D * 4 + 9000; cam.updateProjectionMatrix(); cam.position.set(...v.pos); cam.lookAt(...v.cible); cam.updateMatrixWorld();
    const U = sol.U, e = (leger ? .5 : 1) * Math.sqrt(dens) * innerHeight / 1000 * Math.tan(Math.PI / 15) / v.tan, R = v.D < 4200 ? Math.min(1500, Math.max(450, v.D * .8)) * (leger || doigts ? .8 : 1) : 0;
    U.uOeil.value.copy(cam.position); U.uPx.value = 2 * v.tan / (innerHeight * dens); U.uF.value.set(x, Math.max(1, R), y); communs.uLoin.value.set(v.D * 1.15, v.D * 3 + 7000);
    sol.suivre(x, y, v.vue, v.D, Cam.E.yaw, cam.far); arbres.suivre(cam, x, y, R, e); maisons.suivre(cam, e); rd.render(sc, cam); nommer(v.D); return v;
  }

  /* ---------- compteur et mesure ---------- */
  let DT = [], rel = 0, mes = null, orbite = 0, pret = false, prep = 0; const moy = a => a.reduce((s, x) => s + x, 0) / a.length, ips = ms => Math.round(1000 / ms), attendre = ms => new Promise(r => setTimeout(r, ms));
  const compter = (ms, t) => { DT.push(ms); if (mes) mes.push(ms); if (t - rel < 500 || DT.length < 2) return; rel = t; $('fp').textContent = ips(moy(DT)); DT = []; };
  async function mesurer() {
    const garde = { ...Cam.V }, lg = leger, res = []; fermer(); $('m').disabled = true; aide(); let n = 0;
    for (const l of [false, true]) { regler(l); for (const v of ['pres', 'rive', 'tout']) { $('m').textContent = `Mesure ${++n} sur 6`; Cam.aller(VUES[v](), true); orbite = .25; await attendre(1200); mes = []; await attendre(2600); const m = mes.sort((a, b) => a - b); mes = null; res.push(m.length > 3 ? { v: ips(moy(m)), c: ips(moy(m.slice(-Math.ceil(m.length * .05)))) } : { v: 0, c: 0 }); } }
    orbite = 0; regler(lg); Cam.aller(garde, true); $('m').textContent = 'Mesurer la fluidité'; $('m').disabled = false; $('rg').hidden = true;
    const V = res.map(r => r.v), g = rd.getContext(), x = g.getExtension('WEBGL_debug_renderer_info'), puce = x ? g.getParameter(x.UNMASKED_RENDERER_WEBGL) : 'puce inconnue', pire = Math.min(...V.slice(0, 3));
    $('rr').innerHTML = ['Plein', 'Léger'].map((n, i) => `<tr><th>${n}</th>${V.slice(i * 3, i * 3 + 3).map(v => `<td>${v}</td>`).join('')}</tr>`).join('');
    $('rn').textContent = V.every(v => v > 27 && v < 32) ? 'Tout tombe à 30 : le mode économie d’énergie limite sans doute l’écran. Recommence sans lui.' : pire >= 50 ? 'Parfaitement fluide, même en détail plein.' : pire >= 28 ? 'Jouable en détail plein. Au-dessus de 50, on ne voit plus de différence.' : 'Trop lent en détail plein : il faudra alléger.';
    const d = (a, b) => res.slice(a, b).map(r => `${r.v} (${r.c})`).join(', '); $('c2').value = `V${VERSION} ${ETAPE}. Plein : ${d(0, 3)} ; léger : ${d(3, 6)} ; écran ${innerWidth}×${innerHeight} ×${devicePixelRatio} ; préparé en ${nombre(prep / 1000, 1)} s ; ${puce}`; $('r').hidden = false; $('cp').focus();
  }
  $('m').onclick = () => mesurer(); $('fe').onclick = () => $('r').hidden = true;
  $('cp').onclick = () => { const ok = () => { $('cp').textContent = 'Copié'; setTimeout(() => $('cp').textContent = 'Copier le résultat', 1600); }, non = () => { $('c2').focus(); $('c2').select(); }; try { navigator.clipboard.writeText($('c2').value).then(ok, non); } catch { non(); } };

  /* ---------- préparation du sol, par petits morceaux, puis la boucle ---------- */
  regler(false); let tt = performance.now();
  for (const k of M.calculer()) { $('p').lastElementChild?.style.setProperty('--k', Math.round(k * 100) + '%'); if (performance.now() - tt > 40) { await attendre(0); tt = performance.now(); } }
  sol.poser(); maisons.poser(); Cam.aller(window.claude?.hot?.data?.V || VUES.tout(), true); image(0); prep = performance.now() - t0; pret = true; $('p').hidden = true; $('m').disabled = false;
  window.claude?.hot?.snapshot?.(() => ({ V: { ...Cam.V } }));
  let avant = 0; const boucle = t => { const ms = t - avant, dt = Math.min(.05, ms / 1000); if (avant && ms < 1000) compter(ms, t); avant = t; if (orbite) Cam.V.yaw += orbite * dt; image(calme && !orbite ? 1 : dt); requestAnimationFrame(boucle); }; requestAnimationFrame(boucle);
  window.APP = { M, F, Cam, sol, arbres, maisons, montrer, fermer, rd, VUES, regler, mesurer, image, pret: () => pret }; // pour essayer depuis la console
}
lancer().catch(e => { console.error(e); dire('L’application a besoin de la 3D du navigateur (WebGL 2). Recharge la page, ou essaie un autre navigateur.'); });
