//! L'état du monde et sa création : lieux, routes, bâtiments un par un, foyers, établissements.

use super::data::*;
use crate::math::{hypot, js_round};
use crate::rng::Rng;

#[derive(Clone, Copy, PartialEq, Eq, Debug)]
pub enum Kind {
    Maison,
    Ferme,
    Drapier,
    Tailleur,
    Boutique,
    Voiturier,
    Marche,
    Dehors,
}

impl Kind {
    pub fn label(self) -> &'static str {
        match self {
            Kind::Maison => "maison",
            Kind::Ferme => "ferme",
            Kind::Drapier => "drapier",
            Kind::Tailleur => "tailleur",
            Kind::Boutique => "boutique",
            Kind::Voiturier => "voiturier",
            Kind::Marche => "marché",
            Kind::Dehors => "dehors",
        }
    }
    /// Les établissements qui emploient, dans l'ordre de `JOBS_TOWN`.
    pub const JOBS: [Kind; 5] = [Kind::Ferme, Kind::Drapier, Kind::Tailleur, Kind::Boutique, Kind::Voiturier];
}

#[derive(Clone, Debug)]
pub struct Building {
    pub kind: Kind,
    pub place: usize,
    pub hamlet: String,
    pub x: f64,
    pub y: f64,
    pub name: String,
    /// le foyer propriétaire ; `None` : le domaine Savile, propriétaire absent
    pub owner: Option<usize>,
    pub logements: u32,
    pub postes: u32,
    /// postes que l'établissement veut pourvoir
    pub target: u32,
    pub employed: u32,
    pub stock: [f64; NG],
    /// caisse de l'établissement
    pub cash: f64,
    /// loyer d'un logement par semaine
    pub rent: f64,
    /// heures travaillées cette semaine (par poste occupé)
    pub hours_week: f64,
    /// fermes : heures-postes depuis la dernière moisson et depuis la dernière tonte
    pub hours_grain: f64,
    pub hours_laine: f64,
    pub made_week: [f64; NG],
    pub made_last: [f64; NG],
    pub sold_week: [f64; NG],
    pub sold_last: [f64; NG],
    /// boutiques : ce que les clients ont demandé, servi ou non
    pub asked_week: [f64; NG],
    /// boutiques : ventes moyennes par semaine
    pub sales_avg: [f64; NG],
    /// boutiques : prix payé au dernier marché
    pub buy_price: [f64; NG],
    /// comptes de la semaine passée : recettes, salaires, achats, transport
    pub acc: Accounts,
    pub acc_last: Accounts,
    /// la dernière décision, en une phrase
    pub note: String,
}

#[derive(Clone, Copy, Debug, Default)]
pub struct Accounts {
    pub sales: f64,
    pub wages: f64,
    pub purchases: f64,
    pub transport: f64,
    pub rents: f64,
    pub withdrawn: f64,
}

#[derive(Clone, Debug)]
pub struct Household {
    pub name: String,
    pub home: usize,
    pub members: u32,
    /// pour chaque travailleur du foyer : l'établissement qui l'emploie
    pub jobs: Vec<Option<usize>>,
    pub cash: f64,
    /// sacs de grain à la maison
    pub food: f64,
    /// usure des habits : on achète un habit quand elle dépasse 1
    pub wear: f64,
    /// ardoise à la boutique
    pub tab: f64,
    pub shop: usize,
    pub arrears: f64,
    pub hungry_days: u32,
    pub hungry_last: u32,
    pub relief_last: f64,
    pub earned_last: f64,
    /// établissements et maisons que le foyer possède
    pub owns: Vec<usize>,
}

impl Household {
    pub fn is_owner(&self) -> bool {
        !self.owns.is_empty()
    }
}

#[derive(Clone, Debug)]
pub struct Place {
    pub name: String,
    pub x: f64,
    pub y: f64,
    pub pop1801: u32,
    pub town: bool,
    pub wage: f64,
    pub vacancies: u32,
    pub seekers: u32,
    pub workers: u32,
    pub relief_last: f64,
    pub wage_note: String,
}

#[derive(Clone, Debug)]
pub struct Road {
    pub a: usize,
    pub b: usize,
    pub km: f64,
    /// trafic normal, en charrettes par jour
    pub normal: f64,
    pub today: f64,
    pub yesterday: f64,
    pub week: f64,
    pub week_last: f64,
}

impl Road {
    /// Coût relatif du transport sur cette route avec `carts` charrettes aujourd'hui.
    pub fn mult(&self, carts: f64) -> f64 {
        1.0 + CONGESTION * (carts / self.normal - 1.0).max(0.0)
    }
}

#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum Purpose {
    /// vers le marché, pour y être vendu
    ToMarket,
    /// vers le bâtiment du propriétaire des marchandises
    Home,
}

#[derive(Clone, Debug)]
pub struct Convoy {
    pub owner: usize,
    pub to: usize,
    pub path: Vec<(f64, f64)>,
    pub depart: u64,
    pub arrive: u64,
    pub cargo: [f64; NG],
    pub carts: u32,
    pub purpose: Purpose,
    pub fee: f64,
}

#[derive(Clone, Debug, Default)]
pub struct GoodResult {
    pub apport: f64,
    pub demande: f64,
    pub vendu: f64,
    pub prix: f64,
    pub var: f64,
    pub sellers: Vec<(usize, f64)>,
    pub buyers: Vec<(usize, f64, f64)>,
    pub reason: String,
}

#[derive(Clone, Debug)]
pub struct Market {
    pub building: usize,
    pub price: [f64; NG],
    /// marchandises apportées : (vendeur, quantités)
    pub lots: Vec<(usize, [f64; NG])>,
    /// achats à emporter à la fermeture : (acheteur, quantités)
    pub bought: Vec<(usize, [f64; NG])>,
    pub open: bool,
    pub last: Vec<GoodResult>,
    pub prev: Vec<GoodResult>,
}

#[derive(Clone, Debug, Default, serde::Serialize)]
pub struct Week {
    pub hour: u64,
    pub price: [f64; NG],
    pub apport: [f64; NG],
    pub demande: [f64; NG],
    pub vendu: [f64; NG],
    pub wage: Vec<f64>,
    pub employed: u32,
    pub seekers: u32,
    pub hungry: u32,
    pub relief: f64,
    pub exports: f64,
    pub imports: f64,
    pub money_local: f64,
    pub population: u32,
}

pub struct World {
    pub seed: u32,
    pub rng: Rng,
    pub hour: u64,
    pub places: Vec<Place>,
    pub roads: Vec<Road>,
    /// prochaine étape de route entre deux nœuds (7 nœuds : les lieux et le dehors)
    pub next_hop: [[usize; 7]; 7],
    pub buildings: Vec<Building>,
    pub households: Vec<Household>,
    pub convoys: Vec<Convoy>,
    pub market: Market,
    pub outside: usize,
    /// le compte du dehors : marchands extérieurs et domaine absent
    pub outside_cash: f64,
    /// volumes de référence des échanges avec le dehors, par semaine
    pub ref_import: [f64; NG],
    pub ref_export: [f64; NG],
    pub weeks: Vec<Week>,
    pub log: Vec<(u64, String)>,
    /// paires (logement, lieu de travail, nombre) pour dessiner les trajets à pied
    pub commutes: Vec<(usize, usize, u32)>,
    pub exports_week: f64,
    pub imports_week: f64,
    /// la moisson de l'année (1 = normale)
    pub harvest_factor: f64,
}

pub const NODES: usize = 7;
pub const OUTSIDE_NODE: usize = 6;

pub fn node_xy(n: usize) -> (f64, f64) {
    if n == OUTSIDE_NODE {
        OUTSIDE_XY
    } else {
        (PLACES[n].x, PLACES[n].y)
    }
}

impl World {
    pub fn new(seed: u32) -> World {
        let mut rng = Rng::new(seed.wrapping_mul(7919).wrapping_add(31));
        let mut r = move || rng.next_f64();

        // lieux et routes
        let places: Vec<Place> = PLACES
            .iter()
            .map(|p| Place {
                name: p.name.to_string(),
                x: p.x,
                y: p.y,
                pop1801: p.pop,
                town: p.town,
                wage: if p.town { WAGE_TOWN } else { WAGE_VILLAGE },
                vacancies: 0,
                seekers: 0,
                workers: 0,
                relief_last: 0.0,
                wage_note: String::new(),
            })
            .collect();
        let roads: Vec<Road> = ROADS
            .iter()
            .map(|&(a, b, normal)| {
                let (ax, ay) = node_xy(a);
                let (bx, by) = node_xy(b);
                let km = if b == OUTSIDE_NODE {
                    if a == 0 {
                        OUTSIDE_KM
                    } else {
                        OUTSIDE_KM - 3.0
                    }
                } else {
                    hypot(bx - ax, by - ay) * 1.25
                };
                Road { a, b, km, normal, today: 0.0, yesterday: 0.0, week: 0.0, week_last: 0.0 }
            })
            .collect();
        let next_hop = shortest_paths(&roads);

        let mut buildings: Vec<Building> = Vec::new();
        let mut households: Vec<Household> = Vec::new();
        let mut name_i = 0usize;
        let mut surname = |r: &mut dyn FnMut() -> f64| {
            name_i += 1;
            SURNAMES[((r() * SURNAMES.len() as f64) as usize + name_i * 7) % SURNAMES.len()]
        };

        for (pi, pd) in PLACES.iter().enumerate() {
            // les hameaux : des centres autour du lieu
            let hamlet_xy: Vec<(f64, f64)> = pd
                .hamlets
                .iter()
                .enumerate()
                .map(|(k, _)| {
                    if pd.town {
                        let a = k as f64 / pd.hamlets.len() as f64 * std::f64::consts::TAU + r() * 0.4;
                        let d = pd.spread * (0.25 + 0.55 * r());
                        (pd.x + d * a.cos(), pd.y + d * a.sin())
                    } else {
                        let a = k as f64 / pd.hamlets.len() as f64 * std::f64::consts::TAU + r() * 0.6;
                        let d = pd.spread * (0.35 + 0.55 * r());
                        (pd.x + d * a.cos(), pd.y + d * a.sin())
                    }
                })
                .collect();
            let first_b = buildings.len();
            let place_xy = |r: &mut dyn FnMut() -> f64, bs: &Vec<Building>| -> (usize, f64, f64) {
                let mut best = (0usize, pd.x, pd.y);
                for _try in 0..30 {
                    let h = (r() * pd.hamlets.len() as f64) as usize;
                    let (cx, cy) = hamlet_xy[h];
                    let rad = if pd.town { 0.28 } else { 0.32 };
                    let a = r() * std::f64::consts::TAU;
                    let d = rad * r().sqrt();
                    let (x, y) = (cx + d * a.cos(), cy + d * a.sin());
                    best = (h, x, y);
                    let ok = bs[first_b..].iter().all(|b| hypot(b.x - x, b.y - y) > 0.035);
                    if ok {
                        break;
                    }
                }
                best
            };

            // foyers de travailleurs (environ 88 % des foyers)
            let n_hh = js_round(pd.pop as f64 / 5.0) as usize;
            let n_workers_hh = js_round(n_hh as f64 * 0.88) as usize;
            let mut worker_hh: Vec<usize> = Vec::new();
            let mut total_workers = 0usize;
            for _ in 0..n_workers_hh {
                let members = 2 + (r() * 7.0) as u32;
                let workers = if members <= 3 {
                    1
                } else if members <= 6 {
                    2
                } else {
                    3
                };
                total_workers += workers;
                worker_hh.push(households.len());
                households.push(Household {
                    name: surname(&mut r).to_string(),
                    home: usize::MAX,
                    members,
                    jobs: vec![None; workers],
                    cash: 0.0,
                    food: members as f64 * 5.0 / 30.0,
                    wear: r() * members as f64 * 0.5,
                    tab: 0.0,
                    shop: usize::MAX,
                    arrears: 0.0,
                    hungry_days: 0,
                    hungry_last: 0,
                    relief_last: 0.0,
                    earned_last: 0.0,
                    owns: Vec::new(),
                });
            }

            // établissements, chacun avec son foyer propriétaire, qui habite sur place
            let shares = if pd.town { JOBS_TOWN } else { JOBS_VILLAGE };
            let mut owners_here: Vec<usize> = Vec::new();
            for (k, &kind) in Kind::JOBS.iter().enumerate() {
                let cap = js_round(total_workers as f64 * shares[k]) as u32;
                let mut made = 0u32;
                while made < cap {
                    let (lo, hi) = SIZE[k];
                    let size = (lo + (r() * (hi - lo + 1) as f64) as u32).min(cap - made).max(1);
                    made += size;
                    let fam = surname(&mut r);
                    let (h, x, y) = place_xy(&mut r, &buildings);
                    let owner = households.len();
                    let bi = buildings.len();
                    let members = 3 + (r() * 5.0) as u32;
                    households.push(Household {
                        name: fam.to_string(),
                        home: bi,
                        members,
                        jobs: Vec::new(),
                        cash: 25.0 + 40.0 * r(),
                        food: members as f64 * 7.0 / 30.0,
                        wear: r() * members as f64 * 0.5,
                        tab: 0.0,
                        shop: usize::MAX,
                        arrears: 0.0,
                        hungry_days: 0,
                        hungry_last: 0,
                        relief_last: 0.0,
                        earned_last: 0.0,
                        owns: vec![bi],
                    });
                    owners_here.push(owner);
                    let name = match kind {
                        Kind::Ferme => format!("Ferme {fam}"),
                        Kind::Drapier => format!("Atelier {fam}"),
                        Kind::Tailleur => format!("Tailleur {fam}"),
                        Kind::Boutique => format!("Boutique {fam}"),
                        _ => format!("Voituriers {fam}"),
                    };
                    buildings.push(new_building(kind, pi, pd.hamlets[h], x, y, name, Some(owner), 1, size, pd.town));
                }
            }

            // logements des foyers de travailleurs : rangées en ville, cottages au village
            let mut i = 0;
            while i < worker_hh.len() {
                let n = if pd.town { 4 + (r() * 9.0) as usize } else { 1 + (r() * 4.0) as usize }.min(worker_hh.len() - i);
                let (h, x, y) = place_xy(&mut r, &buildings);
                let owner = if r() < 0.35 { None } else { Some(owners_here[(r() * owners_here.len() as f64) as usize]) };
                let bi = buildings.len();
                let name = if pd.town {
                    format!("Rangée de {}", pd.hamlets[h])
                } else if n == 1 {
                    format!("Cottage de {}", pd.hamlets[h])
                } else {
                    format!("Cottages de {}", pd.hamlets[h])
                };
                buildings.push(new_building(Kind::Maison, pi, pd.hamlets[h], x, y, name, owner, n as u32, 0, pd.town));
                if let Some(o) = owner {
                    households[o].owns.push(bi);
                }
                for &hh in &worker_hh[i..i + n] {
                    households[hh].home = bi;
                }
                i += n;
            }
        }

        // le marché et le dehors
        let market_b = buildings.len();
        let mut mk = new_building(Kind::Marche, 0, "Halifax", 0.05, -0.05, "Piece Hall et marché".into(), None, 0, 0, true);
        mk.rent = 0.0;
        buildings.push(mk);
        let outside = buildings.len();
        let mut out =
            new_building(Kind::Dehors, OUTSIDE_NODE, OUTSIDE_NAME, OUTSIDE_XY.0, OUTSIDE_XY.1, OUTSIDE_NAME.into(), None, 0, 0, false);
        out.rent = 0.0;
        buildings.push(out);

        // chaque foyer fait ses courses à la boutique la plus proche de son lieu
        for hh in households.iter_mut() {
            let home = &buildings[hh.home];
            let mut best = (f64::MAX, usize::MAX);
            for (bi, b) in buildings.iter().enumerate() {
                if b.kind == Kind::Boutique && b.place == home.place {
                    let d = hypot(b.x - home.x, b.y - home.y);
                    if d < best.0 {
                        best = (d, bi);
                    }
                }
            }
            hh.shop = best.1;
        }

        // stocks et caisses de départ
        let wage_of = |b: &Building| if b.place >= PLACES.len() || PLACES[b.place].town { WAGE_TOWN } else { WAGE_VILLAGE };
        for b in buildings.iter_mut() {
            let p = b.postes as f64;
            let w = wage_of(b);
            match b.kind {
                Kind::Ferme => {
                    b.stock[GRAIN] = p * GRAIN_PAR_POSTE * 8.0 / 12.0;
                    b.stock[LAINE] = p * LAINE_PAR_POSTE * 5.5 / 12.0;
                    b.hours_grain = p * HEURES_SEMAINE * 18.0;
                    b.hours_laine = p * HEURES_SEMAINE * 29.0;
                    b.cash = p * w * 6.0;
                }
                Kind::Drapier => {
                    b.stock[LAINE] = p * PIECES_PAR_SEMAINE * LAINE_PAR_PIECE;
                    b.stock[DRAP] = p * PIECES_PAR_SEMAINE * 0.5;
                    b.sold_last[DRAP] = p * PIECES_PAR_SEMAINE;
                    b.cash = p * (w + PIECES_PAR_SEMAINE * LAINE_PAR_PIECE * PRICE0[LAINE]) * 4.0;
                }
                Kind::Tailleur => {
                    b.stock[DRAP] = p * HABITS_PAR_SEMAINE / HABITS_PAR_PIECE;
                    b.stock[HABITS] = p * HABITS_PAR_SEMAINE * 0.5;
                    b.sold_last[HABITS] = p * HABITS_PAR_SEMAINE;
                    b.cash = p * (w + HABITS_PAR_SEMAINE / HABITS_PAR_PIECE * PRICE0[DRAP]) * 4.0;
                }
                Kind::Voiturier => b.cash = p * w * 4.0,
                _ => {}
            }
        }
        for hh in households.iter_mut() {
            if !hh.is_owner() {
                let w = wage_of(&buildings[hh.home]);
                hh.cash = hh.jobs.len() as f64 * w * 1.5;
            }
            let s = hh.shop;
            buildings[s].sales_avg[GRAIN] += hh.members as f64 * 7.0 / 30.0;
            buildings[s].sales_avg[HABITS] += hh.members as f64 / 52.0;
        }
        for b in buildings.iter_mut() {
            if b.kind == Kind::Boutique {
                b.stock[GRAIN] = b.sales_avg[GRAIN] * 1.2;
                b.stock[HABITS] = b.sales_avg[HABITS] * 0.5;
                b.buy_price = PRICE0;
                b.cash = (b.sales_avg[GRAIN] * PRICE0[GRAIN] + b.sales_avg[HABITS] * PRICE0[HABITS]) * 2.0 + b.postes as f64 * 2.0;
            }
        }

        // volumes de référence avec le dehors : ce qui manque ou déborde au départ, par semaine
        let mut need = [0.0; NG];
        let mut made = [0.0; NG];
        for hh in &households {
            need[GRAIN] += hh.members as f64 * 7.0 / 30.0;
        }
        for b in &buildings {
            let p = b.postes as f64;
            match b.kind {
                Kind::Ferme => {
                    made[GRAIN] += p * GRAIN_PAR_POSTE / 52.0;
                    made[LAINE] += p * LAINE_PAR_POSTE / 52.0;
                }
                Kind::Drapier => {
                    need[LAINE] += p * PIECES_PAR_SEMAINE * LAINE_PAR_PIECE;
                    made[DRAP] += p * PIECES_PAR_SEMAINE;
                }
                Kind::Tailleur => need[DRAP] += p * HABITS_PAR_SEMAINE / HABITS_PAR_PIECE,
                _ => {}
            }
        }
        let ref_import = [(need[GRAIN] - made[GRAIN]).max(0.0), (need[LAINE] - made[LAINE]).max(0.0), 0.0, 0.0];
        let ref_export = [0.0, 0.0, (made[DRAP] - need[DRAP]).max(0.0), 0.0];

        let mut w = World {
            seed,
            rng: Rng::new(seed.wrapping_mul(104_729).wrapping_add(7)),
            hour: 0,
            places,
            roads,
            next_hop,
            buildings,
            households,
            convoys: Vec::new(),
            market: Market {
                building: market_b,
                price: PRICE0,
                lots: Vec::new(),
                bought: Vec::new(),
                open: false,
                last: Vec::new(),
                prev: Vec::new(),
            },
            outside,
            outside_cash: 0.0,
            ref_import,
            ref_export,
            weeks: Vec::new(),
            log: Vec::new(),
            commutes: Vec::new(),
            exports_week: 0.0,
            imports_week: 0.0,
            harvest_factor: 1.0,
        };
        for b in w.buildings.iter_mut() {
            b.target = b.postes;
        }
        w.labour_market(true);
        w
    }

    /// Le chemin d'un bâtiment à un autre : points à dessiner, et routes empruntées.
    pub fn route(&self, from: usize, to: usize) -> (Vec<(f64, f64)>, Vec<usize>, f64) {
        let a = &self.buildings[from];
        let b = &self.buildings[to];
        let (na, nb) = (a.place, b.place);
        let mut pts = vec![(a.x, a.y)];
        let mut roads = Vec::new();
        let mut km = 0.0;
        if na != OUTSIDE_NODE {
            pts.push(node_xy(na));
            km += hypot(a.x - PLACES[na].x, a.y - PLACES[na].y);
        }
        let mut n = na;
        while n != nb {
            let m = self.next_hop[n][nb];
            let ri = self.roads.iter().position(|r| (r.a == n && r.b == m) || (r.a == m && r.b == n)).unwrap();
            roads.push(ri);
            km += self.roads[ri].km;
            n = m;
            if n != OUTSIDE_NODE {
                pts.push(node_xy(n));
            }
        }
        if nb != OUTSIDE_NODE {
            km += hypot(b.x - PLACES[nb].x, b.y - PLACES[nb].y);
        }
        pts.push((b.x, b.y));
        pts.dedup();
        (pts, roads, km)
    }
}

#[allow(clippy::too_many_arguments)]
fn new_building(
    kind: Kind,
    place: usize,
    hamlet: &str,
    x: f64,
    y: f64,
    name: String,
    owner: Option<usize>,
    logements: u32,
    postes: u32,
    town: bool,
) -> Building {
    Building {
        kind,
        place,
        hamlet: hamlet.to_string(),
        x,
        y,
        name,
        owner,
        logements,
        postes,
        target: postes,
        employed: 0,
        stock: [0.0; NG],
        cash: 0.0,
        rent: if town { RENT_TOWN } else { RENT_VILLAGE },
        hours_week: 0.0,
        hours_grain: 0.0,
        hours_laine: 0.0,
        made_week: [0.0; NG],
        made_last: [0.0; NG],
        sold_week: [0.0; NG],
        sold_last: [0.0; NG],
        asked_week: [0.0; NG],
        sales_avg: [0.0; NG],
        buy_price: [0.0; NG],
        acc: Accounts::default(),
        acc_last: Accounts::default(),
        note: String::new(),
    }
}

/// Plus courts chemins sur le graphe des routes (Floyd–Warshall) : prochaine étape d'un nœud vers un autre.
fn shortest_paths(roads: &[Road]) -> [[usize; NODES]; NODES] {
    let mut d = [[f64::MAX; NODES]; NODES];
    let mut nx = [[usize::MAX; NODES]; NODES];
    for i in 0..NODES {
        d[i][i] = 0.0;
        nx[i][i] = i;
    }
    for r in roads {
        d[r.a][r.b] = r.km;
        d[r.b][r.a] = r.km;
        nx[r.a][r.b] = r.b;
        nx[r.b][r.a] = r.a;
    }
    for k in 0..NODES {
        for i in 0..NODES {
            for j in 0..NODES {
                if d[i][k] + d[k][j] < d[i][j] {
                    d[i][j] = d[i][k] + d[k][j];
                    nx[i][j] = nx[i][k];
                }
            }
        }
    }
    nx
}
