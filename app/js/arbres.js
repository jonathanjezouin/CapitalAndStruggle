/* Les arbres : posés un par un près du regard, par blocs de 128 m, en quatre finesses. Au loin, c'est le sol qui dessine la forêt.
   Leur place ne dépend que de l'endroit : en revenant, on retrouve les mêmes. */
import * as T from '../lib/three.module.min.js';
import { hasard } from './monde.js';
import { LUMIERE } from './sol.js';

const BL = 128, MAILLE = 9, FIN = [.8, 1.3, 2], PORTEE = [110, 520, 1500];
const VERT = [[92, 128, 58], [112, 140, 62], [58, 94, 62], [98, 126, 60]]; // deux feuillus, un sapin, un buisson
const BOITE = [[5.4, 6.4, 2.4], [5.4, 6.4, 2.4], [3.6, 10, 1], [3.2, 2.4, 0]];
const teinte = (c, a, b, d, k) => c.map(v => v * (1 - k / 2 + k * hasard(a * 7 + d, b * 13 + d, d)));

/* un arbre en voxels : seules les faces visibles, assombries vers le bas et dans les creux */
function modele(k, v) {
  const P = [], N = [], C = [], face = (o, d, g, t, col) => { const u = (d + 1) % 3, w = (d + 2) % 3, q = [0, 1, 2].map(() => 0), n = [0, 0, 0]; n[d] = g;
    const s = [[0, 0], [1, 0], [1, 1], [0, 0], [1, 1], [0, 1]]; for (const [a, b] of g > 0 ? s : s.slice().reverse()) { q[d] = g > 0 ? t[d] : 0; q[u] = a * t[u]; q[w] = b * t[w]; P.push(o[0] + q[0], o[1] + q[1], o[2] + q[2]); N.push(...n); C.push(...col.map(x => x / 255)); } };
  if (!v) { const [l, h, z] = BOITE[k]; for (const [d, g] of [[0, 1], [0, -1], [2, 1], [2, -1], [1, 1]]) face([-l / 2, z, -l / 2], d, g, [l, h, l], VERT[k]); }
  else {
    const R = k === 3 ? 1.9 : k === 2 ? 3.4 : 3.3, H = k === 3 ? 3 : k === 2 ? 12 : 9, n = 2 * Math.ceil(R / v - .5) + 1, h = Math.ceil(H / v), c = (n - 1) / 2, V = new Map(), cle = (x, y, z) => x + n * (y + h * z);
    for (let y = 0; y < h; y++) for (let x = 0; x < n; x++) for (let z = 0; z < n; z++) {
      const d = Math.hypot(x - c, z - c) * v, t = (y + .5) * v; let col = null;
      if (k === 2) { if (t < 2 ? d < .5 * v : d <= (H - t) * .3 + .3) col = t < 2 ? [96, 70, 50] : teinte(VERT[k], x * 9 + z, y, k, .24); }
      else if (k === 3) { if (d + Math.abs(t - 1.2) * .6 < 1.7 + hasard(x, z, y) * .5) col = teinte(VERT[k], x * 9 + z, y, k, .24); }
      else { if (t < 3 && d < .5 * v) col = [104, 76, 54]; if (Math.hypot(d, (t - 5.8) * .95) < 2.8 + hasard(x * 5 + z, y, k) * .7) col = teinte(VERT[k].map(q => q * (.9 + t * .018)), x * 9 + z, y, k, .24); }
      if (col) V.set(cle(x, y, z), [x, y, z, col]);
    }
    for (const [x, y, z, col] of V.values()) for (let d = 0; d < 3; d++) for (const g of [-1, 1]) { const e = [x, y, z]; e[d] += g; if (e[d] >= 0 && e[d] < (d === 1 ? h : n) && V.has(cle(...e))) continue; if (d === 1 && g < 0) continue;
      const a = V.has(cle(x, Math.min(h - 1, y + 1), z)) ? .84 : 1; face([(x - c - .5) * v, y * v, (z - c - .5) * v], d, g, [v, v, v], col.map(q => q * a)); }
  }
  return [P, N, C].map(a => new T.Float32BufferAttribute(a, 3));
}

export function Arbres(M, scene, U, maisons) {
  const mat = new T.ShaderMaterial({ glslVersion: T.GLSL3, uniforms: U,
    vertexShader: `in vec3 teinte;in vec4 lieu;in vec2 tour;uniform vec3 uF;out vec3 vC,vN,vW;
     void main(){float a=tour.x,k=1.-smoothstep(.86,1.,distance(lieu.xz,uF.xz)/uF.y);mat2 r=mat2(cos(a),sin(a),-sin(a),cos(a));vec3 p=position*lieu.w*k;p.xz=r*p.xz;vN=normal;vN.xz=r*normal.xz;vC=teinte*tour.y;vW=p+lieu.xyz;gl_Position=projectionMatrix*viewMatrix*vec4(vW,1.);}`,
    fragmentShader: `precision highp float;${LUMIERE}in vec3 vC,vN,vW;uniform vec3 uOeil;layout(location=0) out vec4 sortie;void main(){sortie=vec4(brume(eclairer(vC*1.02,normalize(vN)),distance(vW,uOeil)),1.);}` });
  const tas = []; // un tas par finesse et par espèce
  for (let f = 0; f < 4; f++) for (let k = 0; k < 4; k++) {
    const [p, n, c] = modele(k, FIN[f] || 0), g = new T.InstancedBufferGeometry(); g.setAttribute('position', p); g.setAttribute('normal', n); g.setAttribute('teinte', c); g.instanceCount = 0;
    const o = new T.Mesh(g, mat); o.frustumCulled = false; o.visible = false; scene.add(o); tas.push({ o, g, f, k, faces: p.count / 3, n: 0, cap: 0 });
  }
  const blocs = new Map(), frustum = new T.Frustum(), m4 = new T.Matrix4(), sph = new T.Sphere(); let signe = '', total = 0;

  function semer(i, j) {
    const E = [[], [], [], []], x0 = i * BL, y0 = j * BL, m = Math.floor(BL / MAILLE); let haut = -1e9, bas = 1e9;
    for (let b = 0; b < m; b++) for (let a = 0; a < m; a++) {
      const gi = i * m + a, gj = j * m + b, h = hasard(gi, gj, 1); if (h > .86) continue;
      const x = x0 + (a + .15 + .7 * hasard(gi, gj, 2)) * BL / m, y = y0 + (b + .15 + .7 * hasard(gi, gj, 3)) * BL / m; if (!M.dedans(x, y)) continue;
      const T = M.tuileDessinee(x, y), s = M.nature[T], e = h > .5 && s < 2 ? 99 : M.eau(x, y); // l'eau ne compte que là où un arbre a une chance
      const part = Math.max([.008, .02, .86, .07, 0, .05, .12, .01][s], e < 9 && s < 5 ? .5 : 0, h < .4 && s < 2 && (M.parcelle[T] !== M.parcelle[M.tuileDessinee(x + 7, y)] || M.parcelle[T] !== M.parcelle[M.tuileDessinee(x, y + 7)]) ? .4 : 0); if (h > part || e < 3 || M.roche(x, y) > .5) continue;
      const r0 = M.route(x, y); if (r0 && r0.d < r0.l + 3 || s > 4 && maisons.occupe(x, y, 3)) continue;
      const z = M.altitude(x, y), r = hasard(gi, gj, 4), k = s === 3 || s < 2 && e >= 9 && r < .7 ? 3 : z > 620 && r < .6 ? 2 : r < .12 ? 3 : r < .58 ? 0 : 1;
      E[k].push(x, z - .3, y, .75 + .6 * hasard(gi, gj, 5), Math.floor(hasard(gi, gj, 6) * 4) * Math.PI / 2 + .2, .86 + .28 * hasard(gi, gj, 7)); haut = Math.max(haut, z); bas = Math.min(bas, z);
    }
    const n = E.reduce((s, a) => s + a.length, 0) / 6; return { E: E.map(a => new Float32Array(a)), n, x: x0 + BL / 2, y: y0 + BL / 2, z: (haut + bas) / 2, r: n ? Math.hypot(BL * .71, (haut - bas) / 2 + 14) : 0 };
  }

  return {
    compte: () => total, tas: () => tas.filter(t => t.n).map(t => `f${t.f}k${t.k} ${t.n}×${t.faces}`).join(" "),
    /* rayon : jusqu'où on pose des arbres autour du regard ; e : finesse de l'écran */
    suivre(cam, x, y, rayon, e) {
      if (rayon <= 0) { if (total) for (const t of tas) t.o.visible = false; signe = ''; total = 0; return; }
      frustum.setFromProjectionMatrix(m4.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse)); const L = []; let s = '', neufs = 0; const t0 = performance.now();
      for (let j = Math.floor((y - rayon) / BL); j <= (y + rayon) / BL; j++) for (let i = Math.floor((x - rayon) / BL); i <= (x + rayon) / BL; i++) {
        if (Math.hypot(Math.max(0, Math.abs(i * BL + BL / 2 - x) - BL / 2), Math.max(0, Math.abs(j * BL + BL / 2 - y) - BL / 2)) > rayon) continue;
        const cle = i + ',' + j; let b = blocs.get(cle); if (!b) { if (neufs && performance.now() - t0 > 7) continue; neufs++; b = semer(i, j); blocs.set(cle, b); }
        if (!b.n) continue; sph.center.set(b.x, b.z, b.y); sph.radius = b.r; if (!frustum.intersectsSphere(sph)) continue;
        const d = Math.max(0, cam.position.distanceTo(sph.center) - b.r) / e, f = d < PORTEE[0] ? 0 : d < PORTEE[1] ? 1 : d < PORTEE[2] ? 2 : 3; L.push([b, f]); s += cle + f + ';';
      }
      if (s === signe) return; signe = s; total = 0;
      for (const t of tas) {
        let n = 0; for (const [b, f] of L) if (f === t.f) n += b.E[t.k].length / 6; t.n = n; total += n; t.o.visible = n > 0; t.g.instanceCount = n; if (!n) continue;
        if (n > t.cap) { t.cap = Math.ceil(n * 1.5); t.g.dispose(); t.b = new T.InstancedInterleavedBuffer(new Float32Array(t.cap * 6), 6).setUsage(T.DynamicDrawUsage); t.g.setAttribute('lieu', new T.InterleavedBufferAttribute(t.b, 4, 0)); t.g.setAttribute('tour', new T.InterleavedBufferAttribute(t.b, 2, 4)); }
        let o = 0; for (const [b, f] of L) if (f === t.f) { t.b.array.set(b.E[t.k], o); o += b.E[t.k].length; } t.b.needsUpdate = true;
      }
      if (blocs.size > 5000) for (const k of blocs.keys()) { if (blocs.size < 3500) break; blocs.delete(k); }
    },
  };
}
