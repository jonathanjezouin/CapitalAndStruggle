//! Le moteur Rust donne les mêmes nombres que la maquette JavaScript (`prototypes/economie/sim.js`), au bit près.
//!
//! Les fixtures sont produites par Node avec `node crates/sim-core/tests/fixtures/generer.js` (voir le README du
//! dossier). Si l'on change le modèle, on change la maquette et le portage ensemble, puis on régénère.

use sim_core::economy::{Params, World};
use sim_core::math;

fn fixture(name: &str) -> String {
    let p = format!("{}/tests/fixtures/{name}", env!("CARGO_MANIFEST_DIR"));
    std::fs::read_to_string(&p).unwrap_or_else(|e| panic!("{p} : {e}"))
}

fn f(s: &str) -> f64 {
    f64::from_bits(s.parse().expect("bits"))
}

#[test]
fn math_comme_v8() {
    let mut n = 0;
    for l in fixture("math_v8.txt").lines().filter(|l| !l.starts_with('#')) {
        let v: Vec<&str> = l.split(' ').collect();
        let (x, y, want) = (f(v[1]), f(v[2]), f(v[3]));
        let got = match v[0] {
            "exp" => math::exp(x),
            "ln" => math::ln(x),
            "pow" => math::pow(x, y),
            _ => math::hypot(x, y),
        };
        assert_eq!(got.to_bits(), want.to_bits(), "{}({x}, {y}) : V8 {want}, Rust {got}", v[0]);
        n += 1;
    }
    assert!(n >= 800);
}

fn compare(name: &str, par: Params) {
    let w = World::run(par);
    let text = fixture(name);
    let rows: Vec<&str> = text.lines().filter(|l| !l.starts_with('#') && !l.starts_with('!')).collect();
    assert_eq!(rows.len(), w.hist.len(), "{name} : nombre de mois");
    let id = |s: &str| w.node_idx(s);
    let (leeds, halifax, bradford) = (id("leeds"), id("halifax"), id("bradford"));
    for (row, h) in rows.iter().zip(&w.hist) {
        let v: Vec<&str> = row.split(' ').collect();
        let m: i32 = v[0].parse().unwrap();
        assert_eq!(m, h.m);
        let pairs = [
            ("population", f(v[1]), h.t.pop),
            ("salaire réel moyen", f(v[2]), h.rw),
            ("grain à Leeds", f(v[3]), h.nodes[leeds].price[0]),
            ("drap à Halifax", f(v[4]), h.nodes[halifax].price[3]),
            ("loyer à Bradford", f(v[5]), h.nodes[bradford].rent_t),
        ];
        for (what, js, rs) in pairs {
            assert_eq!(rs.to_bits(), js.to_bits(), "{name}, mois {m}, {what} : maquette {js}, Rust {rs}");
        }
        let mods = [v[6], v[7], v[8]].map(|s| s.parse::<i32>().unwrap());
        assert_eq!(mods, [h.t.water, h.t.steam, h.t.mine], "{name}, mois {m} : modules eau, vapeur, mine");
    }
    let events: Vec<String> = text.lines().filter_map(|l| l.strip_prefix("! ")).map(String::from).collect();
    let ours: Vec<String> = w.events.iter().map(|e| format!("{} {}", e.m, e.t)).collect();
    assert_eq!(ours, events, "{name} : événements");
}

#[test]
fn partie_de_reference() {
    compare("partie_ref_1.txt", Params { seed: 1, years: 15, ..Params::default() });
}

#[test]
fn economie_fermee() {
    compare("partie_fermee_3.txt", Params { seed: 3, years: 15, open: false, ..Params::default() });
}

#[test]
fn canal_de_rochdale() {
    compare("partie_canal_2.txt", Params { seed: 2, years: 15, rochdale: true, ..Params::default() });
}
