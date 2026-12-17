//! L'état du monde et sa création.

use std::collections::HashMap;

use super::data::*;
use crate::math::{hypot, js_round, max, min};
use crate::rng::Rng;

/// Les réglages d'une partie (les mêmes que `DEFAULTS` dans la maquette).
#[derive(Clone, Debug, serde::Serialize, serde::Deserialize)]
#[serde(default, rename_all = "camelCase")]
pub struct Params {
    pub seed: u32,
    pub years: u32,
    /// Économie ouverte (marchés aux limites) ou fermée.
    pub open: bool,
    /// C6 : difficulté d'extraction du charbon (×).
    pub coal_mult: f64,
    /// C7 : salaire réel qu'exige un migrant de l'extérieur (× ; plus bas : main-d'œuvre abondante).
    pub reservoir: f64,
    /// Settlement Laws : coût de départ (×).
    pub settlement: f64,
    pub rochdale: bool,
    pub rochdale_year: i32,
    pub bad_harvest: bool,
    pub bad_harvest_year: i32,
    /// Taux d'activité.
    pub act: f64,
}

impl Default for Params {
    fn default() -> Self {
        Params {
            seed: 1,
            years: 15,
            open: true,
            coal_mult: 1.0,
            reservoir: 1.0,
            settlement: 1.0,
            rochdale: false,
            rochdale_year: 1804,
            bad_harvest: false,
            bad_harvest_year: 1803,
            act: 0.4,
        }
    }
}

/// Un marché : un bourg de la région (avec ses deux zones) ou un marché aux limites.
#[derive(Clone, Debug)]
pub struct Node {
    pub id: &'static str,
    pub name: &'static str,
    pub x: f64,
    pub y: f64,
    pub boundary: bool,
    pub l: f64,
    pub p: f64,
    pub sites: i32,
    pub coal: f64,
    pub price: [f64; NG],
    pub stock: [f64; NG],
    /// Demande lissée (avec ce que les marchands emportent) et demande locale lissée.
    pub dm: [f64; NG],
    pub dr: [f64; NG],
    /// Sorties nettes lissées.
    pub dx: [f64; NG],
    /// Les 12 derniers prix.
    pub avg: [Vec<f64>; NG],
    /// Les marchands, fermiers et propriétaires du lieu : ils tiennent le stock et paient le travail.
    pub pool: f64,
    /// Chantiers en cours (maisons, fabriques), payés aux gens du bourg sur un an.
    pub bf: f64,
    /// Zones : [bourg, campagne] (vide pour un marché aux limites).
    pub zones: [usize; 2],
    // marchés aux limites
    pub p0: [f64; NG],
    pub net: [f64; NG],
    pub mq: [f64; NG],
    // échanges du mois
    pub out: [f64; NG],
    pub inn: [f64; NG],
    // variation du stock
    pub ps0: [f64; NG],
    pub has_ps0: bool,
    pub ds_s: [f64; NG],
}

/// Une zone : le bourg ou la campagne d'un nœud.
#[derive(Clone, Debug)]
pub struct Zone {
    pub node: usize,
    /// 0 : bourg, 1 : campagne.
    pub kind: usize,
    pub pop: f64,
    /// Logements.
    pub housing: f64,
    /// Loyer annuel d'un logement, en livres.
    pub rent: f64,
    /// Salaire annuel, en livres.
    pub wage: f64,
    pub sav: f64,
    pub income: f64,
    /// Emploi visé par secteur souple : grain, laine, filage, tissage, services.
    pub flex: [f64; 5],
    /// Emploi du mois : les mêmes, plus les fabriques et les mines.
    pub emp: [f64; 6],
    pub serv_rev: f64,
    /// Attachement au lieu (calibré au rodage).
    pub am: f64,
    pub rw_w: f64,
    pub rw_m: f64,
    pub unemp: f64,
    pub va: [f64; 4],
    pub acc_rw: f64,
    pub acc_gf: f64,
    pub acc_ff: f64,
    /// Population sur laquelle s'étend le réseau des marchands (travail à domicile) : celle de 1800. Au-delà,
    /// les fileuses et les tisserands supplémentaires rapportent de moins en moins.
    pub pop_net: f64,
    pub acc_n: f64,
    /// Salaire réel et part de la ration de pain achetée, en moyenne sur l'année écoulée.
    pub rw: f64,
    pub gf: f64,
    /// Part de la ration minimale (85 % de la ration pleine) obtenue au marché, en moyenne sur l'année :
    /// au-dessous de 1, il manque du grain. Et son plus bas depuis 1800.
    pub ff: f64,
    pub ff_min: f64,
    pub mill_fill: f64,
    pub lab_ex: f64,
    /// Achats voulus : grain, charbon, drap.
    pub want: [f64; 3],
    pub rent_paid: f64,
    pub serv_spend: f64,
    pub top_up: f64,
    pub serv_tgt: f64,
    /// Logements bâtis depuis 1800.
    pub built: f64,
}

/// Un établissement à modules : filature ou houillère.
#[derive(Clone, Debug)]
pub struct Est {
    pub id: usize,
    pub owner: usize,
    pub node: usize,
    pub zone: usize,
    pub rec: usize,
    pub modules: i32,
    pub ready: i32,
    pub start: i32,
    pub end: Option<i32>,
    pub prod: f64,
    pub op: bool,
    pub profit: Vec<f64>,
    pub hist: Vec<(i32, i32)>,
    pub out: f64,
    pub mq: f64,
}

/// Un marchand-fabricant.
#[derive(Clone, Debug)]
pub struct Actor {
    pub id: usize,
    pub name: String,
    pub home: usize,
    pub capital: f64,
}

#[derive(Clone, Debug)]
pub struct Edge {
    pub a: usize,
    pub b: usize,
    pub mode: Mode,
    pub len: f64,
    pub project: bool,
}

/// Une paire de marchés reliés : pour chaque bien, le coût le plus bas et le mode utilisé.
#[derive(Clone, Debug)]
pub struct Pair {
    pub a: usize,
    pub b: usize,
    pub cost: [f64; NG],
    pub mode: [Mode; NG],
}

#[derive(Clone, Debug, serde::Serialize)]
pub struct Event {
    pub m: i32,
    pub t: String,
}

/// Les totaux d'un mois.
#[derive(Clone, Debug, Default, serde::Serialize)]
pub struct Totals {
    pub pop: f64,
    pub town: f64,
    pub mill: f64,
    pub spin: f64,
    pub weave: f64,
    pub grain: f64,
    pub laine: f64,
    pub unemp: f64,
    pub water: i32,
    pub steam: i32,
    pub mine: i32,
    pub file_mill: f64,
    pub file_home: f64,
    pub work: f64,
}

/// L'état d'un bourg à la fin d'un mois.
#[derive(Clone, Debug, serde::Serialize)]
pub struct NodeRec {
    pub price: [f64; NG],
    pub pop_t: f64,
    pub pop_c: f64,
    pub wage_t: f64,
    pub wage_c: f64,
    pub rent_t: f64,
    pub rent_c: f64,
    pub emp: [f64; 6],
    pub unemp: f64,
    pub rw_t: f64,
    pub rw_c: f64,
    pub hous_t: f64,
    pub hous_c: f64,
    pub jobs_t: f64,
    pub built: f64,
}

#[derive(Clone, Debug, serde::Serialize)]
pub struct Record {
    pub m: i32,
    pub t: Totals,
    /// Un par bourg, dans l'ordre de `NODES`.
    pub nodes: Vec<NodeRec>,
    pub rw: f64,
    /// Exportations et importations cumulées depuis 1800, par bien.
    pub exports: [f64; NG],
    pub imports: [f64; NG],
}

pub struct World {
    pub par: Params,
    pub m: i32,
    pub wm: i32,
    pub warm: bool,
    pub nodes: Vec<Node>,
    /// Les bourgs de la région sont les `n_int` premiers nœuds ; les marchés aux limites suivent.
    pub n_int: usize,
    pub zones: Vec<Zone>,
    pub ests: Vec<Est>,
    pub actors: Vec<Actor>,
    pub edges: Vec<Edge>,
    pub adj: Vec<Pair>,
    /// Poids des lieux centraux, par bourg.
    pub cw: Vec<Vec<(usize, f64)>>,
    pub cw_ready: bool,
    /// Flux lissés des marchands, par (a, b, bien, sens).
    pub tq: HashMap<(usize, usize, usize, bool), f64>,
    pub hist: Vec<Record>,
    pub events: Vec<Event>,
    /// Trafic de l'année en cours entre deux marchés (clé « a|b », en unités de poids), et celui des années écoulées.
    pub flow_y: std::collections::BTreeMap<String, f64>,
    pub years: Vec<std::collections::BTreeMap<String, f64>>,
    pub exports: [f64; NG],
    pub imports: [f64; NG],
    /// Salaire réel moyen à la fin du rodage.
    pub rw0: f64,
}

pub fn dist(a: &Node, b: &Node) -> f64 {
    hypot(a.x - b.x, a.y - b.y)
}

impl World {
    pub fn node_idx(&self, id: &str) -> usize {
        self.nodes.iter().position(|n| n.id == id).unwrap_or_else(|| panic!("nœud inconnu : {id}"))
    }

    pub fn active(&self, e: &Est) -> bool {
        e.end.is_none() && e.ready <= self.m && e.modules > 0
    }

    pub fn mill_demand(&self, z: usize, init: bool) -> f64 {
        let mut s = 0.0;
        for e in &self.ests {
            if e.zone == z && (if init { e.end.is_none() } else { self.active(e) && e.op }) {
                s += REC[e.rec].postes * f64::from(e.modules);
            }
        }
        s
    }

    pub fn sites_used(&self, n: usize) -> i32 {
        self.ests.iter().filter(|e| e.node == n && e.rec == WATER && e.end.is_none()).map(|e| e.modules).sum()
    }

    /// Production annuelle d'un module de houillère (avec le rendement propre de l'établissement s'il est donné).
    pub fn mine_q(&self, n: usize, prod: f64) -> f64 {
        REC[MINE].q / self.nodes[n].coal * prod
    }

    pub fn nref(&self, z: &Zone, weave: bool) -> f64 {
        let d = if weave { DOMREF_WEAVE[z.kind] } else { DOMREF_SPIN[z.kind] };
        d * self.par.act * z.pop_net
    }

    pub(crate) fn add_edge(&mut self, e: &EdgeDef, project: bool) {
        let a = self.node_idx(e.0);
        let b = self.node_idx(e.1);
        let len = match e.3 {
            Some(l) => l,
            None => dist(&self.nodes[a], &self.nodes[b]) * if e.2 == Mode::Eau { 1.4 } else { 1.3 },
        };
        self.edges.push(Edge { a, b, mode: e.2, len, project });
    }

    pub(crate) fn build_adj(&mut self) {
        // une paire par couple de nœuds, rangée par identifiants (comme les clés « a|b » de la maquette)
        let mut pairs: Vec<(String, Pair)> = Vec::new();
        for e in &self.edges {
            let (ia, ib) = (self.nodes[e.a].id, self.nodes[e.b].id);
            let (a, b) = if ia < ib { (e.a, e.b) } else { (e.b, e.a) };
            let key = format!("{}|{}", self.nodes[a].id, self.nodes[b].id);
            let pos = match pairs.iter().position(|(k, _)| *k == key) {
                Some(p) => p,
                None => {
                    pairs.push((key, Pair { a, b, cost: [f64::INFINITY; NG], mode: [e.mode; NG] }));
                    pairs.len() - 1
                }
            };
            let p = &mut pairs[pos].1;
            for g in 0..NG {
                let c = e.len * e.mode.cost_per_km() * WEIGHT[g];
                if c < p.cost[g] {
                    p.cost[g] = c;
                    p.mode[g] = e.mode;
                }
            }
        }
        pairs.sort_by(|x, y| x.0.cmp(&y.0));
        self.adj = pairs.into_iter().map(|x| x.1).collect();
    }

    pub(crate) fn new_est(&mut self, owner: usize, n: usize, rec: usize, mods: i32, start_m: i32) -> usize {
        let r = &REC[rec];
        let id = self.ests.len();
        // petit écart de rendement propre à chaque établissement
        let h = ((id as u64 * 2_654_435_761) % 4_294_967_296) % 1000;
        let prod = 0.94 + h as f64 / 1000.0 * 0.12;
        self.ests.push(Est {
            id,
            owner,
            node: n,
            zone: self.nodes[n].zones[r.zone],
            rec,
            modules: mods,
            ready: if start_m < 0 { -1 } else { start_m + r.build },
            start: start_m,
            end: None,
            prod,
            op: true,
            profit: Vec::new(),
            hist: vec![(start_m.max(0), mods)],
            out: 0.0,
            mq: 0.0,
        });
        id
    }

    /// Crée le monde de 1800 : le scénario, puis cinq ans de rodage et le calibrage par inversion.
    pub fn new(par: Params) -> World {
        let mut rng = Rng::new((u64::from(par.seed) * 7919 + 17) as u32);
        let mut w = World {
            par: par.clone(),
            m: 0,
            wm: 0,
            warm: false,
            nodes: Vec::new(),
            n_int: NODES.len(),
            zones: Vec::new(),
            ests: Vec::new(),
            actors: Vec::new(),
            edges: Vec::new(),
            adj: Vec::new(),
            cw: Vec::new(),
            cw_ready: false,
            tq: HashMap::new(),
            hist: Vec::new(),
            events: Vec::new(),
            flow_y: Default::default(),
            years: Vec::new(),
            exports: [0.0; NG],
            imports: [0.0; NG],
            rw0: 0.0,
        };
        let hinter = if par.open { 1.0 } else { 2.2 }; // fermée, la région doit se nourrir : on lui rattache son arrière-pays
        for d in NODES.iter() {
            let ni = w.nodes.len();
            let zt = w.zones.len();
            w.nodes.push(Node {
                id: d.id,
                name: d.name,
                x: d.x,
                y: d.y,
                boundary: false,
                l: d.l * hinter,
                p: d.p * hinter,
                sites: d.sites,
                coal: if d.coal != 0.0 { d.coal * par.coal_mult } else { 0.0 },
                price: [0.0; NG],
                stock: [0.0; NG],
                dm: [0.0; NG],
                dr: [0.0; NG],
                dx: [0.0; NG],
                avg: Default::default(),
                pool: 3000.0,
                bf: 0.0,
                zones: [zt, zt + 1],
                p0: [0.0; NG],
                net: [0.0; NG],
                mq: [0.0; NG],
                out: [0.0; NG],
                inn: [0.0; NG],
                ps0: [0.0; NG],
                has_ps0: false,
                ds_s: [0.0; NG],
            });
            // main-d'œuvre abondante (C7) : des campagnes plus peuplées pour le même réseau de marchands et les mêmes terres
            for (pop, kind, net) in [(d.pop_town, 0usize, d.pop_town), (d.pop_country / par.reservoir, 1usize, d.pop_country)] {
                w.zones.push(Zone {
                    node: ni,
                    kind,
                    pop,
                    housing: js_round(pop / HH * 1.03),
                    rent: if kind == 1 { 3.0 } else { 4.0 },
                    wage: 14.0,
                    sav: pop / HH * 3.0,
                    income: 0.0,
                    flex: [0.0; 5],
                    emp: [0.0; 6],
                    serv_rev: 0.0,
                    am: 0.0,
                    rw_w: 1.0,
                    rw_m: 0.0,
                    unemp: 0.0,
                    va: [0.0; 4],
                    acc_rw: 0.0,
                    acc_gf: 0.0,
                    acc_ff: 0.0,
                    pop_net: net,
                    acc_n: 0.0,
                    rw: 1.2,
                    gf: 1.0,
                    ff: 1.0,
                    ff_min: 1.0,
                    mill_fill: 1.0,
                    lab_ex: 0.0,
                    want: [0.0; 3],
                    rent_paid: 0.0,
                    serv_spend: 0.0,
                    top_up: 0.0,
                    serv_tgt: 0.0,
                    built: 0.0,
                });
            }
        }
        for d in BOUNDARY.iter() {
            w.nodes.push(Node {
                id: d.id,
                name: d.name,
                x: d.x,
                y: d.y,
                boundary: true,
                l: 0.0,
                p: 0.0,
                sites: 0,
                coal: 0.0,
                price: d.p0,
                stock: [0.0; NG],
                dm: [0.0; NG],
                dr: [0.0; NG],
                dx: [0.0; NG],
                avg: Default::default(),
                pool: 0.0,
                bf: 0.0,
                zones: [usize::MAX; 2],
                p0: d.p0,
                net: [0.0; NG],
                mq: [0.0; NG],
                out: [0.0; NG],
                inn: [0.0; NG],
                ps0: [0.0; NG],
                has_ps0: false,
                ds_s: [0.0; NG],
            });
        }
        for e in EDGES.iter() {
            w.add_edge(e, false);
        }
        w.build_adj();

        // prix de départ
        for n in w.nodes.iter_mut().filter(|n| !n.boundary) {
            let base = [4.2, 1.24, 2.2, 3.1, if n.coal != 0.0 { 0.3 * n.coal } else { 0.8 }];
            for g in 0..NG {
                n.price[g] = base[g];
                n.avg[g] = vec![base[g]];
            }
        }
        // acteurs : marchands-fabricants, répartis selon la population des bourgs
        let mut used: Vec<String> = Vec::new();
        for ni in 0..w.n_int {
            let k = max(1.0, js_round(w.zones[w.nodes[ni].zones[0]].pop / 4000.0)) as usize;
            for _ in 0..k {
                let name = loop {
                    let s = SURN[(rng.next_f64() * SURN.len() as f64).floor() as usize];
                    let f = FORM[(rng.next_f64() * FORM.len() as f64).floor() as usize];
                    let nm = format!("{s} {f}").trim().to_string();
                    if !used.contains(&nm) {
                        used.push(nm.clone());
                        break nm;
                    }
                };
                let capital = js_round(1500.0 + rng.next_f64() * 4500.0);
                w.actors.push(Actor { id: w.actors.len(), name, home: ni, capital });
            }
        }
        for &(nid, rec, mods) in START_ESTS.iter() {
            let n = w.node_idx(nid);
            let a = w
                .actors
                .iter()
                .find(|a| a.home == n && !w.ests.iter().any(|e| e.owner == a.id))
                .or_else(|| w.actors.iter().find(|a| a.home == n))
                .map(|a| a.id)
                .expect("un acteur par bourg");
            w.new_est(a, n, rec, mods, -1);
        }
        // emploi de départ : agriculture et travail à domicile se partagent la main-d'œuvre libre
        for zi in 0..w.zones.len() {
            let md = w.mill_demand(zi, true);
            let (l, p) = (w.nodes[w.zones[zi].node].l, w.nodes[w.zones[zi].node].p);
            let act = w.par.act;
            let z = &mut w.zones[zi];
            let s = act * z.pop - md;
            if z.kind == 1 {
                z.flex[F_GRAIN] = min(s * 0.5, l * 0.3);
                z.flex[F_LAINE] = min(s * 0.2, p * 0.06);
            }
            z.flex[F_SERV] = s * if z.kind == 1 { 0.1 } else { 0.35 };
            let r = max(0.0, s - z.flex[F_GRAIN] - z.flex[F_LAINE] - z.flex[F_SERV]);
            z.flex[F_SPIN] = r * 0.4;
            z.flex[F_WEAVE] = r * 0.6;
            z.income = act * z.pop * 20.0 / 12.0;
        }
        // demande et stocks de départ cohérents avec l'emploi de départ
        for ni in 0..w.n_int {
            let [zt, zc] = w.nodes[ni].zones;
            let pop = w.zones[zt].pop + w.zones[zc].pop;
            let mut d = [0.0; NG];
            d[GRAIN] = pop / 12.0;
            d[DRAP] = pop / 12.0;
            d[CHARBON] = pop / HH / 12.0;
            for zi in [zt, zc] {
                let z = &w.zones[zi];
                d[LAINE] += z.flex[F_SPIN] * SPIN / 12.0;
                d[FILE] += z.flex[F_WEAVE] * WEAVE / 12.0;
            }
            for e in &w.ests {
                if e.node == ni && e.rec != MINE {
                    d[LAINE] += REC[e.rec].q * f64::from(e.modules) / 12.0;
                    d[CHARBON] += REC[e.rec].coal * f64::from(e.modules) / 12.0;
                }
            }
            let n = &mut w.nodes[ni];
            for g in 0..NG {
                n.dm[g] = d[g];
                n.dr[g] = d[g];
                n.stock[g] = d[g] * TSTOCK[g];
            }
        }
        // rodage : cinq ans où seuls les prix, les salaires et l'emploi s'ajustent
        w.warm = true;
        for i in 0..WARM {
            w.wm = i;
            w.step();
            w.m = 0;
        }
        // calibrage par inversion : l'attachement au lieu fait de la répartition de 1801 un équilibre
        let (mut a, mut b) = (0.0, 0.0);
        for z in &w.zones {
            a += z.rw_w * z.pop;
            b += z.pop;
        }
        w.rw0 = a / b;
        let rw0 = w.rw0;
        for z in w.zones.iter_mut() {
            z.am = rw0 - z.rw_w;
        }
        w.warm = false;
        w.hist.clear();
        w.events.clear();
        w.exports = [0.0; NG];
        w.imports = [0.0; NG];
        for z in w.zones.iter_mut() {
            z.acc_rw = 0.0;
            z.acc_gf = 0.0;
            z.acc_ff = 0.0;
            z.acc_n = 0.0;
            z.housing = max(z.housing, z.pop / HH * 1.02);
        }
        for e in w.ests.iter_mut() {
            e.profit.clear();
        }
        w
    }

    /// Une partie entière.
    pub fn run(par: Params) -> World {
        let mut w = World::new(par);
        for _ in 0..(w.par.years * 12) {
            w.step();
        }
        w
    }
}
