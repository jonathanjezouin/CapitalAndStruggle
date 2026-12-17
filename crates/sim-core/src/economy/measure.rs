//! Mesures : totaux du mois, enregistrement, et banc d'essai des critères (docs/economie-minimale.md, § 2).

use serde::Serialize;

use super::data::*;
use super::world::{NodeRec, Params, Record, Totals, World};
use crate::math::{max, min, sqrt};

impl World {
    pub fn totals(&self) -> Totals {
        let mut t = Totals::default();
        for z in &self.zones {
            t.pop += z.pop;
            if z.kind == 0 {
                t.town += z.pop;
            }
            t.spin += z.emp[F_SPIN];
            t.weave += z.emp[F_WEAVE];
            t.grain += z.emp[F_GRAIN];
            t.laine += z.emp[F_LAINE];
            t.mill += z.emp[E_MILL];
            t.unemp += z.unemp;
            t.work += self.par.act * z.pop;
            t.file_home += z.emp[F_SPIN] * SPIN;
        }
        for e in &self.ests {
            if self.active(e) {
                match e.rec {
                    WATER => t.water += e.modules,
                    STEAM => t.steam += e.modules,
                    _ => t.mine += e.modules,
                }
                if e.rec != MINE {
                    t.file_mill += e.out * 12.0;
                }
            }
        }
        t
    }

    pub(crate) fn record(&mut self) {
        let t = self.totals();
        let (mut rw_s, mut pop_s) = (0.0, 0.0);
        let mut nodes = Vec::with_capacity(self.n_int);
        for n in &self.nodes[..self.n_int] {
            let (a, b) = (&self.zones[n.zones[0]], &self.zones[n.zones[1]]);
            let mut emp = [0.0; 6];
            for k in 0..6 {
                emp[k] = a.emp[k] + b.emp[k];
            }
            let rwz = |z: &super::world::Zone| {
                let hh = z.pop / HH;
                (z.income / hh) / ((HH * n.price[GRAIN] + HH * n.price[DRAP] + n.price[CHARBON] + z.rent) / 12.0)
            };
            nodes.push(NodeRec {
                price: n.price,
                pop_t: a.pop,
                pop_c: b.pop,
                wage_t: a.wage,
                wage_c: b.wage,
                rent_t: a.rent,
                rent_c: b.rent,
                emp,
                unemp: a.unemp + b.unemp,
                rw_t: rwz(a),
                rw_c: rwz(b),
                hous_t: a.housing,
                hous_c: b.housing,
                jobs_t: a.emp[E_MILL] + a.emp[F_SERV] + a.emp[F_SPIN] + a.emp[F_WEAVE],
                built: a.built,
            });
            rw_s += rwz(a) * a.pop + rwz(b) * b.pop;
            pop_s += a.pop + b.pop;
        }
        self.hist.push(Record { m: self.m, t, nodes, rw: rw_s / pop_s, exports: self.exports, imports: self.imports });
    }

    /// Argent détenu dans la région : marchands, ménages, chantiers, acteurs. Constant en économie fermée.
    pub fn money(&self) -> f64 {
        let mut s = 0.0;
        for n in &self.nodes[..self.n_int] {
            s += n.pool + n.bf;
        }
        for z in &self.zones {
            s += z.sav + z.income + z.serv_rev;
        }
        for a in &self.actors {
            s += a.capital;
        }
        s
    }
}

/// Les mesures du banc d'essai : la partie de référence et ses variantes.
#[derive(Clone, Debug, Serialize)]
pub struct Criteria {
    pub years: u32,
    pub vol_open: f64,
    pub vol_closed: f64,
    pub vol_closed_early: f64,
    pub famine: f64,
    pub pop_closed: [f64; 2],
    pub rw_closed: [f64; 2],
    pub spin_mods: i32,
    pub growth_early: i32,
    pub growth_late: i32,
    pub share: f64,
    pub share_coal: f64,
    pub share_lab: f64,
    pub wage_ref: f64,
    pub wage_lab: f64,
    pub spinners: f64,
    pub water_valleys: f64,
    pub steam_coal: f64,
    pub rent_top: f64,
    pub rent_bot: f64,
    pub jobs_top: Vec<&'static str>,
    pub jobs_bot: Vec<&'static str>,
    pub jg_top: f64,
    pub jg_bot: f64,
    pub built_top: f64,
    pub built_bot: f64,
    pub steam_ref: i32,
    pub steam_coal_x3: i32,
    pub steam_lab: i32,
    pub pop_lab: f64,
    pub pop_ref: f64,
    pub heb_coal_ref: f64,
    pub heb_coal_canal: f64,
    pub mills_hh_ref: i32,
    pub mills_hh_canal: i32,
    pub grain_harv: [f64; 3],
    pub grain_ref: [f64; 3],
}

fn sum(xs: impl Iterator<Item = f64>) -> f64 {
    xs.fold(0.0, |s, x| s + x)
}

/// Écart-type rapporté à la moyenne, en %.
fn cv(xs: &[f64]) -> f64 {
    let m = sum(xs.iter().copied()) / xs.len() as f64;
    sqrt(sum(xs.iter().map(|x| (x - m) * (x - m))) / xs.len() as f64) / m * 100.0
}

fn last36(w: &World) -> &[Record] {
    &w.hist[w.hist.len().saturating_sub(36)..]
}

pub fn criteria(seed: u32, years: u32) -> Criteria {
    let base = Params { seed, years, ..Params::default() };
    let rref = World::run(base.clone());
    let closed = World::run(Params { open: false, ..base.clone() });
    let coal = World::run(Params { coal_mult: 3.0, ..base.clone() });
    let lab = World::run(Params { reservoir: 0.75, ..base.clone() });
    let canal = World::run(Params { rochdale: true, ..base.clone() });
    let harv = World::run(Params { bad_harvest: true, ..base.clone() });

    let leeds = rref.node_idx("leeds");
    let last = |w: &World| w.hist.last().unwrap().t.clone();
    // stabilité mesurée en prix réels (rapportés au salaire du lieu)
    let vol = |w: &World, id: usize, g: usize| cv(&last36(w).iter().map(|h| h.nodes[id].price[g] / h.nodes[id].wage_t).collect::<Vec<_>>());
    let avg_p = |w: &World, id: usize, g: usize, a: i32, b: i32| {
        let s = &w.hist[((a - 1800) * 12) as usize..((b - 1800) * 12) as usize];
        sum(s.iter().map(|h| h.nodes[id].price[g])) / s.len() as f64
    };
    let share = |w: &World| {
        let t = last(w);
        100.0 * t.file_mill / (t.file_mill + t.file_home)
    };
    let wavg = |w: &World| sum(w.zones.iter().map(|z| z.wage * z.pop)) / sum(w.zones.iter().map(|z| z.pop));
    let mods_at = |w: &World, ids: &[usize], recs: &[usize]| -> i32 {
        w.ests.iter().filter(|e| e.end.is_none() && ids.contains(&e.node) && recs.contains(&e.rec)).map(|e| e.modules).sum()
    };
    let all: Vec<usize> = (0..rref.n_int).collect();
    let valleys: Vec<usize> = ["hebden", "halifax", "huddersfield", "holmfirth", "keighley"].iter().map(|id| rref.node_idx(id)).collect();
    let coal_n: Vec<usize> = (0..rref.n_int).filter(|&n| rref.nodes[n].coal != 0.0).collect();
    let vmax = |w: &World| max(vol(w, leeds, GRAIN), vol(w, leeds, DRAP));
    let vol_at = |w: &World, a: usize, b: usize| {
        let s = &w.hist[a * 12..b * 12];
        let f = |g: usize| cv(&s.iter().map(|h| h.nodes[leeds].price[g] / h.nodes[leeds].wage_t).collect::<Vec<_>>());
        max(f(GRAIN), f(DRAP))
    };
    // C2 : croissance des modules de filature sur les 5 dernières années, rapportée à celle des 5 premières
    let spin_mods = |w: &World, y: u32| {
        let i = ((y * 12) as usize).saturating_sub(1).min(w.hist.len() - 1);
        let t = &w.hist[i].t;
        t.water + t.steam
    };
    let g1 = spin_mods(&rref, 5) - spin_mods(&rref, 1);
    let g2 = spin_mods(&rref, years) - spin_mods(&rref, years.saturating_sub(5));
    // C5 : les bourgs où l'emploi croît le plus doivent avoir des loyers plus hauts et bâtir davantage
    let (h0, hl) = (&rref.hist[0].nodes, &rref.hist.last().unwrap().nodes);
    let jg = |id: usize| hl[id].jobs_t / h0[id].jobs_t;
    let mut by_jobs: Vec<usize> = (0..rref.n_int).collect();
    by_jobs.sort_by(|&a, &b| jg(b).partial_cmp(&jg(a)).unwrap());
    let top = &by_jobs[..4];
    let bot = &by_jobs[by_jobs.len() - 4..];
    let mean = |ids: &[usize], f: &dyn Fn(usize) -> f64| sum(ids.iter().map(|&id| f(id))) / ids.len() as f64;
    let rent_avg = |id: usize| {
        let s = last36(&rref);
        sum(s.iter().map(|h| h.nodes[id].rent_t)) / s.len() as f64
    };
    let built = |id: usize| hl[id].built / h0[id].pop_t;
    let rw_closed = closed.hist.iter().map(|h| h.rw);
    let famine = closed.zones.iter().chain(rref.zones.iter()).map(|z| z.ff_min).fold(f64::INFINITY, min);
    let names = |ids: &[usize]| ids.iter().map(|&i| rref.nodes[i].id).collect::<Vec<_>>();
    let end = 1800 + years as i32;
    let hh = [rref.node_idx("hebden"), rref.node_idx("halifax")];
    let heb = rref.node_idx("hebden");
    let ys = [1802, 1803, 1804];
    Criteria {
        years,
        vol_open: vmax(&rref),
        vol_closed: vmax(&closed),
        vol_closed_early: vol_at(&closed, 2, 5),
        famine,
        pop_closed: [closed.hist[0].t.pop, last(&closed).pop],
        rw_closed: [rw_closed.clone().fold(f64::INFINITY, min), rw_closed.fold(f64::NEG_INFINITY, max)],
        spin_mods: spin_mods(&rref, years),
        growth_early: g1,
        growth_late: g2,
        share: share(&rref),
        share_coal: share(&coal),
        share_lab: share(&lab),
        wage_ref: wavg(&rref),
        wage_lab: wavg(&lab),
        spinners: last(&rref).spin,
        water_valleys: f64::from(mods_at(&rref, &valleys, &[WATER])) / max(1.0, f64::from(mods_at(&rref, &all, &[WATER]))),
        steam_coal: f64::from(mods_at(&rref, &coal_n, &[STEAM])) / max(1.0, f64::from(mods_at(&rref, &all, &[STEAM]))),
        rent_top: mean(top, &rent_avg),
        rent_bot: mean(bot, &rent_avg),
        jobs_top: names(top),
        jobs_bot: names(bot),
        jg_top: mean(top, &jg),
        jg_bot: mean(bot, &jg),
        built_top: mean(top, &built),
        built_bot: mean(bot, &built),
        steam_ref: last(&rref).steam,
        steam_coal_x3: last(&coal).steam,
        steam_lab: last(&lab).steam,
        pop_lab: last(&lab).pop,
        pop_ref: last(&rref).pop,
        heb_coal_ref: avg_p(&rref, heb, CHARBON, 1805, end),
        heb_coal_canal: avg_p(&canal, heb, CHARBON, 1805, end),
        mills_hh_ref: mods_at(&rref, &hh, &[WATER, STEAM]),
        mills_hh_canal: mods_at(&canal, &hh, &[WATER, STEAM]),
        grain_harv: ys.map(|y| avg_p(&harv, leeds, GRAIN, y, y + 1)),
        grain_ref: ys.map(|y| avg_p(&rref, leeds, GRAIN, y, y + 1)),
    }
}
