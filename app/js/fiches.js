/* Ce que dit une tuile quand on la touche, et les tuiles à teinter pour montrer ses liens. Lecture seule. */
const ORANGE = [255, 158, 40, 120], BLEU = [60, 130, 200, 190], CULTURES = ['blé', 'seigle', 'avoine', 'jachère', 'labour nu'];
const pluriel = (n, un, des = un + 's') => `${n} ${n > 1 ? des : un}`, nb = v => v.toLocaleString('fr-FR');
const METIER = { mineur: ['mineurs'], tisserand: ['tisserands'], voiturier: ['voituriers'], magasinier: ['magasiniers'], journalier: ['journaliers'], paysan: ['paysans'], bourgeois: ['bourgeois'] };

export function Fiches(M) {
  const { P, C } = M, B = P.batiments, lies = new Map(), voisin = (a, b) => { if (!lies.has(a)) lies.set(a, []); lies.get(a).push(b); };
  for (const v of P.voies) v.tuiles.forEach((t, i) => { if (i) { voisin(t, v.tuiles[i - 1]); voisin(v.tuiles[i - 1], t); } });
  /* longueur d'un trajet par la route, en tuiles de 100 m */
  function trajet(a, b) { const D = new Map([[a, 0]]), Q = [a]; for (let i = 0; i < Q.length; i++) { if (Q[i] === b) return D.get(b); for (const u of lies.get(Q[i]) || []) if (!D.has(u)) { D.set(u, D.get(Q[i]) + 1); Q.push(u); } } return Infinity; }
  const km = n => n < 10 ? `${n * 100} m` : `${nb(Math.round(n) / 10)} km`, loin = (a, b) => km(trajet(a.tuile, b.tuile));
  const terres = id => { const L = []; for (let i = 0; i < M.n; i++) if (M.ferme[i] === id) L.push(i); return L; };
  const groupes = (L, cle) => { const G = new Map(); for (const x of L) { const k = cle(x); if (!G.has(k)) G.set(k, []); G.get(k).push(x); } return [...G]; };
  const maison = id => P.pops[id].nom, habitent = b => P.pops.filter(p => p.logement === b.id), travaillent = b => P.pops.filter(p => p.travail === b.id);
  const aqui = b => b.proprietaire >= 0 ? [`Propriétaire : ${maison(b.proprietaire)}.`] : [];
  const commune = n => { const c = P.communes.find(c => c.nom === n); return c.connu ? `Commune de ${n} : ${nb(c.habitants)} habitants en 1800.` : `Secteur de ${n} : environ ${nb(Math.round(c.habitants / 100) * 100)} habitants en 1800 (estimation).`; };

  function batiment(b) {
    const g = b.genre, H = habitent(b), A = travaillent(b), T = [], L = []; let phrase = '';
    const venus = () => groupes(A, p => p.logement).forEach(([l, G]) => { T.push([B[l].tuile, ...BLEU]); L.push(`${B[l].nom} : ${pluriel(G.length, 'pop')}, à ${loin(b, B[l])}.`); });
    if (g === 'hameau' || g === 'ferme') {
      for (const t of terres(b.id)) T.push([t, ...ORANGE]); const voulu = b.places * (g === 'ferme' ? 150 : 70);
      phrase = g === 'hameau' ? `1 pop de paysans (100 habitants) y vit et cultive ${nb(b.labours)} tuiles.` : `${pluriel(A.length, 'pop')} de journaliers y cultivent ${nb(b.labours)} tuiles.`;
      L.push(b.labours < voulu * .8 ? `Elle manque de terre : il en faudrait ${voulu}.` : `${b.labours >= voulu ? 'Assez' : 'Presque assez'} de terre pour ses bras.`, `${pluriel(b.prairies, 'tuile')} de prairie pour les moutons.`); if (g === 'ferme') venus();
    } else if (H.length && g !== 'maitre') {
      phrase = `${pluriel(H.length, 'pop')} (${nb(H.length * 100)} habitants).`;
      groupes(H, p => p.travail).forEach(([t, G]) => { T.push([B[t].tuile, ...BLEU]); L.push(`${pluriel(G.length, 'pop')} de ${METIER[G[0].metier][0]} : ${B[t].nom}, à ${loin(b, B[t])}.`); });
    } else if (g === 'maitre') {
      phrase = H.map(p => p.nom).join(', ') + '.'; const S = new Set(H.map(p => p.id)), biens = B.filter(x => S.has(x.proprietaire));
      for (const x of biens) T.push([x.tuile, ...BLEU]); groupes(biens, x => x.genre).forEach(([k, G]) => L.push(k === 'hameau' || k === 'logement' || k === 'ferme' ? `${pluriel(G.length, { hameau: 'hameau', logement: 'logement', ferme: 'grande ferme' }[k], { hameau: 'hameaux', logement: 'logements', ferme: 'grandes fermes' }[k])}.` : `${G.map(x => x.nom).join(', ')}.`));
    } else if (g === 'marche') {
      const c = P.pops.filter(p => p.marche === b.id), V = groupes(c, p => p.logement); for (const [l] of V) T.push([B[l].tuile, ...BLEU]);
      phrase = `${pluriel(c.length, 'pop cliente', 'pops clientes')}, à 20 tuiles de route au plus.`; if (V.length) L.push(`La plus loin : ${V.map(([l]) => [trajet(b.tuile, B[l].tuile), B[l].nom]).sort((x, y) => y[0] - x[0]).slice(0, 1).map(([d, n]) => `${n}, à ${km(d)}`)}.`);
    } else if (g === 'quai') phrase = 'On y charge et décharge les bateaux du canal.';
    else { phrase = `${pluriel(A.length, 'pop')} de ${METIER[A[0].metier][0]} y travaillent.`; venus(); }
    if (H.length && g !== 'maitre') { const m = B[H[0].marche]; L.push(`Marché : ${m.nom.replace('Marché de ', '')}, à ${loin(b, m)}.`); }
    return { titre: b.nom, phrase, lignes: [...L, ...aqui(b), commune(b.commune)], teintes: T };
  }

  return {
    trajet,
    fiche(i) {
      if (M.bati[i] >= 0) return batiment(B[M.bati[i]]);
      const s = C.sols[M.sol[i]], f = M.ferme[i], eaux = M.eaux.filter(e => e.tuiles.includes(i)).map(e => e.nom), v = P.voies.filter(v => v.tuiles.includes(i)), L = [], T = [], n = M.falaises(i);
      let titre = { labour: 'Terre en friche', prairie: 'Prairie', bois: 'Bois', lande: 'Lande', eau: 'Le Rhône' }[s], phrase = '';
      if (f >= 0) {
        const b = B[f], c = CULTURES[M.culture(M.parcelle[i])]; for (let j = 0; j < M.n; j++) if (M.parcelle[j] === M.parcelle[i]) T.push([j, ...ORANGE]); T.push([b.tuile, ...BLEU]);
        titre = s === 'prairie' ? 'Prairie à moutons' : { jachère: 'Champ en jachère', 'labour nu': 'Champ labouré' }[c] || `Champ de ${c}`; phrase = `${pluriel(T.length - 1, 'tuile')}. Exploitant : ${b.nom}.`; L.push(...aqui(b));
      } else if (s === 'labour' || s === 'prairie') phrase = 'Personne ne l’exploite.'; else if (s === 'eau') phrase = 'Fleuve navigable. Rien ne s’y bâtit.';
      if (v.length) L.push(v.some(x => x.type === 'pavee') ? 'Route pavée : 100 trajets par jour.' : 'Chemin : 20 trajets par jour.'); if (eaux.length && s !== 'eau') L.push(eaux.join(', ') + (eaux.includes('Canal de Givors') ? ' : 100 bateaux par jour.' : '.'));
      L.push(`Altitude : ${nb(Math.round(M.alt[i]))} m${n ? `, ${pluriel(n, 'côté')} en falaise` : ''}.`); return { titre, phrase, lignes: L, teintes: T };
    },
    /* une couleur par exploitation, pour le calque */
    exploitations() { const L = []; for (let i = 0; i < M.n; i++) { const f = M.ferme[i]; if (f < 0) continue; const h = (f * 137.508) % 360 / 60, x = 1 - Math.abs(h % 2 - 1), c = [[1, x, 0], [x, 1, 0], [0, 1, x], [0, x, 1], [x, 0, 1], [1, 0, x]][Math.floor(h)]; L.push([i, ...c.map(v => 70 + 165 * v), 165]); } return L; },
  };
}
