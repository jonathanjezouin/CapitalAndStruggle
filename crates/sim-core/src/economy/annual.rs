//! Une fois par an : démographie, migrations, logement, fermetures, investissements.

use super::data::*;
use super::world::{dist, Event, World};
use crate::math::{clamp, max, min};

fn plural(k: i32) -> &'static str {
    if k > 1 {
        "s"
    } else {
        ""
    }
}

impl World {
    pub(crate) fn annual(&mut self) {
        let ni = self.n_int;
        let m = self.m;
        let par = self.par.clone();
        for z in self.zones.iter_mut() {
            z.rw = z.acc_rw / z.acc_n;
            z.gf = z.acc_gf / z.acc_n;
            z.ff = z.acc_ff / z.acc_n;
            z.ff_min = min(z.ff_min, z.ff);
            z.acc_rw = 0.0;
            z.acc_gf = 0.0;
            z.acc_ff = 0.0;
            z.acc_n = 0.0;
        }
        // démographie
        let rw0 = self.rw0;
        for z in self.zones.iter_mut() {
            let occ = z.pop / HH / z.housing;
            let g = NAT[z.kind] + 0.03 * clamp(z.rw + z.am - rw0, -0.4, 0.3) - 0.3 * max(0.0, 1.0 - z.gf) - 0.03 * max(0.0, occ - 1.1);
            z.pop *= 1.0 + g;
        }
        // migrations : on va là où le salaire réel attendu est meilleur, moins le coût du départ
        let u: Vec<f64> = self.zones.iter().map(|z| z.rw + z.am - 0.3 * max(0.0, z.pop / HH / z.housing - 1.0)).collect();
        let nz = self.zones.len();
        let mut out = vec![0.0f64; nz];
        let mut moves: Vec<(usize, usize, f64)> = Vec::new();
        for a in 0..nz {
            for b in 0..nz {
                // on ne retourne pas à la terre : un citadin ne trouve aux champs ni terre ni cottage à louer
                if a == b || (self.zones[a].kind == 0 && self.zones[b].kind == 1) {
                    continue;
                }
                let (na, nb) = (self.zones[a].node, self.zones[b].node);
                let d = if na == nb { 10.0 } else { dist(&self.nodes[na], &self.nodes[nb]) };
                let gap = u[b] - u[a] - (0.04 + 0.006 * d) * par.settlement;
                if gap > 0.0 {
                    let f = self.zones[a].pop * min(MIG_K * gap, MIG_PAIR);
                    out[a] += f;
                    moves.push((a, b, f));
                }
            }
        }
        // au plus 10 % de départs par an et par zone ; ce qui part arrive
        let sc: Vec<f64> =
            (0..nz).map(|i| if out[i] > self.zones[i].pop * MIG_OUT { self.zones[i].pop * MIG_OUT / out[i] } else { 1.0 }).collect();
        for &(a, b, f) in &moves {
            let k = f * sc[a];
            self.zones[a].pop -= k;
            self.zones[b].pop += k;
        }
        if par.open {
            for (i, z) in self.zones.iter_mut().enumerate() {
                let gap = u[i] - 1.05 * rw0 * par.reservoir; // on vient du dehors si la région fait mieux qu'au départ
                if gap > 0.0 {
                    z.pop += z.pop * min(0.015, 0.05 * gap);
                }
            }
        }
        // logement : on bâtit quand le loyer paie la construction
        for zi in 0..nz {
            let z = &mut self.zones[zi];
            let n = &mut self.nodes[z.node];
            let cost = if z.kind == 1 { 38.0 } else { 65.0 };
            let hh = z.pop / HH;
            z.housing *= 0.995;
            if z.rent > cost * 0.07 && hh / z.housing > 0.97 && n.pool > 0.0 {
                let want = hh * 1.04 - z.housing;
                let k = max(0.0, min(want, n.pool / cost));
                z.housing += k;
                n.pool -= k * cost;
                n.bf += k * cost;
                if !self.warm {
                    z.built += k;
                }
            }
        }
        // fermetures
        for ei in 0..self.ests.len() {
            let e = &self.ests[ei];
            if !(e.end.is_none() && e.ready <= m) {
                continue;
            }
            let py = e.profit.iter().fold(0.0, |s, x| s + x);
            let r = &REC[e.rec];
            let owner = e.owner;
            if py < 0.0 && (self.actors[owner].capital < 0.0 || py < -0.1 * r.cap * f64::from(e.modules)) {
                let e = &mut self.ests[ei];
                e.modules -= 1;
                self.actors[owner].capital += 0.3 * r.cap;
                self.nodes[e.node].pool -= 0.3 * r.cap;
                e.hist.push((m, e.modules));
                let (who, place, what) = (&self.actors[owner].name, self.nodes[e.node].name, r.name.to_lowercase());
                if e.modules <= 0 {
                    e.end = Some(m);
                    self.events.push(Event { m, t: format!("{who} ferme {what} de {place}") });
                } else {
                    self.events.push(Event { m, t: format!("{who} arrête un module de {what} à {place}") });
                }
            }
        }
        // investissements : un projet par acteur et par an, au meilleur rendement attendu
        let mut announced: Vec<[f64; 3]> = vec![[0.0; 3]; ni];
        let avg = |w: &World, n: usize, g: usize| {
            let a = &w.nodes[n].avg[g];
            a.iter().fold(0.0, |s, x| s + x) / a.len() as f64
        };
        for ai in 0..self.actors.len() {
            if self.actors[ai].capital > 0.0 {
                // l'acteur vit de son capital : il le dépense chez lui
                let h = self.actors[ai].home;
                self.nodes[h].pool += self.actors[ai].capital * 0.1;
                self.actors[ai].capital *= 0.9;
            }
            let capital = self.actors[ai].capital;
            let home = self.actors[ai].home;
            let mut best: Option<(usize, usize, f64)> = None;
            for n in 0..ni {
                for rec in [WATER, STEAM, MINE] {
                    let r = &REC[rec];
                    let w = self.zones[self.nodes[n].zones[r.zone]].wage * 1.05;
                    if rec == WATER && self.sites_used(n) >= self.nodes[n].sites {
                        continue;
                    }
                    if rec == MINE && self.nodes[n].coal == 0.0 {
                        continue;
                    }
                    // pas d'investissement là où une installation du même type est à l'arrêt
                    if self.ests.iter().any(|e| e.node == n && e.rec == rec && e.end.is_none() && e.ready <= m && !e.op) {
                        continue;
                    }
                    // l'acteur anticipe que sa production fera baisser le prix sur ce marché
                    let nd = &self.nodes[n];
                    let q = if rec == MINE { self.mine_q(n, 1.0) } else { r.q };
                    let mk = (nd.dr[r.out] + max(0.0, nd.dx[r.out])) * 12.0 + 1.0;
                    let ann = announced[n][rec];
                    let p_out = avg(self, n, r.out) * (1.0 - 0.5 * min(1.0, (q * (1.0 + ann)) / mk));
                    let mut pr = if rec == MINE {
                        q * p_out - r.postes * w
                    } else {
                        q * (p_out - avg(self, n, LAINE)) - r.postes * w - r.coal * avg(self, n, CHARBON)
                    };
                    pr -= r.cap * 0.05 + r.rent;
                    // Choix de technique (Allen) : à produit égal, la fabrique remplace des fileuses à domicile. Elle ne vaut
                    // la peine que si le travail qu'elle économise paie son charbon, son loyer et l'intérêt de son capital.
                    // Là où le travail est bon marché, le marchand étend plutôt son réseau de fileuses.
                    if rec != MINE {
                        let saved = (q / SPIN - r.postes) * w - r.coal * avg(self, n, CHARBON) - r.rent - r.cap * 0.05;
                        if saved < TECH_MIN * r.cap {
                            continue;
                        }
                    }
                    let roi = pr / r.cap;
                    let thr = 0.08 + 0.004 * dist(&self.nodes[home], nd) + 0.03 * ann;
                    if roi > thr && r.cap <= capital && best.is_none_or(|b| roi - thr > b.2) {
                        best = Some((n, rec, roi - thr));
                    }
                }
            }
            let Some((bn, brec, _)) = best else { continue };
            let r = &REC[brec];
            let mut k = min(3.0, (capital * 0.8 / r.cap).floor()) as i32;
            if k < 1 {
                k = 1;
            }
            if brec == WATER {
                k = k.min(self.nodes[bn].sites - self.sites_used(bn));
            }
            let kf = f64::from(k);
            self.actors[ai].capital -= kf * r.cap;
            self.nodes[bn].bf += kf * r.cap * if par.open { 0.5 } else { 1.0 }; // la moitié du capital (machines) s'achète au dehors
            announced[bn][brec] += kf;
            let name = self.actors[ai].name.clone();
            let place = self.nodes[bn].name;
            let what = r.name.to_lowercase();
            let ex = self.ests.iter().position(|e| e.owner == ai && e.node == bn && e.rec == brec && e.end.is_none());
            if let Some(x) = ex {
                let e = &mut self.ests[x];
                e.modules += k;
                e.hist.push((m + r.build, e.modules));
                self.events.push(Event { m, t: format!("{name} agrandit {what} de {place} (+{k} module{})", plural(k)) });
            } else {
                self.new_est(ai, bn, brec, k, m);
                let art = if brec == MINE { "une houillère".to_string() } else { format!("une {what}") };
                self.events.push(Event { m, t: format!("{name} lance {art} à {place} ({k} module{})", plural(k)) });
            }
        }
        let fy = std::mem::take(&mut self.flow_y);
        self.years.push(fy);
    }
}
