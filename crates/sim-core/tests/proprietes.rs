//! Propriétés du moteur qui ne dépendent pas de la maquette.

use sim_core::economy::{Params, World};

#[test]
fn meme_graine_meme_partie() {
    let par = Params { seed: 7, years: 6, ..Params::default() };
    let (a, b) = (World::run(par.clone()), World::run(par));
    for (x, y) in a.hist.iter().zip(&b.hist) {
        assert_eq!(x.t.pop.to_bits(), y.t.pop.to_bits());
        assert_eq!(x.rw.to_bits(), y.rw.to_bits());
    }
    assert_eq!(a.events.len(), b.events.len());
}

#[test]
fn autre_graine_autre_partie() {
    let a = World::run(Params { seed: 1, years: 5, ..Params::default() });
    let b = World::run(Params { seed: 2, years: 5, ..Params::default() });
    assert_ne!(a.hist.last().unwrap().t.pop.to_bits(), b.hist.last().unwrap().t.pop.to_bits());
}

/// En économie fermée, l'argent ne vient de nulle part et ne s'en va nulle part : il circule.
#[test]
fn economie_fermee_argent_conserve() {
    let mut w = World::new(Params { seed: 1, years: 15, open: false, ..Params::default() });
    let m0 = w.money();
    for _ in 0..15 * 12 {
        w.step();
        let m = w.money();
        assert!(((m - m0) / m0).abs() < 1e-9, "mois {} : {m0} → {m}", w.m);
    }
}

/// Économie fermée : la population tient (pas de famine qui la décime, pas d'explosion).
/// `gf` descend à 0,85 quand le grain est cher : c'est la ration réduite (pommes de terre) que prévoit le modèle,
/// pas une pénurie ; en dessous, il manque du grain au marché.
#[test]
fn economie_fermee_stable() {
    let w = World::run(Params { seed: 1, years: 15, open: false, ..Params::default() });
    let (p0, p1) = (w.hist[0].t.pop, w.hist.last().unwrap().t.pop);
    assert!((p1 / p0 - 1.0).abs() < 0.05, "population {p0} → {p1}");
    assert!(w.zones.iter().all(|z| z.gf > 0.75), "famine");
}
