//! Les fonctions mathématiques donnent au bit près les résultats de V8 (le moteur JavaScript de Node 22) : c'est ce
//! qui rend une partie reproductible d'une machine à l'autre, et identique dans le navigateur (WebAssembly).

use sim_core::math;

fn f(s: &str) -> f64 {
    f64::from_bits(s.parse().expect("bits"))
}

#[test]
fn math_comme_v8() {
    let text = std::fs::read_to_string(format!("{}/tests/fixtures/math_v8.txt", env!("CARGO_MANIFEST_DIR"))).unwrap();
    let mut n = 0;
    for l in text.lines().filter(|l| !l.starts_with('#')) {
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
