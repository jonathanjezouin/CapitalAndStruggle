//! Les critères de réussite du modèle (docs/economie-minimale.md, § 2), vérifiés sur quatre graines.
//! Un changement du modèle qui en casse un fait échouer ce test : on le voit tout de suite.

use sim_core::economy::{criteria, Criteria};

fn all() -> Vec<Criteria> {
    (1..=4).map(|s| criteria(s, 15)).collect()
}

#[test]
fn criteres_c1_a_c8() {
    for c in all() {
        let s = format!("{c:?}");
        // C1 : stabilité. Ouverte : prix réels calmes. Fermée : population tenue, pas de pénurie, oscillations amorties.
        assert!(c.vol_open < 5.0, "C1 ouverte {s}");
        assert!((c.pop_closed[1] / c.pop_closed[0] - 1.0).abs() < 0.05, "C1 population {s}");
        assert!(c.famine > 0.97, "C1 famine {s}");
        assert!(c.vol_closed < 10.0 && c.vol_closed < 0.5 * c.vol_closed_early, "C1 amortissement {s}");
        // C2 : décollage rapide puis ralentissement
        assert!(f64::from(c.growth_late) / 5.0 < 0.75 * f64::from(c.growth_early) / 4.0, "C2 {s}");
        // C3 : la fabrique ne remplace pas tout le travail à domicile en quinze ans
        assert!(c.share > 15.0 && c.share < 60.0, "C3 {s}");
        // C4 : l'eau dans les vallées, la vapeur sur le charbon
        assert!(c.water_valleys > 0.6 && c.steam_coal > 0.6, "C4 {s}");
        // C5 : loyers et construction suivent l'emploi
        assert!(c.rent_top > 1.5 * c.rent_bot && c.built_top > 2.0 * c.built_bot, "C5 {s}");
        // C6 : charbon cher, moins de vapeur
        assert!(f64::from(c.steam_coal_x3) < 0.7 * f64::from(c.steam_ref), "C6 {s}");
        // C7 : main-d'œuvre abondante, salaires plus bas, moins de mécanisation
        assert!(c.wage_lab < c.wage_ref && c.share_lab < c.share - 3.0, "C7 {s}");
        // C8 : le canal fait baisser le charbon au bout de la ligne et attire les fabriques
        assert!(c.heb_coal_canal < 0.8 * c.heb_coal_ref && c.mills_hh_canal > c.mills_hh_ref, "C8 {s}");
        // mauvaise récolte : le grain renchérit l'année même
        assert!(c.grain_harv[1] > c.grain_ref[1], "récolte {s}");
    }
}
