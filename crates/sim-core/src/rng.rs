//! Hasard à graine : le générateur mulberry32 de la maquette, au bit près.

#[derive(Clone, Debug)]
pub struct Rng {
    state: u32,
}

impl Rng {
    pub fn new(seed: u32) -> Self {
        Rng { state: seed }
    }

    /// Un nombre dans [0, 1).
    pub fn next_f64(&mut self) -> f64 {
        self.state = self.state.wrapping_add(0x6D2B_79F5);
        let mut t = self.state;
        t = (t ^ (t >> 15)).wrapping_mul(t | 1);
        t ^= t.wrapping_add((t ^ (t >> 7)).wrapping_mul(t | 61));
        f64::from(t ^ (t >> 14)) / 4_294_967_296.0
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn same_seed_same_sequence() {
        let mut a = Rng::new(42);
        let mut b = Rng::new(42);
        for _ in 0..1000 {
            assert_eq!(a.next_f64().to_bits(), b.next_f64().to_bits());
        }
    }

    #[test]
    fn matches_the_javascript_mockup() {
        // valeurs de rng(7936) dans prototypes/economie/sim.js (graine 1 : 1 × 7919 + 17)
        let mut r = Rng::new(7936);
        let v: Vec<f64> = (0..3).map(|_| r.next_f64()).collect();
        assert_eq!(v, JS_FIRST_THREE.to_vec());
    }

    // rempli d'après Node : voir crates/sim-core/tests/fixtures/README.md
    const JS_FIRST_THREE: [f64; 3] = include!("../tests/fixtures/rng_7936.txt");
}
