/* La caméra libre : se déplacer, tourner, incliner, zoomer, à la souris, aux doigts ou au clavier. Reprise du village (chantier 06).
   Le point du sol saisi reste sous le curseur. V est la vue demandée, E la vue affichée, qui la rejoint en douceur. */
const PI = Math.PI, entre = (v, a, b) => Math.max(a, Math.min(b, v));
export function Camera(cv, M) {
  const V = { x: 0, y: 0, D: 9000, yaw: 0, pit: .7 }, E = { ...V, z: 0 }; let l = 1, h = 1, tan = 1, fov = 24, vol = 0, surGeste = () => { }, surTape = () => { };
  const DMIN = 40, HAUT = 3; let DMAX = 90000, DTOUT = 60000;
  /* angle vertical : 24° en largeur ; plus ouvert sur un écran en hauteur, pour garder du champ sur les côtés */
  function taille(L, Hh) { l = L; h = Hh; tan = Math.tan(PI / 15) / entre(l / h, .6, 1); fov = Math.atan(tan) * 360 / PI; DTOUT = Math.max(M.W * .53 / (tan * l / h), M.H * .47 / tan); DMAX = DTOUT * 1.15; V.D = Math.min(V.D, DMAX); }
  /* le rayon qui part de l'œil par (nx, ny), coordonnées d'écran de -1 à 1 */
  function rayon(c, nx, ny) { const cp = Math.cos(c.pit), sp = Math.sin(c.pit), cy = Math.cos(c.yaw), sy = Math.sin(c.yaw), X = nx * tan * l / h, Y = ny * tan; return [cy * X - sy * (cp + sp * Y), cp * Y - sp, -sy * X - cy * (cp + sp * Y)]; }
  /* point vu en (nx, ny), sur le plan horizontal qui passe par la cible */
  function vise(c, nx, ny) { const cp = Math.cos(c.pit), sp = Math.sin(c.pit), [dx, dy, dz] = rayon(c, nx, ny), k = dy < -.04 ? sp * c.D / -dy : sp * c.D / .04; return [c.x + Math.sin(c.yaw) * cp * c.D + dx * k, c.y + Math.cos(c.yaw) * cp * c.D + dz * k]; }
  /* le point du relief sous le doigt : on avance le long du rayon jusqu'à passer sous le sol */
  function touche(px, py) {
    const d = rayon(E, ...ecran(px, py)), [x, z, y] = place(), sous = k => z + d[1] * k < M.altitude(x + d[0] * k, y + d[2] * k); let a = 0, k = E.D * .02;
    while (k < E.D * 6 && !sous(k)) { a = k; k += Math.max(2, Math.min(k * .01, 120)); } if (k >= E.D * 6) return null;
    for (let i = 0; i < 20; i++) { const m = (a + k) / 2; if (sous(m)) k = m; else a = m; } const p = [x + d[0] * k, y + d[2] * k]; return M.dedans(...p) ? p : null;
  }
  const ecran = (px, py) => [px / l * 2 - 1, 1 - py / h * 2];
  function borne(c = V) { c.D = entre(c.D, DMIN, DMAX); c.pit = entre(c.pit, .2, 1.5); c.x = entre(c.x, -M.W * .48, M.W * .48); c.y = entre(c.y, -M.H * .48, M.H * .48); }
  const tenir = (P, px, py) => { const q = vise(V, ...ecran(px, py)), dx = P[0] - q[0], dy = P[1] - q[1], k = Math.min(1, V.D * .8 / (Math.hypot(dx, dy) || 1)); V.x += dx * k; V.y += dy * k; borne(); };
  const zoomer = (f, px, py) => { const P = vise(V, ...ecran(px, py)); V.D = entre(V.D / f, DMIN, DMAX); tenir(P, px, py); }, tourner = (a, b) => { V.yaw += a; V.pit += b; borne(); };
  const geste = () => { vol = 0; surGeste(); };
  /* ---------- souris et doigts ---------- */
  const D = new Map(); let mode = null, ec = 0, an = 0;
  cv.addEventListener('contextmenu', e => e.preventDefault());
  cv.addEventListener('pointerdown', e => { try { cv.setPointerCapture(e.pointerId); } catch { } D.set(e.pointerId, { x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY }); mode = null; cv.style.cursor = 'grabbing'; });
  cv.addEventListener('pointermove', e => {
    const p = D.get(e.pointerId); if (!p) return;
    if (D.size > 1) for (const q of D.values()) q.glisse = true; else if (!p.glisse) { if (Math.hypot(e.clientX - p.x0, e.clientY - p.y0) < (e.pointerType === 'mouse' ? 4 : 9)) return; p.glisse = true; p.x = e.clientX; p.y = e.clientY; return; } // un doigt qui tremble touche, il ne déplace pas
    const ax = p.x, ay = p.y;
    if (D.size === 1) { p.x = e.clientX; p.y = e.clientY; geste(); if (e.pointerType === 'mouse' && (e.buttons & 6 || e.shiftKey || e.ctrlKey)) tourner(-(p.x - ax) * .005, (p.y - ay) * .004); else tenir(vise(V, ...ecran(ax, ay)), p.x, p.y); return; }
    if (D.size !== 2) return;
    /* deux doigts : ensemble de haut en bas, on incline ; sinon on zoome, on tourne et on déplace */
    const [a, b] = [...D.values()], mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2; p.x = e.clientX; p.y = e.clientY;
    if (!mode) {
      const A = [a.x - a.x0, a.y - a.y0], B = [b.x - b.x0, b.y - b.y0], la = Math.hypot(...A), lb = Math.hypot(...B), vert = m => Math.abs(m[1]) > Math.abs(m[0]) * 1.5; if (Math.max(la, lb) < 9) return;
      mode = la > 3 && lb > 3 && vert(A) && vert(B) && A[1] * B[1] > 0 ? 'incliner' : Math.min(la, lb) < 3 && Math.max(la, lb) < 18 ? null : 'pincer'; ec = Math.hypot(a.x - b.x, a.y - b.y); an = Math.atan2(b.y - a.y, b.x - a.x); return;
    }
    geste(); const nx = (a.x + b.x) / 2, ny = (a.y + b.y) / 2; if (mode === 'incliner') { tourner(0, (ny - my) * .007); return; }
    const P = vise(V, ...ecran(mx, my)), e2 = Math.hypot(a.x - b.x, a.y - b.y), a2 = Math.atan2(b.y - a.y, b.x - a.x), da = Math.atan2(Math.sin(a2 - an), Math.cos(a2 - an)); V.D = entre(V.D * ec / Math.max(20, e2), DMIN, DMAX); V.yaw += da; ec = e2; an = a2; tenir(P, nx, ny);
  });
  const fin = e => { const p = D.get(e.pointerId); if (p && !p.glisse && D.size === 1 && e.type === 'pointerup' && e.button === 0) surTape(e.clientX, e.clientY); D.delete(e.pointerId); mode = null; for (const p of D.values()) { p.x0 = p.x; p.y0 = p.y; } if (!D.size) cv.style.cursor = 'grab'; };
  cv.addEventListener('pointerup', fin); cv.addEventListener('pointercancel', fin);
  cv.addEventListener('wheel', e => { e.preventDefault(); geste(); const d = e.deltaY * (e.deltaMode === 1 ? 18 : e.deltaMode === 2 ? 400 : 1); zoomer(Math.exp(-entre(d, -240, 240) * (e.ctrlKey ? .008 : .0022)), e.clientX, e.clientY); }, { passive: false });
  /* ---------- clavier : flèches ou ZQSD pour se déplacer, A et E pour tourner, + et - pour zoomer ---------- */
  const K = new Set(), SUIT = /^(Arrow|Key[WASDQE]$|Equal|Minus|Numpad(Add|Subtract))/;
  addEventListener('keydown', e => { if (e.ctrlKey || e.metaKey || e.altKey || !SUIT.test(e.code)) return; K.add(e.code); geste(); e.preventDefault(); });
  addEventListener('keyup', e => K.delete(e.code)); addEventListener('blur', () => K.clear());
  const appui = (...k) => k.some(c => K.has(c)) ? 1 : 0;
  function clavier(dt) { if (!K.size) return; const a = appui('ArrowRight', 'KeyD') - appui('ArrowLeft', 'KeyA'), b = appui('ArrowDown', 'KeyS') - appui('ArrowUp', 'KeyW'), r = appui('KeyE') - appui('KeyQ'), z = appui('Equal', 'NumpadAdd') - appui('Minus', 'NumpadSubtract'), v = V.D * .55 * dt;
    V.x += (a * Math.cos(V.yaw) + b * Math.sin(V.yaw)) * v; V.y += (b * Math.cos(V.yaw) - a * Math.sin(V.yaw)) * v; V.yaw += r * 1.3 * dt; V.D *= Math.exp(-z * 1.4 * dt); borne(); }
  /* ---------- à chaque image ---------- */
  const place = () => { const cp = Math.cos(E.pit), x = E.x + Math.sin(E.yaw) * cp * E.D, y = E.y + Math.cos(E.yaw) * cp * E.D; return [x, Math.max(E.z + Math.sin(E.pit) * E.D, M.dedans(x, y) ? M.altitude(x, y) + 8 + E.D * .03 : -1e9), y]; };
  function avance(dt) {
    clavier(dt); const k = 1 - Math.exp(-dt * (vol ? 2.6 : 20)); E.D = Math.exp(Math.log(E.D) + (Math.log(V.D) - Math.log(E.D)) * k); E.x += (V.x - E.x) * k; E.y += (V.y - E.y) * k; E.yaw += (V.yaw - E.yaw) * k; E.pit += (V.pit - E.pit) * k; E.z += (M.altitude(E.x, E.y) + HAUT - E.z) * (1 - Math.exp(-dt * 6));
    return { pos: place(), cible: [E.x, E.z, E.y], fov, D: E.D, tan, vue: E.D * 2 * tan * Math.max(l / h, 1 / Math.max(.5, Math.sin(E.pit))) };
  }
  /* aller quelque part : en volant, ou d'un coup */
  function aller(v, net) { Object.assign(V, v); borne(); while (V.yaw - E.yaw > PI) E.yaw += 2 * PI; while (V.yaw - E.yaw < -PI) E.yaw -= 2 * PI; vol = 1; if (net) { Object.assign(E, V); E.z = M.altitude(E.x, E.y) + HAUT; vol = 0; } }
  return { V, E, taille, avance, aller, touche, tout: () => ({ x: 0, y: l > h ? 300 : 0, D: DTOUT, pit: l > h ? 1.02 : 1.3, yaw: 0 }), quandTape: f => surTape = f, quandGeste: f => surGeste = f };
}
