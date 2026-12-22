//! Halifax et cinq villages, heure par heure.
//!
//! Chaque bâtiment est simulé un par un, avec ses habitants, ses postes, ses stocks et son propriétaire. Les
//! marchandises sont toujours quelque part : dans un bâtiment ou dans une charrette. Elles passent par le marché
//! du samedi, où le prix bouge d'un cinquième de l'écart entre la demande et l'apport. Voir
//! `docs/temps-et-circulation.md` et `docs/halifax.md`.

pub mod data;
pub mod export;
mod sim;
mod world;

pub use sim::{date_of, day_of};
pub use world::*;
