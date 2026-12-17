//! L'économie minimale du West Riding vers 1800 : portage du moteur de `prototypes/economie/sim.js`.
//!
//! Le portage suit la maquette opération par opération, dans le même ordre, pour donner les mêmes nombres au bit
//! près (voir `tests/meme_resultat_que_la_maquette.rs`). Les choix du modèle sont expliqués dans
//! `docs/economie-minimale.md` ; les commentaires d'ici disent ce que fait chaque étape.

mod annual;
pub mod data;
mod measure;
mod step;
mod world;

pub use measure::{criteria, Criteria};
pub use world::{Actor, Edge, Est, Event, Node, NodeRec, Pair, Params, Record, Totals, World, Zone};
