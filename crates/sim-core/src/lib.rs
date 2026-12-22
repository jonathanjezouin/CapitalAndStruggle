//! Cœur de simulation de Capital & Struggle.
//!
//! Sans affichage et déterministe : hasard à graine, aucun appel à l'horloge, itération dans un ordre stable,
//! fonctions mathématiques identiques à celles de V8 (module `math`). Même graine, même résultat, sur toutes les machines.
//!
//! Pour l'instant, le cœur contient l'économie minimale du West Riding vers 1800 (voir
//! `docs/economie-minimale.md`), portée depuis l'ancienne maquette JavaScript, qui a été retirée.

// Le portage a suivi la maquette JavaScript ligne à ligne, boucles indexées comprises.
#![allow(clippy::needless_range_loop)]

pub mod economy;
pub mod halifax;
pub mod math;
pub mod rng;
