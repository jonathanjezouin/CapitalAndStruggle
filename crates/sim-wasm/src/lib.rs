//! Le moteur en WebAssembly, sans outil intermédiaire : la page écrit ses réglages en JSON dans la mémoire du module,
//! appelle une fonction, et relit le résultat en JSON. Voir `prototypes/economie/sim.js`, qui fait ce travail.
//!
//! Construire : `scripts/build-wasm.sh` (compile et intègre le module dans `prototypes/economie/sim-wasm.js`).

use sim_core::economy::{export, Params, World};

static mut OUT: Vec<u8> = Vec::new();

fn put(v: serde_json::Value) -> usize {
    let s = v.to_string().into_bytes();
    let n = s.len();
    // SAFETY : WebAssembly sans fils d'exécution ; la page lit le résultat avant l'appel suivant.
    unsafe { OUT = s };
    n
}

/// Réserve `len` octets dans la mémoire du module, pour que la page y écrive ses réglages.
#[no_mangle]
pub extern "C" fn alloc(len: usize) -> *mut u8 {
    let mut v = Vec::<u8>::with_capacity(len);
    let p = v.as_mut_ptr();
    std::mem::forget(v);
    p
}

/// Rend la mémoire réservée par `alloc`.
///
/// # Safety
/// `p` et `len` viennent d'un appel à `alloc`.
#[no_mangle]
pub unsafe extern "C" fn dealloc(p: *mut u8, len: usize) {
    drop(Vec::from_raw_parts(p, 0, len));
}

/// Adresse du dernier résultat (sa longueur est rendue par la fonction appelée).
#[no_mangle]
pub extern "C" fn out_ptr() -> *const u8 {
    // SAFETY : voir `put`.
    unsafe { (*std::ptr::addr_of!(OUT)).as_ptr() }
}

fn read(p: *const u8, len: usize) -> &'static str {
    // SAFETY : la page a écrit `len` octets UTF-8 à l'adresse donnée par `alloc`.
    unsafe { std::str::from_utf8(std::slice::from_raw_parts(p, len)).unwrap_or("{}") }
}

/// Les constantes du modèle (biens, recettes, bourgs).
#[no_mangle]
pub extern "C" fn constants() -> usize {
    put(export::constants())
}

/// Joue une partie. Réglages en JSON (`{"seed":1,"years":15,"open":true,…}`), résultat en JSON.
#[no_mangle]
pub extern "C" fn run(p: *const u8, len: usize) -> usize {
    let par: Params = serde_json::from_str(read(p, len)).unwrap_or_default();
    put(export::world(&World::run(par)))
}

/// Le banc d'essai des critères.
#[no_mangle]
pub extern "C" fn criteria(seed: u32, years: u32) -> usize {
    put(export::criteria_json(seed, years))
}
