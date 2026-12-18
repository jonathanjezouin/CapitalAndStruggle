//! Ce que la page lit : la carte (une fois), l'état de l'heure, la fiche d'un bâtiment, la halle, l'historique.

use super::data::*;
use super::world::*;
use serde_json::{json, Value};

const DAYS: [&str; 7] = ["lundi", "mardi", "mercredi", "jeudi", "vendredi", "samedi", "dimanche"];
const MONTHS: [&str; 12] =
    ["janvier", "février", "mars", "avril", "mai", "juin", "juillet", "août", "septembre", "octobre", "novembre", "décembre"];

/// Une somme en livres, écrite en livres, shillings et pence.
pub fn lsd(pounds: f64) -> String {
    let neg = pounds < 0.0;
    let d = (pounds.abs() * 240.0).round() as i64;
    let (l, s, p) = (d / 240, (d % 240) / 12, d % 12);
    let mut out = String::new();
    if l > 0 {
        out += &format!("{l} £");
        if s > 0 {
            out += &format!(" {s} s");
        }
    } else if s > 0 {
        out += &format!("{s} s");
        if p > 0 {
            out += &format!(" {p} d");
        }
    } else {
        out += &format!("{p} d");
    }
    if neg {
        format!("−{out}")
    } else {
        out
    }
}

fn r1(x: f64) -> f64 {
    (x * 10.0).round() / 10.0
}
fn r3(x: f64) -> f64 {
    (x * 1000.0).round() / 1000.0
}

impl World {
    pub fn date_text(&self) -> String {
        let (y, m, d) = self.date();
        let first = if d == 1 { "1er".to_string() } else { d.to_string() };
        format!("{} {first} {} {y}, {} h", DAYS[self.weekday() as usize], MONTHS[m as usize - 1], self.hod())
    }

    fn owner_name(&self, b: usize) -> String {
        match self.buildings[b].owner {
            Some(o) => format!("{} ({})", self.households[o].name, self.buildings[self.households[o].home].name),
            None => "le domaine Savile (propriétaire absent)".to_string(),
        }
    }

    fn bname(&self, b: usize) -> String {
        if b == self.outside {
            "Les marchands du dehors".to_string()
        } else {
            self.buildings[b].name.clone()
        }
    }

    /// La carte, une fois pour toutes.
    pub fn static_json(&self) -> Value {
        json!({
            "goods": (0..NG).map(|g| json!({"name": GOOD_NAMES[g], "one": UNIT_ONE[g], "many": UNIT_MANY[g], "note": UNIT_NOTE[g]})).collect::<Vec<_>>(),
            "places": self.places.iter().map(|p| json!({"name": p.name, "x": p.x, "y": p.y, "pop1801": p.pop1801, "town": p.town})).collect::<Vec<_>>(),
            "outside": {"name": OUTSIDE_NAME, "x": OUTSIDE_XY.0, "y": OUTSIDE_XY.1},
            "roads": self.roads.iter().map(|r| {
                let a = node_xy(r.a);
                let b = node_xy(r.b);
                json!({"a": r.a, "b": r.b, "km": r1(r.km), "normal": r.normal, "pts": [[a.0, a.1], [b.0, b.1]]})
            }).collect::<Vec<_>>(),
            "buildings": self.buildings.iter().map(|b| json!({
                "kind": b.kind.label(), "place": b.place, "x": r3(b.x), "y": r3(b.y), "name": b.name,
                "logements": b.logements, "postes": b.postes,
            })).collect::<Vec<_>>(),
            "market": self.market.building,
            "outsideBuilding": self.outside,
        })
    }

    /// L'état de l'heure : charrettes, routes, prix, chiffres de l'en-tête, journal.
    pub fn frame_json(&self) -> Value {
        let now = self.hour;
        let convoys: Vec<Value> = self
            .convoys
            .iter()
            .filter(|c| c.depart <= now + 1 && c.arrive > now)
            .map(|c| {
                let main = (0..NG).max_by(|&a, &b| (c.cargo[a] / CART_LOAD[a]).partial_cmp(&(c.cargo[b] / CART_LOAD[b])).unwrap()).unwrap();
                json!({
                    "pts": c.path.iter().map(|p| [r3(p.0), r3(p.1)]).collect::<Vec<_>>(),
                    "t0": c.depart, "t1": c.arrive, "carts": c.carts, "good": main,
                    "toMarket": c.purpose == Purpose::ToMarket, "owner": c.owner,
                })
            })
            .collect();
        let mut employed = 0;
        let mut seekers = 0;
        let mut hungry = 0;
        let mut pop = 0;
        for hh in &self.households {
            pop += hh.members;
            employed += hh.jobs.iter().filter(|j| j.is_some()).count();
            seekers += hh.jobs.iter().filter(|j| j.is_none()).count();
            if hh.hungry_last >= 2 {
                hungry += 1;
            }
        }
        json!({
            "hour": now, "date": self.date_text(), "weekday": self.weekday(), "h": self.hod(),
            "marketOpen": self.market.open,
            "convoys": convoys,
            "roads": self.roads.iter().map(|r| {
                let t = r.today.max(r.yesterday);
                json!({"today": r.today, "yesterday": r.yesterday, "week": r.week_last, "mult": r3(r.mult(t))})
            }).collect::<Vec<_>>(),
            "prices": self.market.price.iter().map(|&p| r3(p)).collect::<Vec<_>>(),
            "priceText": self.market.price.iter().map(|&p| lsd(p)).collect::<Vec<_>>(),
            "wages": self.places.iter().map(|p| r3(p.wage)).collect::<Vec<_>>(),
            "summary": {"population": pop, "employed": employed, "seekers": seekers, "hungry": hungry,
                        "relief": self.places.iter().map(|p| p.relief_last).sum::<f64>()},
            "log": self.log.iter().rev().take(14).map(|(h, s)| json!({"hour": h, "text": s})).collect::<Vec<_>>(),
            "weeks": self.weeks.len(),
        })
    }

    pub fn commutes_json(&self) -> Value {
        json!(self.commutes.iter().map(|&(a, b, n)| [a, b, n as usize]).collect::<Vec<_>>())
    }

    /// La fiche d'un bâtiment : ce qu'il est, qui l'habite, qui y travaille, ce qu'il contient, ses comptes.
    pub fn building_json(&self, id: usize) -> Value {
        let Some(b) = self.buildings.get(id) else { return json!(null) };
        if b.kind == Kind::Marche {
            return self.market_json();
        }
        let stock: Vec<Value> = (0..NG)
            .filter(|&g| b.stock[g] > 0.005 || b.made_last[g] > 0.0 || b.sold_last[g] > 0.0)
            .map(|g| {
                json!({"good": g, "stock": r1(b.stock[g]), "made": r1(b.made_last[g]), "sold": r1(b.sold_last[g]),
                       "unit": UNIT_MANY[g], "name": GOOD_NAMES[g]})
            })
            .collect();
        let residents: Vec<Value> = self
            .households
            .iter()
            .enumerate()
            .filter(|(_, h)| h.home == id)
            .map(|(_, h)| {
                json!({
                    "name": h.name, "members": h.members, "owner": h.is_owner(),
                    "jobs": h.jobs.iter().map(|j| j.map(|j| self.buildings[j].name.clone())).collect::<Vec<_>>(),
                    "cash": lsd(h.cash), "earned": lsd(h.earned_last), "food": r1(h.food), "wear": r1(h.wear),
                    "tab": lsd(h.tab), "tabRaw": r3(h.tab), "arrears": lsd(h.arrears), "arrearsRaw": r3(h.arrears),
                    "hungry": h.hungry_last, "relief": lsd(h.relief_last), "reliefRaw": r3(h.relief_last),
                })
            })
            .collect();
        let mut from: std::collections::BTreeMap<String, u32> = Default::default();
        for h in &self.households {
            for j in h.jobs.iter().flatten() {
                if *j == id {
                    *from.entry(self.buildings[h.home].hamlet.clone()).or_insert(0) += 1;
                }
            }
        }
        let a = b.acc_last;
        let place = if b.place < self.places.len() { self.places[b.place].name.clone() } else { OUTSIDE_NAME.to_string() };
        let shop_prices: Vec<Value> = if b.kind == Kind::Boutique {
            [GRAIN, HABITS]
                .iter()
                .map(|&g| {
                    let bp = if b.buy_price[g] > 0.0 { b.buy_price[g] } else { self.market.price[g] };
                    json!({"good": g, "name": GOOD_NAMES[g], "one": UNIT_ONE[g], "bought": lsd(bp), "counter": lsd(bp * (1.0 + SHOP_MARGIN)),
                           "weekly": r1(b.sales_avg[g])})
                })
                .collect()
        } else {
            Vec::new()
        };
        let tabs: f64 = self.households.iter().filter(|h| h.shop == id).map(|h| h.tab).sum();
        let customers = self.households.iter().filter(|h| h.shop == id).count();
        json!({
            "id": id, "kind": b.kind.label(), "name": b.name, "place": place, "hamlet": b.hamlet,
            "owner": self.owner_name(id), "logements": b.logements, "postes": b.postes, "employed": b.employed,
            "target": b.target, "wage": if b.postes > 0 { lsd(self.wage_of(id)) } else { String::new() },
            "rent": lsd(b.rent), "cash": lsd(b.cash), "stock": stock, "residents": residents,
            "workersFrom": from.into_iter().collect::<Vec<_>>(),
            "accounts": {"sales": lsd(a.sales), "wages": lsd(a.wages), "purchases": lsd(a.purchases), "transport": lsd(a.transport),
                         "rents": lsd(a.rents), "withdrawn": lsd(a.withdrawn), "salesRaw": a.sales, "costsRaw": a.wages + a.purchases + a.transport},
            "note": b.note, "shopPrices": shop_prices, "tabs": lsd(tabs), "customers": customers,
        })
    }

    /// La halle : prix affichés, et pour chaque bien le dernier marché (apport, demande, ventes), vendeurs et
    /// acheteurs, la phrase d'explication, et l'historique.
    pub fn market_json(&self) -> Value {
        let goods: Vec<Value> = (0..NG)
            .map(|g| {
                let r = self.market.last.get(g);
                let mut sellers: Vec<(usize, f64)> = r.map(|r| r.sellers.clone()).unwrap_or_default();
                sellers.sort_by(|a, b| b.1.partial_cmp(&a.1).unwrap());
                let mut buyers: Vec<(usize, f64, f64)> = r.map(|r| r.buyers.clone()).unwrap_or_default();
                buyers.sort_by(|a, b| b.1.partial_cmp(&a.1).unwrap());
                let ns = sellers.len();
                let nb = buyers.len();
                json!({
                    "good": g, "name": GOOD_NAMES[g], "one": UNIT_ONE[g], "many": UNIT_MANY[g], "note": UNIT_NOTE[g],
                    "price": lsd(self.market.price[g]), "priceRaw": r3(self.market.price[g]),
                    "last": r.map(|r| json!({
                        "apport": r1(r.apport), "demande": r1(r.demande), "vendu": r1(r.vendu), "prix": lsd(r.prix), "var": r3(r.var),
                        "reason": r.reason,
                    })),
                    "sellers": sellers.iter().take(8).map(|&(b, q)| json!([b, self.bname(b), r1(q)])).collect::<Vec<_>>(),
                    "sellersMore": ns.saturating_sub(8),
                    "buyers": buyers.iter().take(8).map(|&(b, q, got)| json!([b, self.bname(b), r1(q), r1(got)])).collect::<Vec<_>>(),
                    "buyersMore": nb.saturating_sub(8),
                    "hist": self.weeks.iter().rev().take(52).rev().map(|w| json!([r3(w.price[g]), r1(w.apport[g]), r1(w.demande[g])])).collect::<Vec<_>>(),
                })
            })
            .collect();
        let waiting: f64 = self.market.lots.iter().map(|l| l.1.iter().sum::<f64>()).sum();
        json!({
            "id": self.market.building, "kind": "marché", "name": "Piece Hall et marché", "open": self.market.open,
            "hours": format!("le samedi de {MARKET_OPEN} h à {MARKET_CLOSE} h"), "goods": goods, "waiting": waiting > 0.0,
            "rule": "À chaque marché, le prix bouge d'un cinquième de l'écart entre la demande et l'apport, sans dépasser 10 %.",
        })
    }

    /// La fiche d'un lieu : salaire, emploi, secours.
    pub fn place_json(&self, p: usize) -> Value {
        let Some(pl) = self.places.get(p) else { return json!(null) };
        let mut pop = 0;
        let mut hungry = 0;
        let mut arrears = 0;
        for h in &self.households {
            if self.buildings[h.home].place == p {
                pop += h.members;
                if h.hungry_last >= 2 {
                    hungry += 1;
                }
                if h.arrears > 0.01 {
                    arrears += 1;
                }
            }
        }
        json!({
            "name": pl.name, "pop1801": pl.pop1801, "population": pop, "wage": lsd(pl.wage), "wageNote": pl.wage_note,
            "vacancies": pl.vacancies, "seekers": pl.seekers, "relief": lsd(pl.relief_last), "hungry": hungry, "arrears": arrears,
            "buildings": self.buildings.iter().filter(|b| b.place == p).count(),
        })
    }

    pub fn history_json(&self) -> Value {
        json!(self.weeks)
    }
}
