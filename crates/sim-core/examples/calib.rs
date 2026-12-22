//! Croissance 1801→1811 des bourgs (moyenne de quatre graines) comparée au recensement, et trajectoire sur 30 ans.
//! `cargo run --release --example calib`
use sim_core::economy::{Params, World};
fn main() {
    let census = [
        ("leeds", 17.0),
        ("bradford", 21.0),
        ("halifax", 3.0),
        ("hebden", f64::NAN),
        ("huddersfield", 33.0),
        ("holmfirth", f64::NAN),
        ("dewsbury", 11.0),
        ("wakefield", 6.0),
        ("barnsley", 39.0),
        ("pontefract", 12.0),
        ("keighley", 19.0),
        ("otley", 15.0),
    ];
    let ws: Vec<World> = (1..=4).map(|s| World::run(Params { seed: s, years: 30, ..Params::default() })).collect();
    let (mut err, mut k) = (0.0, 0.0);
    for (i, (id, c)) in census.iter().enumerate() {
        let gr =
            |a: usize, b: usize| ws.iter().map(|w| w.hist[b].nodes[i].pop_t / w.hist[a].nodes[i].pop_t - 1.0).sum::<f64>() / 4.0 * 100.0;
        let g = gr(11, 131);
        if !c.is_nan() {
            err += (g - c).abs();
            k += 1.0;
        }
        println!("{id:13} 1801-1811 {g:+5.0} % (recensement {c:+4.0} %)   1801-1829 {:+5.0} %", gr(11, 359));
    }
    let tot = |m: usize| ws.iter().map(|w| w.hist[m].t.pop).sum::<f64>();
    println!(
        "région 1801-1811 {:+.0} % (recensement +16 %) ; écart moyen par bourg {:.0} points",
        (tot(131) / tot(11) - 1.0) * 100.0,
        err / k
    );
}
