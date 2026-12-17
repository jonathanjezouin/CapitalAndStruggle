//! Cœur de simulation de Capital & Struggle.
//!
//! Sans affichage et déterministe : hasard à graine, aucun appel à l'horloge, itération dans un ordre stable,
//! fonctions mathématiques identiques à celles de V8 (module `math`). Même graine, même résultat, sur toutes les machines.
//!
//! Pour l'instant, le cœur contient l'économie minimale du West Riding vers 1800 (voir
//! `docs/economie-minimale.md`), portée depuis la maquette `prototypes/economie/sim.js`. Le portage suit la
//! maquette pas à pas, dans le même ordre de calcul, pour que les deux donnent les mêmes nombres.

// Le portage suit la maquette JavaScript ligne à ligne, boucles indexées comprises : c'est ce qui permet de la
// relire en parallèle.
#![allow(clippy::needless_range_loop)]

pub mod economy;
pub mod math;
pub mod rng;
