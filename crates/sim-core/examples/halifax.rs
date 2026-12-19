//! Fait tourner Halifax quelques années et écrit une ligne par mois : prix, salaires, emploi, faim, secours.
//! `cargo run --release -p sim-core --example halifax -- [graine] [années]`
use sim_core::halifax::{data::*, World};
fn main() {
    let a: Vec<String> = std::env::args().collect();
    let seed = a.get(1).and_then(|s| s.parse().ok()).unwrap_or(1);
    let years: u64 = a.get(2).and_then(|s| s.parse().ok()).unwrap_or(3);
    let mut w = World::new(seed);
    let m0 = w.total_money();
    println!("{} foyers, {} bâtiments, argent {:.0}", w.households.len(), w.buildings.len(), m0);
    w.run_hours(years * 365 * 24);
    for (i, wk) in w.weeks.iter().enumerate() {
        if i % 4 != 0 {
            continue;
        }
        println!(
            "s{:3} grain {:.3} laine {:.3} drap {:.2} habits {:.3} | A/D drap {:5.0}/{:5.0} laine {:6.0}/{:6.0} grain {:5.0}/{:5.0} | sal {:.3} {:.3} | emp {} cherch {} faim {} secours {:.0} | exp {:.0} imp {:.0} | local {:.0}",
            i, wk.price[GRAIN], wk.price[LAINE], wk.price[DRAP], wk.price[HABITS], wk.apport[DRAP], wk.demande[DRAP],
            wk.apport[LAINE], wk.demande[LAINE], wk.apport[GRAIN], wk.demande[GRAIN], wk.wage[0], wk.wage[1], wk.employed, wk.seekers,
            wk.hungry, wk.relief, wk.exports, wk.imports, wk.money_local
        );
    }
    let mut by = std::collections::BTreeMap::<String, (u32, u32)>::new();
    for h in &w.households {
        let emp = h.jobs.iter().filter(|j| j.is_some()).count();
        let key = format!(
            "{} {} trav {} emp {}",
            w.places[w.buildings[h.home].place].name,
            if h.is_owner() { "proprio" } else { "ouvrier" },
            h.jobs.len(),
            emp
        );
        let e = by.entry(key).or_insert((0, 0));
        e.0 += 1;
        if h.hungry_last >= 2 {
            e.1 += 1;
        }
    }
    for (k, (n, f)) in by {
        if f > 0 {
            println!("faim : {k} : {f}/{n}");
        }
    }
    for (pi, pl) in w.places.iter().enumerate() {
        let shops: Vec<_> = w.buildings.iter().filter(|b| b.place == pi && b.kind == sim_core::halifax::Kind::Boutique).collect();
        let tabs: f64 = w.households.iter().filter(|h| w.buildings[h.home].place == pi).map(|h| h.tab).sum();
        let cash: f64 = w.households.iter().filter(|h| w.buildings[h.home].place == pi && !h.is_owner()).map(|h| h.cash).sum();
        println!("{} sal {:.3} vac {} cherch {} boutiques {} caisse {:.0} grain {:.0} ventes {:.0} | ardoises {:.0} caisse ouvriers {:.0} secours {:.0}",
            pl.name, pl.wage, pl.vacancies, pl.seekers, shops.len(), shops.iter().map(|b| b.cash).sum::<f64>(),
            shops.iter().map(|b| b.stock[GRAIN]).sum::<f64>(), shops.iter().map(|b| b.sales_avg[GRAIN]).sum::<f64>(), tabs, cash, pl.relief_last);
    }
    let mut agg = std::collections::BTreeMap::<String, [f64; 9]>::new();
    for b in &w.buildings {
        if b.postes == 0 {
            continue;
        }
        let e = agg
            .entry(format!("{:10} {:9}", w.places.get(b.place).map_or("dehors", |p| p.name.as_str()), b.kind.label()))
            .or_insert([0.0; 9]);
        e[0] += 1.0;
        e[1] += b.postes as f64;
        e[2] += b.employed as f64;
        e[3] += b.cash;
        e[4] += b.acc_last.sales;
        e[5] += b.acc_last.wages;
        e[6] += b.acc_last.purchases;
        e[7] += b.acc_last.transport;
        e[8] += b.target as f64;
    }
    for (k, e) in agg {
        println!(
            "{k} n {:4} postes {:5} cible {:5} emp {:5} caisse {:7.0} ventes {:6.0} salaires {:6.0} achats {:6.0} transport {:5.0}",
            e[0], e[1], e[8], e[2], e[3], e[4], e[5], e[6], e[7]
        );
    }
    let mut shown = 0;
    for h in &w.households {
        if h.hungry_last >= 2 && w.buildings[h.home].place == 2 && shown < 6 {
            shown += 1;
            let sh = &w.buildings[h.shop];
            println!("affamé {} membres {} owner {} cash {:.2} food {:.2} tab {:.2} | boutique {} stock {:.1} asked_avg {:.1} cash {:.1} buy {:.3} sold_last {:.1}",
                h.name, h.members, h.is_owner(), h.cash, h.food, h.tab, sh.name, sh.stock[GRAIN], sh.sales_avg[GRAIN], sh.cash, sh.buy_price[GRAIN], sh.sold_last[GRAIN]);
        }
    }
    println!("argent : {:.6} → {:.6}", m0, w.total_money());
    for (h, s) in w.log.iter().rev().take(10) {
        println!("{h} {s}");
    }
}
