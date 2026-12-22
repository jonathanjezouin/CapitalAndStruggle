//! Simulation horaire de Halifax et de ses cinq villages.

use sim_core::halifax::World;

const SEMAINE: u64 = 24 * 7;

#[test]
fn meme_graine_meme_partie() {
    let (mut a, mut b) = (World::new(5), World::new(5));
    a.run_hours(4 * SEMAINE);
    b.run_hours(4 * SEMAINE);
    assert_eq!(a.weeks.len(), b.weeks.len());
    for (x, y) in a.weeks.iter().zip(&b.weeks) {
        for g in 0..4 {
            assert_eq!(x.price[g].to_bits(), y.price[g].to_bits());
            assert_eq!(x.vendu[g].to_bits(), y.vendu[g].to_bits());
        }
        assert_eq!(x.employed, y.employed);
    }
    assert_eq!(a.total_money().to_bits(), b.total_money().to_bits());
}

/// L'argent passe des foyers aux établissements et au dehors, sans se créer ni se perdre.
#[test]
fn argent_conserve() {
    let mut w = World::new(3);
    let m0 = w.total_money();
    for _ in 0..6 * 7 {
        w.run_hours(24);
        let m = w.total_money();
        assert!((m - m0).abs() < 1e-6 * m0, "argent {m0} devenu {m} le jour {}", w.day());
    }
}

/// Un an sans choc : les prix restent dans des bornes plausibles et presque personne n'a faim.
#[test]
fn une_annee_stable() {
    for seed in [1, 2] {
        let mut w = World::new(seed);
        w.run_hours(52 * SEMAINE);
        assert!(w.weeks.len() >= 51, "graine {seed} : {} semaines", w.weeks.len());
        let pop = w.weeks.last().unwrap().population;
        for wk in &w.weeks[4..] {
            let p = wk.price;
            assert!((0.2..0.8).contains(&p[0]), "graine {seed} : grain à {}", p[0]);
            assert!((0.1..0.4).contains(&p[1]), "graine {seed} : laine à {}", p[1]);
            assert!((3.0..8.0).contains(&p[2]), "graine {seed} : drap à {}", p[2]);
            assert!((0.3..2.5).contains(&p[3]), "graine {seed} : habits à {}", p[3]);
            assert!(wk.population == pop);
        }
        let faim = w.weeks.iter().map(|k| k.hungry).max().unwrap();
        assert!(faim < 50, "graine {seed} : jusqu'à {faim} foyers ont eu faim");
        assert!(w.weeks.last().unwrap().employed > 8000);
    }
}
