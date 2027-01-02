/* Le monde lu dans donnees/carte.json : tuiles, cours d'eau, et le sol continu qu'on en déduit pour le dessin.
   Aucun dessin ici, et rien n'est tiré au sort : deux chargements donnent le même sol.
   Repère : x vers l'est, y vers le sud, en mètres, l'origine au milieu du cadre. */
export const PAS = 10; // m entre deux points du sol calculé
const RANG = Math.sqrt(3) / 2;
const TB = 256, MB = 6; // le bruit : une image de 256 points, un tous les 6 m, qui se répète

const entre = (v, a, b) => Math.max(a, Math.min(b, v));
const doux = (a, b, x) => { const t = entre((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
export function hasard(a, b, c = 0) {
  let h = Math.imul(a | 0, 374761393) ^ Math.imul(b | 0, 668265263) ^ Math.imul(c | 0, 1274126177);
  h = Math.imul(h ^ (h >>> 13), 1274126177); h ^= h >>> 16;
  return (h >>> 0) / 4294967296;
}
const octets = s => typeof Buffer !== 'undefined' ? new Uint8Array(Buffer.from(s, 'base64')) : Uint8Array.from(atob(s), c => c.charCodeAt(0));

/* Quatre bruits lissés dans une image : rouge et vert brouillent les limites de tuiles, bleu fait de larges taches, alpha de petites. */
function bruits() {
  const d = new Uint8Array(TB * TB * 4);
  const couche = (k, pas) => { const n = TB / pas, f = t => t * t * (3 - 2 * t);
    return (x, y) => { const a = x / pas, b = y / pas, i = Math.floor(a), j = Math.floor(b), u = f(a - i), v = f(b - j), h = (p, q) => hasard(p % n, q % n, k);
      return (h(i, j) * (1 - u) + h(i + 1, j) * u) * (1 - v) + (h(i, j + 1) * (1 - u) + h(i + 1, j + 1) * u) * v; }; };
  const c = [[[1, 16], [2, 4]], [[3, 16], [4, 4]], [[5, 32], [6, 8]], [[7, 4], [8, 2]]].map(l => l.map(([k, p]) => couche(k, p)));
  for (let y = 0; y < TB; y++) for (let x = 0; x < TB; x++) for (let k = 0; k < 4; k++) d[(x + y * TB) * 4 + k] = 255 * (c[k][0](x, y) * .68 + c[k][1](x, y) * .32);
  return d;
}

export function Monde(C) {
  const { colonnes: NC, rangs: NR, cote: L } = C, R = L * RANG, W = NC * L, H = NR * R, n = NC * NR;
  const brut = octets(C.altitude), alt = new Float32Array(n), sol = octets(C.sol);
  for (let i = 0; i < n; i++) alt[i] = (brut[2 * i] + 256 * brut[2 * i + 1]) / 10;
  const centre = i => { const r = Math.floor(i / NC); return [(i % NC + .5 + (r & 1) * .5) * L - W / 2, (r + .5) * R - H / 2]; };
  const dedans = (x, y) => Math.abs(x) < W / 2 && Math.abs(y) < H / 2;

  /* la tuile au point (x, y) ; hors du cadre, la plus proche */
  function tuile(x, y) {
    const v = (y + H / 2) / R - .5, u = (x + W / 2) / L - .5 - v / 2, w = -u - v;
    let q = Math.round(u), r = Math.round(v), s = Math.round(w); const a = Math.abs(q - u), b = Math.abs(r - v), c = Math.abs(s - w);
    if (a > b && a > c) q = -r - s; else if (b > c) r = -q - s;
    const rr = entre(r, 0, NR - 1); return rr * NC + entre(q + Math.floor(r / 2), 0, NC - 1);
  }
  const voisines = i => { const r = Math.floor(i / NC), c = i % NC, o = r & 1;
    return [[0, 1], [1, o], [1, o - 1], [0, -1], [-1, o - 1], [-1, o]].map(([a, b]) => r + a >= 0 && r + a < NR && c + b >= 0 && c + b < NC ? i + a * NC + b : -1); };
  const falaises = i => voisines(i).filter(j => j >= 0 && Math.abs(alt[i] - alt[j]) > C.rupture).length;

  /* le bruit au point (x, y), couche k, de -0,5 à 0,5 : même calcul que la carte graphique */
  const B = bruits(), mod = a => ((a % TB) + TB) % TB;
  function bruit(x, y, k) {
    const a = x / MB - .5, b = y / MB - .5, i = Math.floor(a), j = Math.floor(b), u = a - i, v = b - j, h = (p, q) => B[(mod(p) + mod(q) * TB) * 4 + k];
    return ((h(i, j) * (1 - u) + h(i + 1, j) * u) * (1 - v) + (h(i, j + 1) * (1 - u) + h(i + 1, j + 1) * u) * v) / 255 - .5;
  }
  /* la tuile dont on dessine le sol ici : les limites sont brouillées, pour qu'on ne voie pas d'hexagones */
  const FLOU = 52, tuileDessinee = (x, y) => tuile(x + bruit(x, y, 0) * FLOU, y + bruit(x, y, 1) * FLOU);

  /* ---------- cours d'eau : des courbes qui passent par les centres de tuiles ---------- */
  const occupe = new Map(); for (const e of C.eaux) if (e.type !== 'canal') e.tuiles.forEach((t, i) => { if (i) occupe.set(e.tuiles[i - 1] + ',' + t, e); });
  const eaux = C.eaux.map(e => {
    const P = e.tuiles.map(centre), cote = e.tuiles.map((t, i) => {
      // un canal qui partage ses tuiles avec une rivière se range à côté d'elle, toujours sur la même rive
      if (e.type !== 'canal') return 0; const a = e.tuiles[i - 1], b = e.tuiles[i + 1], k = occupe.get(a + ',' + t) || occupe.get(t + ',' + b); return k ? (k.largeur + e.largeur) / 2 + 14 : 0; });
    /* d'un centre à l'autre, le tracé ferait des zigzags : on l'assouplit, sans s'écarter de plus de 34 m du centre */
    const P0 = P.map(p => p.slice());
    for (let k = 0; k < 6; k++) { const Q = P.map(p => p.slice()); for (let i = 1; i < P.length - 1; i++) { const v = [0, 1].map(j => (Q[i - 1][j] + 2 * Q[i][j] + Q[i + 1][j]) / 4 - P0[i][j]), d = Math.min(1, 34 / (Math.hypot(...v) || 1)); P[i] = [P0[i][0] + v[0] * d, P0[i][1] + v[1] * d]; } }
    let c = P.map((p, i) => { const a = P[Math.max(0, i - 1)], b = P[Math.min(P.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
      return [p[0] + (b[1] - a[1]) / l * cote[i], p[1] - (b[0] - a[0]) / l * cote[i], alt[e.tuiles[i]]]; });
    for (let k = 0; k < 3; k++) { const o = [c[0]]; for (let i = 1; i < c.length; i++) for (const u of [.25, .75]) o.push(c[i - 1].map((v, j) => v + (c[i][j] - v) * u)); o.push(c[c.length - 1]); c = o; }
    return { ...e, courbe: c };
  });

  /* ---------- le sol continu : altitude, pente, roche et distance à l'eau, tous les dix mètres ---------- */
  const NX = Math.floor(W / PAS) + 1, NY = Math.floor(H / PAS) + 1, Z = new Float32Array(NX * NY), N = new Uint8Array(NX * NY * 4);
  const M = { C, NC, NR, L, R, W, H, n, NX, NY, Z, N, B, TB, MB, FLOU, alt, sol, eaux, lieux: C.lieux, centre, dedans, tuile, tuileDessinee, voisines, falaises, bruit };

  function* calculer() {
    /* 1. d'un centre de tuile à l'autre, la pente est continue (D51) ; on note où sont les ruptures (D76) */
    const RUP = C.rupture, dur = new Uint8Array(NX * NY), h = [0, 0, 0], w = [0, 0, 0];
    for (let j = 0; j < NY; j++) {
      const y0 = j * PAS - H / 2;
      for (let i = 0; i < NX; i++) {
        const x0 = i * PAS - W / 2, x = x0 + bruit(x0, y0, 0) * 26, y = y0 + bruit(x0, y0, 1) * 26, v = (y + H / 2) / R - .5, u = (x + W / 2) / L - .5 - v / 2;
        const q = Math.floor(u), r = Math.floor(v), a = u - q, b = v - r, haut = a + b > 1;
        const t = (q, r) => { const rr = entre(r, 0, NR - 1); return alt[rr * NC + entre(q + (r >> 1), 0, NC - 1)]; };
        h[0] = haut ? t(q + 1, r + 1) : t(q, r); h[1] = t(q + 1, r); h[2] = t(q, r + 1);
        w[0] = haut ? a + b - 1 : 1 - a - b; w[1] = haut ? 1 - b : a; w[2] = haut ? 1 - a : b;
        const r01 = Math.abs(h[0] - h[1]) > RUP, r02 = Math.abs(h[0] - h[2]) > RUP, r12 = Math.abs(h[1] - h[2]) > RUP, k = i + NX * j;
        if (r01 || r02 || r12) dur[k] = Math.min(255, 1100 * (w[0] * w[1] * r01 + w[0] * w[2] * r02 + w[1] * w[2] * r12)); // plein au milieu du passage, nul au centre des tuiles
        Z[k] = h[0] * w[0] + h[1] * w[1] + h[2] * w[2];
      }
      if (j % 60 === 0) yield .45 * j / NY;
    }
    /* 2. hors des falaises, on arrondit : sinon le sol montre les triangles entre les centres */
    const tmp = new Float32Array(NX * NY);
    const flou = (G, RA) => {
      for (let j = 0; j < NY; j++) { let s = 0; const o = j * NX; for (let i = -RA; i <= RA; i++) s += G[o + entre(i, 0, NX - 1)];
        for (let i = 0; i < NX; i++) { tmp[o + i] = s / (2 * RA + 1); s += G[o + Math.min(NX - 1, i + RA + 1)] - G[o + Math.max(0, i - RA)]; } }
      const S = new Float32Array(NX); for (let j = -RA; j <= RA; j++) { const o = entre(j, 0, NY - 1) * NX; for (let i = 0; i < NX; i++) S[i] += tmp[o + i]; }
      for (let j = 0; j < NY; j++) { const o = j * NX, p = Math.min(NY - 1, j + RA + 1) * NX, m = Math.max(0, j - RA) * NX; for (let i = 0; i < NX; i++) { G[o + i] = S[i] / (2 * RA + 1); S[i] += tmp[p + i] - tmp[m + i]; } }
    };
    flou(Z, 3); yield .48; flou(Z, 3); yield .51; const F = Float32Array.from(dur); flou(F, 4); yield .54; flou(F, 3); yield .57;
    /* là où des tuiles sont en rupture, la pente se casse en gradins : un replat, puis une falaise qui suit la courbe de niveau.
       Un gradin fait 25 m, le seuil de rupture : il y a donc toujours une falaise entre deux tuiles en rupture. */
    for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) {
      const k = i + NX * j, m = doux(10, 50, F[k]); if (!m) continue;
      const g = Z[k] / RUP + bruit(i * PAS, j * PAS, 2) * 1.4, e = Math.floor(g), f = g - e; Z[k] += m * RUP * (.22 * f + .78 * doux(.36, .64, f) - f);
    }
    /* de petites bosses, pour que le sol ne soit pas lisse */
    for (let j = 0; j < NY; j++) { for (let i = 0; i < NX; i++) { const x = i * PAS, y = j * PAS; Z[i + NX * j] += bruit(x, y, 3) * 1.6 + bruit(x, y, 2) * 4; } if (j % 200 === 0) yield .6 + .1 * j / NY; }
    /* 3. les cours d'eau : distance au bord, et un fond de vallée à leur niveau */
    const D = new Float32Array(NX * NY).fill(96), E = new Float32Array(NX * NY), BERGE = new Uint8Array(NX * NY);
    for (const e of eaux) {
      const l = e.largeur / 2, portee = l + 64, be = { fleuve: 46, riviere: 26, ruisseau: 12, canal: 14 }[e.type];
      for (let s = 1; s < e.courbe.length; s++) {
        const [ax, ay, az] = e.courbe[s - 1], [bx, by, bz] = e.courbe[s], dx = bx - ax, dy = by - ay, d2 = dx * dx + dy * dy || 1;
        const i0 = Math.max(0, Math.ceil((Math.min(ax, bx) - portee + W / 2) / PAS)), i1 = Math.min(NX - 1, Math.floor((Math.max(ax, bx) + portee + W / 2) / PAS));
        const j0 = Math.max(0, Math.ceil((Math.min(ay, by) - portee + H / 2) / PAS)), j1 = Math.min(NY - 1, Math.floor((Math.max(ay, by) + portee + H / 2) / PAS));
        for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
          const x = i * PAS - W / 2, y = j * PAS - H / 2, t = entre(((x - ax) * dx + (y - ay) * dy) / d2, 0, 1), d = Math.hypot(x - ax - dx * t, y - ay - dy * t) - l, k = i + NX * j;
          if (d < D[k]) { D[k] = d; E[k] = az + (bz - az) * t; BERGE[k] = be; }
        }
      }
      yield .7 + .1 * eaux.indexOf(e) / eaux.length;
    }
    for (let k = 0; k < Z.length; k++) if (D[k] < BERGE[k]) Z[k] = E[k] + (Z[k] - E[k]) * doux(0, BERGE[k], D[k]);
    yield .82;
    /* 4. pente et roche, pour la lumière */
    for (let j = 0; j < NY; j++) {
      const jh = Math.max(0, j - 1) * NX, jb = Math.min(NY - 1, j + 1) * NX;
      for (let i = 0; i < NX; i++) {
        const k = i + NX * j, gx = (Z[j * NX + Math.min(NX - 1, i + 1)] - Z[j * NX + Math.max(0, i - 1)]) / (2 * PAS), gy = (Z[jb + i] - Z[jh + i]) / (2 * PAS), l = Math.sqrt(1 + gx * gx + gy * gy);
        N[4 * k] = 128 - 127 * gx / l; N[4 * k + 1] = 128 - 127 * gy / l; N[4 * k + 2] = 255 * doux(.55, .85, Math.hypot(gx, gy)); N[4 * k + 3] = entre(Math.round(64 + 2 * D[k]), 0, 255);
      }
      if (j % 100 === 0) yield .82 + .18 * j / NY;
    }
    yield 1;
  }

  const lire = (x, y, f) => { const a = entre((x + W / 2) / PAS, 0, NX - 1.001), b = entre((y + H / 2) / PAS, 0, NY - 1.001), i = Math.floor(a), j = Math.floor(b), u = a - i, v = b - j, k = i + NX * j;
    return (f(k) * (1 - u) + f(k + 1) * u) * (1 - v) + (f(k + NX) * (1 - u) + f(k + NX + 1) * u) * v; };
  return Object.assign(M, { calculer, altitude: (x, y) => lire(x, y, k => Z[k]), eau: (x, y) => lire(x, y, k => N[4 * k + 3]) / 2 - 32, roche: (x, y) => lire(x, y, k => N[4 * k + 2]) / 255 });
}
