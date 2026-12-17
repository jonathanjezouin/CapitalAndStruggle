//! L'économie minimale du West Riding vers 1800.
//!
//! Porté à l'origine depuis la maquette JavaScript, ce moteur est désormais la seule référence : les pages
//! l'utilisent compilé en WebAssembly (`crates/sim-wasm`). Les choix du modèle sont expliqués dans
//! `docs/economie-minimale.md` ; les commentaires d'ici disent ce que fait chaque étape.

mod annual;
pub mod data;
pub mod export;
mod measure;
mod step;
mod world;

pub use measure::{criteria, Criteria};
pub use world::{Actor, Edge, Est, Event, Node, NodeRec, Pair, Params, Record, Totals, World, Zone};
