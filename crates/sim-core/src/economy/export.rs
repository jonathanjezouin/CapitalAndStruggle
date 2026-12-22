//! Export d'une partie en JSON, pour la ligne de commande et pour les pages web (WebAssembly).
//!
//! Les noms suivent ceux des pages : réglages en camelCase (`coalMult`, `rochdaleYear`…), prix et emplois en tableaux
//! dans l'ordre de `GOOD_IDS` et `SECTOR_IDS`.

use serde_json::{json, Value};

use super::data::{BOUNDARY, GOOD_IDS, GOOD_NAMES, NODES, REC, SECTOR_IDS};
use super::{criteria, World};

/// Les constantes dont les pages ont besoin : biens, recettes, bourgs.
pub fn constants() -> Value {
    json!({
        "goods": GOOD_IDS,
        "goodNames": GOOD_NAMES,
        "sectors": SECTOR_IDS,
        "rec": REC.iter().map(|r| json!({ "id": r.id, "nom": r.name, "postes": r.postes, "out": GOOD_IDS[r.out], "q": r.q,
            "inp": r.inp.map(|i| GOOD_IDS[i]), "coal": r.coal, "cap": r.cap, "build": r.build, "zone": r.zone, "rent": r.rent })).collect::<Vec<_>>(),
        "nodes": NODES.iter().map(|n| json!([n.id, n.name, n.x, n.y, n.pop_town, n.pop_country, n.l, n.p, n.sites, n.coal])).collect::<Vec<_>>(),
        "boundary": BOUNDARY.iter().map(|b| json!([b.id, b.name, b.x, b.y])).collect::<Vec<_>>(),
    })
}

/// Une partie jouée : réglages, carte, établissements, journal, historique mensuel et trafic annuel.
pub fn world(w: &World) -> Value {
    json!({
        "par": w.par,
        "nodes": w.nodes.iter().map(|n| json!({ "id": n.id, "name": n.name, "x": n.x, "y": n.y, "boundary": n.boundary,
            "coal": n.coal, "sites": n.sites })).collect::<Vec<_>>(),
        "edges": w.edges.iter().map(|e| json!({ "a": w.nodes[e.a].id, "b": w.nodes[e.b].id,
            "mode": match e.mode { super::data::Mode::Eau => "eau", super::data::Mode::Route => "route" }, "len": e.len, "project": e.project })).collect::<Vec<_>>(),
        "actors": w.actors.iter().map(|a| json!({ "name": a.name, "home": w.nodes[a.home].id, "capital": a.capital })).collect::<Vec<_>>(),
        "ests": w.ests.iter().map(|e| json!({ "id": e.id, "owner": w.actors[e.owner].name, "node": w.nodes[e.node].id, "rec": REC[e.rec].id,
            "modules": e.modules, "ready": e.ready, "start": e.start, "end": e.end, "prod": e.prod, "hist": e.hist })).collect::<Vec<_>>(),
        "events": w.events,
        "hist": w.hist,
        "years": w.years,
        "rw0": w.rw0,
    })
}

pub fn criteria_json(seed: u32, years: u32) -> Value {
    serde_json::to_value(criteria(seed, years)).expect("sérialisation")
}
