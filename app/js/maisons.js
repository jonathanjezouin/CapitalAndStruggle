/* Les bâtiments et les ponts, en voxels. Leur nombre et leur taille se déduisent du contenu de la tuile : 7 maisons par pop,
   des étages quand on s'y serre. Deux finesses : le détail de près, des volumes simples au loin. Du décor, jamais lu par la simulation. */
import * as T from '../lib/three.module.min.js';
import { hasard } from './monde.js';
import { LUMIERE } from './sol.js';

const V = .8, PRES = 380, MURS = [[222, 206, 172], [205, 182, 146], [214, 190, 150], [196, 172, 140]], TUILE = [168, 98, 72], CHAUME = [186, 154, 92], ARDOISE = [92, 102, 118], BOIS = [112, 82, 56], PIERRE = [156, 148, 134];
const gris = (c, k) => c.map(v => v * k), grain = (c, a, b, d, k = .14) => gris(c, 1 - k / 2 + k * hasard(a, b, d));

/* ---------- une boîte de voxels ---------- */
class Boite {
  constructor(x, y, z) { this.d = [x, y, z]; this.v = new Array(x * y * z); }
  met(x, y, z, c) { const d = this.d; if (x >= 0 && y >= 0 && z >= 0 && x < d[0] && y < d[1] && z < d[2]) this.v[x + d[0] * (y + d[1] * z)] = c; }
  lit(x, y, z) { const d = this.d; return x >= 0 && y >= 0 && z >= 0 && x < d[0] && y < d[1] && z < d[2] ? this.v[x + d[0] * (y + d[1] * z)] : undefined; }
  faces(F, v = V, bas = 0) { // les faces visibles, sans le dessous
    const D = this.d, p = [0, 0, 0];
    for (p[2] = 0; p[2] < D[2]; p[2]++) for (p[1] = 0; p[1] < D[1]; p[1]++) for (p[0] = 0; p[0] < D[0]; p[0]++) { const col = this.lit(...p); if (!col) continue;
      for (let d = 0; d < 3; d++) for (const g of [-1, 1]) { const e = p.slice(); e[d] += g; if (this.lit(...e) || d === 1 && g < 0) continue;
        const u = (d + 1) % 3, w = (d + 2) % 3, Q = [[0, 0], [1, 0], [1, 1], [0, 1]].map(([i, j]) => { const q = p.slice(); if (g > 0) q[d]++; q[u] += i; q[w] += j; return [(q[0] - D[0] / 2) * v, q[1] * v + bas, (q[2] - D[2] / 2) * v]; });
        if (g < 0) Q.reverse(); const n = [0, 0, 0]; n[d] = g; F.quad(Q, n, col); } }
    return F;
  }
}
class Faces {
  constructor() { this.p = []; this.n = []; this.c = []; }
  quad(Q, n, col) { for (const i of [0, 1, 2, 0, 2, 3]) { this.p.push(...Q[i]); this.n.push(...n); this.c.push(...col.map(v => v / 255)); } return this; }
  pave(x0, y0, z0, x1, y1, z1, col) { const q = (a, b, c) => [a ? x1 : x0, b ? y1 : y0, c ? z1 : z0];
    this.quad([q(0, 1, 0), q(0, 1, 1), q(1, 1, 1), q(1, 1, 0)], [0, 1, 0], col); this.quad([q(0, 0, 1), q(1, 0, 1), q(1, 1, 1), q(0, 1, 1)], [0, 0, 1], col); this.quad([q(1, 0, 0), q(0, 0, 0), q(0, 1, 0), q(1, 1, 0)], [0, 0, -1], col);
    this.quad([q(1, 0, 1), q(1, 0, 0), q(1, 1, 0), q(1, 1, 1)], [1, 0, 0], col); return this.quad([q(0, 0, 0), q(0, 0, 1), q(0, 1, 1), q(0, 1, 0)], [-1, 0, 0], col); }
}

/* ---------- les modèles : [largeur, profondeur, étages, mur, toit, pas des fenêtres] ---------- */
const MODELES = [
  { l: 8, p: 6, e: 1, toit: CHAUME, pas: 3 }, { l: 9, p: 7, e: 1, toit: TUILE, pas: 3 }, { l: 8, p: 7, e: 2, toit: TUILE, pas: 3 }, { l: 8, p: 8, e: 3, toit: TUILE, pas: 3 }, { l: 14, p: 10, e: 3, toit: ARDOISE, pas: 3, mur: [228, 216, 190] },
  { l: 18, p: 9, e: 1, toit: CHAUME, pas: 7, mur: [150, 112, 78] }, { l: 22, p: 9, e: 2, toit: TUILE, pas: 5 }, { l: 30, p: 10, e: 2, toit: TUILE, pas: 2, mur: [206, 190, 160] }, { l: 32, p: 13, e: 2, toit: TUILE, pas: 6, mur: PIERRE },
  { l: 20, p: 12, genre: 'halle' }, { l: 16, p: 12, genre: 'puits' }, { l: 12, p: 12, genre: 'terril' }, { l: 4, p: 3, genre: 'etal' }, { l: 7, p: 5, genre: 'grue' }, { l: 1, p: 1, genre: 'pont' },
];
const M_ = { chaumiere: 0, maison: 1, etage: 2, ville: 3, maitre: 4, grange: 5, corps: 6, atelier: 7, entrepot: 8, halle: 9, puits: 10, terril: 11, etal: 12, grue: 13, pont: 14 };
const SOCLE = 2.4; // m de fondations, pour les pentes

function detail(m, k) {
  if (m.genre === 'halle') { const b = new Boite(26, 16, 16); for (let x = 0; x < 26; x++) for (let z = 0; z < 16; z++) { const q = Math.min(z, 15 - z); b.met(x, 7 + q, z, grain(TUILE, x, z, 4, .2)); if ((x === 1 || x === 24 || x % 6 === 1) && (z === 1 || z === 14)) for (let y = 0; y < 8; y++) b.met(x, y, z, BOIS); } return b.faces(new Faces()); }
  if (m.genre === 'terril') { const b = new Boite(15, 6, 15); for (let x = 0; x < 15; x++) for (let z = 0; z < 15; z++) for (let y = 0; y < 6; y++) if (Math.hypot(x - 7, z - 7) + y * 1.1 < 7 + hasard(x, z, 3)) b.met(x, y, z, grain([62, 58, 58], x, z + y * 16, 5, .3)); return b.faces(new Faces(), V, -.5); }
  if (m.genre === 'puits') { // un puits de 1800 : un chevalement de bois sous un toit, et le manège à chevaux
    const b = new Boite(20, 17, 15); for (let x = 0; x < 9; x++) for (let z = 3; z < 12; z++) { for (let y = 0; y < 5; y++) if (x === 0 || x === 8 || z === 3 || z === 11) b.met(x, y, z, x === 4 && y < 3 ? [60, 44, 34] : grain(PIERRE, x + z, y, 6)); const q = Math.min(z - 3, 11 - z); b.met(x, 5 + q, z, grain(TUILE, x, z, 7, .2)); }
    for (const [x, z] of [[11, 4], [11, 10], [17, 4], [17, 10]]) for (let y = 0; y < 14; y++) b.met(x + Math.round((14 - x) * y / 20), y, z + Math.round((7 - z) * y / 20), BOIS);
    for (let x = 12; x < 17; x++) for (let z = 5; z < 10; z++) b.met(x, 14, z, grain(BOIS, x, z, 8)); for (let z = 6; z < 9; z++) for (let y = 11; y < 14; y++) b.met(14, y, z, [70, 62, 58]); for (let x = 12; x < 17; x++) for (let z = 5; z < 10; z++) if (x % 4 === 0 || z % 4 === 1) b.met(x, 0, z, PIERRE); return b.faces(new Faces(), V, -.4); }
  if (m.genre === 'etal') return new Faces().pave(-1.5, -.3, -.9, 1.5, 1, .9, [138, 98, 56]).pave(-1.8, 2.3, -1.3, 1.8, 2.6, 1.3, [206, 120, 74]).pave(-1.5, 0, -.9, -1.3, 2.3, -.7, BOIS).pave(1.3, 0, .7, 1.5, 2.3, .9, BOIS);
  if (m.genre === 'grue') return new Faces().pave(-3.5, -1, -2.5, 3.5, .5, 2.5, PIERRE).pave(-.5, .5, -.5, .5, 7, .5, BOIS).pave(-.3, 6.4, -5, .3, 7, 1.5, BOIS).pave(-.1, 2.5, -4.9, .1, 6.4, -4.7, [60, 56, 50]).pave(-1, 1.5, -5.6, 1, 3, -4, [150, 112, 72]);
  if (m.genre === 'pont') return simple(m);
  const nx = Math.round(m.l / V), nz = Math.round(m.p / V), so = Math.round(SOCLE / V), H = so + m.e * 4, rh = Math.ceil((nz + 2) / 2), b = new Boite(nx + 2, H + rh + 4, nz + 2), mur = m.mur || MURS[k % 4], marge = Math.max(1, Math.floor((nx - 2) % m.pas / 2) + 1);
  for (let y = 0; y < H; y++) for (let x = 0; x < nx; x++) for (let z = 0; z < nz; z++) { const fx = x === 0 || x === nx - 1, fz = z === 0 || z === nz - 1; if (!fx && !fz) continue; let c;
    if (y < so) c = grain(PIERRE, x + z * 40, y, k); else { const f = (y - so) % 4, et = Math.floor((y - so) / 4), porte = !et && fz && x === nx >> 1 && f < 3, u = fz ? x : z, n = fz ? nx : nz;
      c = porte ? [88, 64, 48] : (f === 1 || f === 2) && u > 0 && u < n - 1 && (u - marge) % m.pas === 0 && !(!et && fz && Math.abs(x - (nx >> 1)) < 2) ? [66, 74, 86] : grain(mur, x + z * 40, y, k, .08); } b.met(x + 1, y, z + 1, c); }
  for (let q = 0; q < rh; q++) for (let z = q; z < nz + 2 - q; z++) for (let x = 0; x < nx + 2; x++) { if (z === q || z === nz + 1 - q || q === rh - 1) b.met(x, H + q, z, grain(gris(m.toit, q === rh - 1 ? .86 : 1), x, q * 2 + (z > nz / 2), k, .2)); else if (x === 1 || x === nx) b.met(x, H + q, z, grain(mur, z, H + q, k, .08)); }
  if (m.pas < 5) for (let y = 0; y < rh + 2; y++) b.met(2, H + y, nz >> 1, y === rh + 1 ? [88, 72, 66] : [158, 104, 82]);
  return b.faces(new Faces(), V, -SOCLE);
}
/* au loin : des murs et un toit à deux pentes */
function simple(m, k = 0) {
  const F = new Faces(), l = m.l / 2, p = m.p / 2;
  if (m.genre === 'pont') return F.pave(-.5, -1, -.5, .5, 0, .5, [176, 166, 146]).pave(-.5, 0, -.5, .5, .9, -.44, PIERRE).pave(-.5, 0, .44, .5, .9, .5, PIERRE);
  if (m.genre === 'terril') return F.pave(-5, -.5, -5, 5, 1.6, 5, [58, 54, 54]).pave(-3, 1.6, -3, 3, 3.8, 3, [66, 62, 62]);
  if (m.genre === 'puits') return F.pave(-8, -1, -3.6, -1, 5, 3.6, gris(TUILE, .95)).pave(1.5, -1, -2, 5, 11, 2, BOIS);
  if (m.genre === 'etal' || m.genre === 'grue') return detail(m, 0);
  const h = m.genre === 'halle' ? 5.6 : m.e * 4 * V, r = p * .98, mur = m.genre === 'halle' ? [120, 92, 66] : m.mur || MURS[k % 4], toit = m.toit || TUILE; F.pave(-l, -SOCLE, -p, l, h, p, mur); const a = l + .6, c = p + .6, s = Math.SQRT1_2;
  F.quad([[-a, h, c], [a, h, c], [a, h + r, 0], [-a, h + r, 0]], [0, s, s], toit); F.quad([[a, h, -c], [-a, h, -c], [-a, h + r, 0], [a, h + r, 0]], [0, s, -s], toit);
  for (const g of [-1, 1]) F.quad(g > 0 ? [[l, h, p], [l, h, -p], [l, h + r, 0], [l, h + r, 0]] : [[-l, h, -p], [-l, h, p], [-l, h + r, 0], [-l, h + r, 0]], [g, 0, 0], mur); return F;
}

/* deux rectangles tournés se touchent-ils, à un écart près ? */
function heurte(a, b, jeu) {
  const dx = b.x - a.x, dy = b.y - a.y; if (dx * dx + dy * dy > (a.r + b.r + jeu) ** 2) return false;
  for (const [p, q] of [[a, b], [b, a]]) for (const [ux, uy, d] of [[p.ca, p.sa, p.l], [-p.sa, p.ca, p.p]]) if (Math.abs(dx * ux + dy * uy) > d + jeu + q.l * Math.abs(q.ca * ux + q.sa * uy) + q.p * Math.abs(-q.sa * ux + q.ca * uy)) return false;
  return true;
}

export function Maisons(M, scene, U) {
  /* ---------- placer les maisons d'une tuile : le long des routes d'abord, puis derrière ---------- */
  const lots = [], parTuile = new Map(), voiesDe = new Map();
  function lotir(b) {
    const L = [], t = b.tuile, [cx, cy] = M.centre(t), s = (k, n) => hasard(t, k, n);
    const essai = (k, x, y, a, jeu = .8) => { const m = MODELES[k], o = { k, x, y, a, ca: Math.cos(a), sa: Math.sin(a), l: m.l / 2, p: m.p / 2 }; o.r = Math.hypot(o.l, o.p);
      for (const i of [-1, 0, 1]) for (const j of [-1, 0, 1]) { const px = x + o.ca * o.l * i - o.sa * o.p * j, py = y + o.sa * o.l * i + o.ca * o.p * j, r = M.route(px, py); if (M.tuile(px, py) !== t || M.eau(px, py) < 7 || M.roche(px, py) > .6 || r && r.d < r.l + .8) return false; }
      if (L.some(q => heurte(o, q, jeu))) return false; L.push(o); return true; };
    /* le modèle k le mieux placé : au bord de la route, façade vers elle */
    const poser = (k, n, rang = 0) => { const m = MODELES[k]; let faits = 0;
      for (const [p, q] of voiesDe.get(t) || []) { const d = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, ux = (q[0] - p[0]) / d, uy = (q[1] - p[1]) / d; for (let e = 0; e < d && faits < n; e += 2) for (const g of [1, -1]) { if (faits >= n) break; const w = p[2] + 2 + m.p / 2 + rang * (m.p + 5); if (essai(k, p[0] + ux * e - uy * g * w, p[1] + uy * e + ux * g * w, Math.atan2(uy, ux) + (g > 0 ? Math.PI : 0))) faits++; } }
      for (let i = 0; i < 260 && faits < n; i++) { const r = 46 * Math.sqrt(s(i, 31 + k)), a = s(i, 41 + k) * 2 * Math.PI, x = cx + r * Math.cos(a), y = cy + r * Math.sin(a), v = M.route(x, y), o = v ? Math.atan2(v.ey, v.ex) + Math.PI / 2 : Math.floor(s(0, 5) * 6) * Math.PI / 3 + (i & 1) * Math.PI / 2; if (essai(k, x, y, o)) faits++; } return faits; };
    const g = b.genre, n = b.habitants || 0;
    if (g === 'hameau') { poser(M_.corps, 1); poser(M_.grange, 2); poser(M_.chaumiere, 4); poser(M_.maison, 2); }
    else if (g === 'ferme') { poser(M_.corps, 2); poser(M_.grange, 4); poser(M_.etage, 1); }
    else if (g === 'logement') { const k = n >= 4 ? M_.ville : n >= 2 ? M_.etage : M_.maison; let f = poser(k, n * 4) + poser(n >= 4 ? M_.etage : M_.maison, n * 3, 1); if (f < n * 7) poser(M_.maison, n * 7 - f); }
    else if (g === 'maitre') poser(M_.maitre, 3 * n);
    else if (g === 'atelier') { poser(M_.atelier, Math.ceil(b.places / 3)); poser(M_.etage, 4); }
    else if (g === 'depot') { poser(M_.entrepot, 1); poser(M_.grange, 4); poser(M_.etage, 2); }
    else if (g === 'entrepot') { poser(M_.entrepot, b.places); poser(M_.etage, 2); }
    else if (g === 'mine') { poser(M_.puits, 2); poser(M_.terril, 5); poser(M_.etage, 2); }
    else if (g === 'marche') { poser(M_.halle, 1); poser(M_.etal, 9); poser(M_.etage, 5); }
    else if (g === 'quai') { poser(M_.entrepot, 1); poser(M_.etage, 2); }
    for (const o of L) { let z = 1e9, h = -1e9; for (const i of [-1, 1]) for (const j of [-1, 1]) { const q = M.altitude(o.x + o.ca * o.l * i - o.sa * o.p * j, o.y + o.sa * o.l * i + o.ca * o.p * j); z = Math.min(z, q); h = Math.max(h, q); } o.z = Math.min(h, z + SOCLE); o.e = [1, 1, 1]; o.c = .9 + .2 * hasard(o.x * 9, o.y * 9); }
    return L;
  }

  const mat = new T.ShaderMaterial({ glslVersion: T.GLSL3, uniforms: U,
    vertexShader: `in vec3 teinte;in vec4 lieu;in vec4 taille;out vec3 vC,vN,vW;void main(){mat2 r=mat2(cos(lieu.w),sin(lieu.w),-sin(lieu.w),cos(lieu.w));vec3 p=position*taille.xyz;p.xz=r*p.xz;vN=normal;vN.xz=r*normal.xz;vC=teinte*taille.w;vW=p+lieu.xyz;gl_Position=projectionMatrix*viewMatrix*vec4(vW,1.);}`,
    fragmentShader: `precision highp float;${LUMIERE}in vec3 vC,vN,vW;uniform vec3 uOeil;layout(location=0) out vec4 sortie;void main(){sortie=vec4(brume(eclairer(vC,normalize(vN)),distance(vW,uOeil)),1.);}` });
  const tas = []; let signe = '', total = 0;
  const preparer = () => MODELES.forEach((m, k) => [detail(m, k), simple(m, k)].forEach((F, f) => { const g = new T.InstancedBufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(F.p, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(F.n, 3)); g.setAttribute('teinte', new T.Float32BufferAttribute(F.c, 3)); g.instanceCount = 0;
    const n = Math.max(1, lots.reduce((s, l) => s + l.L.filter(o => o.k === k).length, 0)), b = new T.InstancedInterleavedBuffer(new Float32Array(n * 8), 8).setUsage(T.DynamicDrawUsage); g.setAttribute('lieu', new T.InterleavedBufferAttribute(b, 4, 0)); g.setAttribute('taille', new T.InterleavedBufferAttribute(b, 4, 4));
    const o = new T.Mesh(g, mat); o.frustumCulled = false; o.visible = false; scene.add(o); tas.push({ o, g, b, f, k, faces: F.p.length / 9 }); }));
  const frustum = new T.Frustum(), m4 = new T.Matrix4(), sph = new T.Sphere();

  return {
    compte: () => total, lots,
    /* y a-t-il une maison à moins de m mètres ? */
    occupe: (x, y, m) => (parTuile.get(M.tuile(x, y)) || []).some(o => { const dx = x - o.x, dy = y - o.y; return Math.abs(dx * o.ca + dy * o.sa) < o.l + m && Math.abs(-dx * o.sa + dy * o.ca) < o.p + m; }),
    /* à faire une fois le sol calculé */
    poser() {
      for (const v of M.voies) for (let i = 1; i < v.courbe.length; i++) { const a = v.courbe[i - 1], b = v.courbe[i], t = M.tuile((a[0] + b[0]) / 2, (a[1] + b[1]) / 2); if (M.bati[t] < 0) continue; if (!voiesDe.has(t)) voiesDe.set(t, []); const l = v.type === 'pavee' ? 4 : 2.4; voiesDe.get(t).push([[a[0], a[1], l], [b[0], b[1], l]]); }
      for (const b of M.P.batiments) { const L = lotir(b), [x, y] = M.centre(b.tuile); parTuile.set(b.tuile, L); lots.push({ L, x, y, z: M.altitude(x, y) }); }
      for (const p of M.ponts) lots.push({ x: p.x, y: p.y, z: p.z, L: [{ k: M_.pont, x: p.x, y: p.y, z: p.z, a: p.a, e: [p.l, 1, p.largeur], c: 1 }] });
      preparer();
    },
    suivre(cam, e) {
      frustum.setFromProjectionMatrix(m4.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse)); const S = []; let s = '';
      lots.forEach((l, i) => { sph.center.set(l.x, l.z, l.y); sph.radius = 75; if (!l.L.length || !frustum.intersectsSphere(sph)) return; const f = Math.max(0, cam.position.distanceTo(sph.center) - 50) / e < PRES ? 0 : 1; S.push([l, f]); s += i * 2 + f + ';'; });
      if (s === signe) return; signe = s; total = 0; for (const t of tas) t.n = 0;
      for (const [l, f] of S) for (const o of l.L) { const t = tas[2 * o.k + f]; t.b.array.set([o.x, o.z, o.y, o.a, ...o.e, o.c], 8 * t.n++); total++; }
      for (const t of tas) { t.o.visible = t.n > 0; t.g.instanceCount = t.n; if (t.n) t.b.needsUpdate = true; }
    },
  };
}
