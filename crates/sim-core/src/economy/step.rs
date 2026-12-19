//! Un mois. Même ordre d'opérations que `step` dans `prototypes/economie/sim.js` : l'ordre compte au bit près.

use super::data::*;
use super::world::{dist, Event, World};
use crate::math::{clamp, exp, ln, max, min, pow, sqrt};

struct Plan {
    z: usize,
    k: usize,
    out: usize,
    q: f64,
    inp: Option<usize>,
}

impl World {
    pub fn step(&mut self) {
        let m = self.m;
        let year = 1800 + m.div_euclid(12);
        let mo = m.rem_euclid(12);
        let ni = self.n_int;
        let act = self.par.act;
        let open = self.par.open;

        if self.par.rochdale && year == self.par.rochdale_year && mo == 0 {
            for e in ROCHDALE.iter() {
                self.add_edge(e, true);
            }
            self.build_adj();
            self.events
                .push(Event { m, t: "Ouverture du canal de Rochdale : Halifax et Hebden Bridge reliés au Lancashire par l'eau".into() });
        }
        // poids des lieux centraux : taille du bourg et distance (recalculés chaque année)
        if !self.cw_ready || mo == 0 {
            self.cw_ready = true;
            let mut cw = Vec::with_capacity(ni);
            for a in 0..ni {
                let l: Vec<(usize, f64)> = (0..ni)
                    .map(|b| (b, pow(self.zones[self.nodes[b].zones[0]].pop, CPE) * exp(-dist(&self.nodes[a], &self.nodes[b]) / CPD)))
                    .collect();
                let t = l.iter().fold(0.0, |s, x| s + x.1);
                let mut f: Vec<(usize, f64)> = l.into_iter().map(|(b, w)| (b, w / t)).filter(|x| x.1 > 0.01).collect();
                let r = f.iter().fold(0.0, |s, x| s + x.1);
                for x in f.iter_mut() {
                    x.1 /= r;
                }
                cw.push(f);
            }
            self.cw = cw;
        }
        let harvest = if self.par.bad_harvest && year == self.par.bad_harvest_year { 0.6 } else { 1.0 };
        if harvest < 1.0 && mo == 0 {
            self.events.push(Event { m, t: "Mauvaise récolte dans tout le West Riding".into() });
        }

        // 1. décision de marche des fabriques et des mines (marge variable aux prix du moment)
        for ei in 0..self.ests.len() {
            if !self.active(&self.ests[ei]) {
                continue;
            }
            let e = &self.ests[ei];
            let r = &REC[e.rec];
            let n = &self.nodes[e.node];
            let w = self.zones[e.zone].wage;
            let q = if e.rec == MINE { self.mine_q(e.node, e.prod) } else { r.q * e.prod };
            let marg = q * n.price[r.out] - r.inp.map_or(0.0, |i| q * n.price[i]) - r.coal * n.price[CHARBON] - r.postes * w;
            self.ests[ei].op = marg > 0.0;
        }
        // 2. le travail
        for zi in 0..self.zones.len() {
            let md = self.mill_demand(zi, false);
            let z = &mut self.zones[zi];
            let s = act * z.pop;
            let memp = min(md, s * 0.95);
            z.mill_fill = if md != 0.0 { memp / md } else { 1.0 };
            let rem = s - memp;
            let fd = z.flex[0] + z.flex[1] + z.flex[2] + z.flex[3] + z.flex[4];
            let sc = if fd > rem { rem / fd } else { 1.0 };
            for k in 0..5 {
                z.emp[k] = z.flex[k] * sc;
            }
            z.emp[E_MILL] = memp;
            z.unemp = max(0.0, rem - fd * sc);
            z.lab_ex = (md + fd - s) / s;
        }
        // 3. demandes (production et ménages)
        let mut req = vec![[0.0f64; NG]; ni];
        let mut plan: Vec<Plan> = Vec::new();
        for zi in 0..self.zones.len() {
            let z = &self.zones[zi];
            let n = &self.nodes[z.node];
            if z.kind == 1 {
                plan.push(Plan {
                    z: zi,
                    k: F_GRAIN,
                    out: GRAIN,
                    q: AG * pow(n.l, 0.4) * pow(max(z.emp[F_GRAIN], 1.0), 0.6) / 12.0 * harvest,
                    inp: None,
                });
                plan.push(Plan { z: zi, k: F_LAINE, out: LAINE, q: AL * sqrt(n.p * max(z.emp[F_LAINE], 1.0)) / 12.0, inp: None });
            }
            let qs = SPIN * pow(self.nref(z, false), 1.0 - DE) * pow(z.emp[F_SPIN], DE) / 12.0;
            let qw = WEAVE * pow(self.nref(z, true), 1.0 - DE) * pow(z.emp[F_WEAVE], DE) / 12.0;
            plan.push(Plan { z: zi, k: F_SPIN, out: FILE, q: qs, inp: Some(LAINE) });
            req[z.node][LAINE] += qs;
            plan.push(Plan { z: zi, k: F_WEAVE, out: DRAP, q: qw, inp: Some(FILE) });
            req[z.node][FILE] += qw;
        }
        for ei in 0..self.ests.len() {
            self.ests[ei].out = 0.0;
            self.ests[ei].mq = 0.0;
            if !self.active(&self.ests[ei]) || !self.ests[ei].op {
                continue;
            }
            let e = &self.ests[ei];
            let r = &REC[e.rec];
            let f = self.zones[e.zone].mill_fill;
            let mods = f64::from(e.modules);
            let q = (if e.rec == MINE { self.mine_q(e.node, e.prod) } else { r.q * e.prod }) * mods * f / 12.0;
            let node = e.node;
            self.ests[ei].mq = q;
            if let Some(i) = r.inp {
                req[node][i] += q;
            }
            if r.coal != 0.0 {
                req[node][CHARBON] += r.coal * mods * f / 12.0;
            }
        }
        for zi in 0..self.zones.len() {
            let ndi = self.zones[zi].node;
            let price = self.nodes[ndi].price;
            let z = &mut self.zones[zi];
            let hh = z.pop / HH;
            let mut b = z.income + 0.1 * z.sav;
            let buy = |b: &mut f64, g: usize, q: f64| -> f64 {
                let c = q * price[g];
                let qq = if c <= *b { q } else { max(0.0, *b / price[g]) };
                *b -= qq * price[g];
                qq
            };
            // au-delà de la ration, le grain a des usages qui suivent son prix (bière, avoine, pain plus blanc)
            let gw = price[GRAIN] / max(z.wage, 1.0);
            let ge = clamp(pow(GW0 / gw, GEL), RATION_MIN, 1.4);
            // secours de la paroisse (Speenhamland, 1795) : les contribuables complètent jusqu'à la ration de pain
            let ration = z.pop / 12.0 * price[GRAIN];
            z.top_up = if b < ration { ration - b } else { 0.0 };
            b += z.top_up;
            self.nodes[ndi].pool -= z.top_up;
            let wg = buy(&mut b, GRAIN, z.pop / 12.0 * ge);
            z.rent_paid = min(max(b, 0.0), hh * z.rent / 12.0);
            b -= z.rent_paid;
            let wc = buy(&mut b, CHARBON, hh / 12.0);
            let wd = buy(&mut b, DRAP, z.pop / 12.0);
            z.serv_spend = max(0.0, b) * SERV;
            z.want = [wg, wc, wd];
            req[ndi][GRAIN] += wg;
            req[ndi][CHARBON] += wc;
            req[ndi][DRAP] += wd;
        }
        // 4. remplissage et ventes
        let mut fill = vec![[1.0f64; NG]; ni];
        for n in 0..ni {
            let nd = &mut self.nodes[n];
            for g in 0..NG {
                let d = req[n][g];
                let f = if d > 0.0 { min(1.0, nd.stock[g] / d) } else { 1.0 };
                fill[n][g] = f;
                nd.stock[g] -= d * f;
                nd.dm[g] = 0.85 * nd.dm[g] + 0.15 * d;
                nd.dr[g] = 0.85 * nd.dr[g] + 0.15 * d;
            }
        }
        // 5. production
        let mut inc = vec![0.0f64; self.zones.len()];
        for p in &plan {
            let z = &mut self.zones[p.z];
            let n = &mut self.nodes[z.node];
            let f = p.inp.map_or(1.0, |i| fill[z.node][i]);
            let q = p.q * f;
            n.stock[p.out] += q;
            let va = q * n.price[p.out] - p.inp.map_or(0.0, |i| q * n.price[i]);
            // tous sont payés au salaire du lieu par le fermier ou le marchand-fabricant (le pool)
            let wages = z.emp[p.k] * z.wage / 12.0;
            inc[p.z] += wages;
            n.pool -= wages;
            z.va[p.k] = 0.8 * z.va[p.k] + 0.2 * (if z.emp[p.k] > 0.0 { va * 12.0 / z.emp[p.k] } else { 0.0 });
        }
        for ei in 0..self.ests.len() {
            if !self.active(&self.ests[ei]) {
                if self.ests[ei].end.is_none() {
                    self.ests[ei].profit.push(0.0);
                }
                continue;
            }
            let (rec, ndi, zi, mods, op, mq, owner) = {
                let e = &self.ests[ei];
                (e.rec, e.node, e.zone, f64::from(e.modules), e.op, e.mq, e.owner)
            };
            let r = &REC[rec];
            let z = &self.zones[zi];
            let n = &mut self.nodes[ndi];
            // l'intérêt du capital et le loyer du site vont aux prêteurs et aux propriétaires du lieu
            let mut prof = -r.cap * mods * 0.05 / 12.0 - r.rent * mods / 12.0;
            n.pool += r.cap * mods * 0.05 / 12.0 + r.rent * mods / 12.0;
            if op {
                let fi = r.inp.map_or(1.0, |i| fill[ndi][i]);
                let fc = if r.coal != 0.0 { fill[ndi][CHARBON] } else { 1.0 };
                let q = mq * min(fi, fc);
                n.stock[r.out] += q;
                self.ests[ei].out = q;
                let wages = r.postes * mods * z.mill_fill * z.wage / 12.0;
                let buy = r.inp.map_or(0.0, |i| q * n.price[i])
                    + if r.coal != 0.0 { r.coal * mods * z.mill_fill / 12.0 * fc * n.price[CHARBON] } else { 0.0 };
                prof += q * n.price[r.out] - buy - wages;
                n.pool += buy - q * n.price[r.out]; // le fabricant achète au marché et lui vend son produit
                inc[zi] += wages;
            }
            let e = &mut self.ests[ei];
            e.profit.push(prof);
            if e.profit.len() > 12 {
                e.profit.remove(0);
            }
            self.actors[owner].capital += prof;
        }
        // 6. revenus des ménages, secours aux chômeurs (loi des pauvres), loyers
        for zi in 0..self.zones.len() {
            let z = &mut self.zones[zi];
            let ndi = z.node;
            let n = &mut self.nodes[ndi];
            let f = &fill[ndi];
            let relief = z.unemp * z.wage * 0.25 / 12.0;
            n.pool -= relief;
            let spent = (z.want[0] * f[GRAIN]) * n.price[GRAIN]
                + z.rent_paid
                + z.want[1] * f[CHARBON] * n.price[CHARBON]
                + z.want[2] * f[DRAP] * n.price[DRAP]
                + z.serv_spend;
            z.sav = max(0.0, z.sav + z.income + z.top_up - spent);
            n.pool += spent - z.serv_spend; // grain, charbon, drap et loyer vont aux marchands et aux propriétaires
            z.income = inc[zi] + relief;
            z.acc_gf += min(1.0, z.want[0] * f[GRAIN] / (z.pop / 12.0));
            z.acc_ff += min(1.0, z.want[0] * f[GRAIN] / (z.pop / 12.0 * RATION_MIN));
        }
        // les propriétaires et les marchands dépensent : services des bourgs, et « autres » achetés au dehors
        for n in 0..ni {
            // les chantiers (maisons, fabriques) font travailler les gens du bourg pendant un an
            let zt = self.nodes[n].zones[0];
            let bf = self.nodes[n].bf / 12.0;
            self.nodes[n].bf -= bf;
            self.zones[zt].serv_rev += bf;
            let s = max(0.0, self.nodes[n].pool) * 0.04;
            self.nodes[n].pool -= s;
            // une part se dépense au dehors ; le reste dans les bourgs proches, d'autant plus qu'ils sont gros
            let loc = if open { s * LOCAL } else { s };
            for &(b, f) in &self.cw[n] {
                let zb = self.nodes[b].zones[0];
                self.zones[zb].serv_rev += loc * f;
            }
        }
        // les services : l'emploi suit la dépense ; le reste va aux maîtres (dans le pool)
        for zi in 0..self.zones.len() {
            let z = &mut self.zones[zi];
            let n = &mut self.nodes[z.node];
            z.serv_rev += z.serv_spend;
            let wages = z.emp[F_SERV] * z.wage / 12.0;
            z.income += wages;
            n.pool += z.serv_rev - wages;
            z.serv_tgt = z.serv_rev * 12.0 / z.wage;
            z.serv_rev = 0.0;
            // salaire réel du mois : revenu du foyer rapporté au coût de son panier de base
            let hh = z.pop / HH;
            let basket = (HH * n.price[GRAIN] + HH * n.price[DRAP] + n.price[CHARBON] + z.rent) / 12.0;
            z.rw_m = (z.income / hh) / basket;
            z.acc_rw += z.rw_m;
            z.acc_n += 1.0;
        }
        // pendant le rodage, on retient le salaire réel de chaque zone (moyenne glissante) pour le calibrage
        if self.warm {
            let wm = self.wm;
            for z in self.zones.iter_mut() {
                z.rw_w = if wm != 0 { 0.9 * z.rw_w + 0.1 * z.rw_m } else { z.rw_m };
            }
        }
        // 7. échanges entre marchés
        for n in self.nodes.iter_mut() {
            if n.boundary {
                n.mq = [0.0; NG];
            } else {
                n.out = [0.0; NG];
                n.inn = [0.0; NG];
            }
        }
        for pi in 0..self.adj.len() {
            let (pa, pb) = (self.adj[pi].a, self.adj[pi].b);
            let pair_open = (!self.nodes[pa].boundary && !self.nodes[pb].boundary) || open;
            if !pair_open {
                continue;
            }
            for g in 0..NG {
                for (i, j) in [(pa, pb), (pb, pa)] {
                    let c = self.adj[pi].cost[g];
                    let gap = self.nodes[j].price[g] - self.nodes[i].price[g] - c;
                    if gap <= 0.0 {
                        continue;
                    }
                    let (ib, jb) = (self.nodes[i].boundary, self.nodes[j].boundary);
                    let mut q = {
                        let (ni_, nj) = (&self.nodes[i], &self.nodes[j]);
                        // ce que le marché d'arrivée peut absorber : de quoi refaire son stock, plus un mois de demande
                        let room = min(2.0 * nj.dm[g], max(0.0, TSTOCK[g] * nj.dm[g] - nj.stock[g]) + nj.dm[g]);
                        // les marchands arbitrent vite : un petit écart suffit à déplacer beaucoup de marchandise
                        if ib {
                            room * min(1.0, 30.0 * gap / nj.price[g])
                        } else {
                            // on garde de quoi servir la consommation locale ; vers un marché extérieur, pas de borne
                            let q = max(0.0, ni_.stock[g] - KEEP[g] * ni_.dr[g]) * min(0.6, 10.0 * gap / ni_.price[g]);
                            if jb {
                                q
                            } else {
                                min(q, room)
                            }
                        }
                    };
                    let tk = (pa, pb, g, i == pa);
                    q = 0.5 * self.tq.get(&tk).copied().unwrap_or(0.0) + 0.5 * q;
                    if !ib {
                        q = min(q, 0.9 * self.nodes[i].stock[g]);
                    }
                    self.tq.insert(tk, q);
                    if q <= 0.0 {
                        continue;
                    }
                    if !ib {
                        self.nodes[i].stock[g] -= q;
                        self.nodes[i].out[g] += q;
                    }
                    if !jb {
                        self.nodes[j].stock[g] += q;
                        self.nodes[j].inn[g] += q;
                    }
                    // l'argent suit la marchandise : le marché de départ est payé, celui d'arrivée paie le prix,
                    // le transport et la marge du marchand ; le voiturier ou le batelier est payé du transport
                    let home = if ib { j } else { i };
                    let pi_ = self.nodes[i].price[g];
                    let mg = q * min(gap, 0.01 * self.nodes[j].price[g]);
                    if !ib {
                        self.nodes[i].pool += q * pi_;
                    }
                    if !jb {
                        self.nodes[j].pool -= q * pi_ + q * c + mg;
                    }
                    self.nodes[home].pool += mg;
                    let zh = self.nodes[home].zones[0];
                    self.zones[zh].serv_rev += q * c;
                    if !self.warm {
                        let key = format!("{}|{}", self.nodes[pa].id, self.nodes[pb].id);
                        *self.flow_y.entry(key).or_insert(0.0) += q * WEIGHT[g];
                    }
                    if jb {
                        self.exports[g] += q;
                        self.nodes[j].mq[g] -= q;
                    }
                    if ib {
                        self.imports[g] += q;
                        self.nodes[i].mq[g] += q;
                    }
                }
            }
        }
        for n in self.nodes.iter_mut().filter(|n| n.boundary) {
            for g in 0..NG {
                n.net[g] = 0.95 * n.net[g] + 0.05 * n.mq[g];
                n.price[g] = n.p0[g] * exp(clamp(n.net[g] / BQ[g], -1.5, 1.5));
            }
        }
        // 8. prix, salaires, loyers, emploi à domicile et agricole
        for n in self.nodes.iter_mut().filter(|n| !n.boundary) {
            for g in 0..NG {
                n.stock[g] *= 1.0 - LOSS[g];
                // ce que les marchands emportent (en net) compte dans la demande du marché
                n.dm[g] += 0.15 * n.out[g];
                n.dx[g] = 0.85 * n.dx[g] + 0.15 * (n.out[g] - n.inn[g]);
                let refq = TSTOCK[g] * max(n.dr[g] + max(0.0, n.dx[g]), 1.0);
                let cov = n.stock[g] / refq;
                // le marchand regarde aussi si son stock monte ou baisse (variation lissée) : ce qui amortit les cycles
                let ds = if n.has_ps0 { (n.stock[g] - n.ps0[g]) / refq } else { 0.0 };
                n.ps0[g] = n.stock[g];
                n.ds_s[g] = DSM * n.ds_s[g] + (1.0 - DSM) * ds;
                n.price[g] = max(0.05, n.price[g] * exp(clamp(0.06 * (1.0 - cov) - KD * n.ds_s[g], -0.03, 0.03)));
                n.avg[g].push(n.price[g]);
                if n.avg[g].len() > 12 {
                    n.avg[g].remove(0);
                }
            }
            n.has_ps0 = true;
        }
        for zi in 0..self.zones.len() {
            let ndi = self.zones[zi].node;
            let nref_s = self.nref(&self.zones[zi], false);
            let nref_w = self.nref(&self.zones[zi], true);
            let n = &self.nodes[ndi];
            let z = &mut self.zones[zi];
            z.wage *= exp(clamp(0.05 * z.lab_ex, -0.008, 0.01));
            let occ = z.pop / HH / z.housing;
            z.rent = max(if z.kind == 1 { 1.2 } else { 1.8 }, z.rent * exp(clamp(0.04 * (occ - 0.97) / 0.05, -0.01, 0.02))); // plancher : l'entretien
            let w = z.wage;
            // emploi visé : on embauche tant que le dernier travailleur rapporte son salaire
            let s = act * z.pop;
            let mut tgt = [0.0f64; 5];
            // fermiers et marchands-fabricants regardent les prix des quatre derniers mois, pas ceux du jour
            let p3 = |g: usize| {
                let a = &n.avg[g];
                let k = a.len().min(4);
                let mut t = 0.0;
                for x in &a[a.len() - k..] {
                    t += x;
                }
                t / k as f64
            };
            if z.kind == 1 {
                let mg = 0.6 * AG * pow(n.l / max(z.flex[F_GRAIN], 1.0), 0.4) * p3(GRAIN);
                let ml = 0.5 * AL * sqrt(n.p / max(z.flex[F_LAINE], 1.0)) * p3(LAINE);
                tgt[F_GRAIN] = z.flex[F_GRAIN] * exp(clamp(0.4 * ln(mg / w), -0.15, 0.15));
                tgt[F_LAINE] = z.flex[F_LAINE] * exp(clamp(0.4 * ln(ml / w), -0.15, 0.15));
            }
            let dsp = p3(FILE) - p3(LAINE);
            let dwv = p3(DRAP) - p3(FILE);
            if dsp > 0.0 {
                tgt[F_SPIN] = nref_s * pow(DE * SPIN * dsp / w, 1.0 / (1.0 - DE));
            }
            if dwv > 0.0 {
                tgt[F_WEAVE] = nref_w * pow(DE * WEAVE * dwv / w, 1.0 / (1.0 - DE));
            }
            tgt[F_SERV] = z.serv_tgt;
            for k in 0..5 {
                let rate = if k == F_GRAIN || k == F_LAINE {
                    0.1
                } else if k == F_SERV {
                    0.15
                } else {
                    0.08
                };
                z.flex[k] = max(1.0, z.flex[k] + rate * (min(tgt[k], s) - z.flex[k]));
            }
        }
        if self.warm {
            return;
        }
        self.record();
        if mo == 11 {
            self.annual();
        }
        self.m += 1;
    }
}
