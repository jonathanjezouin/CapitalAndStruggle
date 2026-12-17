# Capital and Struggle

Simulation historique du capitalisme mondial, 1750–1950.

- `docs/conception.md` : document de conception initial.
- `docs/fondations.md` : document de départ (modèle spatial, acteurs, processus de croissance, pistes, choix techniques, feuille de route).
- `docs/economie-minimale.md` : premier modèle économique (West Riding du Yorkshire vers 1800, techniques fixes) : unités, population, production, marchés, transport, critères de réussite.
- `prototypes/economie/index.html` : maquette jouable de ce modèle dans le navigateur (moteur dans `sim.js`, aussi exécutable avec Node), avec carte, courbes, journal et banc d'essai des critères.
- `crates/sim-core` : cœur de simulation en Rust, déterministe. Contient le moteur de l'économie minimale, porté depuis `prototypes/economie/sim.js` et identique à la maquette au bit près (`cargo test`). Voir `docs/economie-minimale.md`, § 19.
- `crates/sim-cli` : ligne de commande : `cargo run --release -p sim-cli -- run --seed 1` (historique en JSON) ou `-- criteria` (banc d'essai des critères).
- `prototypes/maquette-carte/index.html` : maquette jetable, rendu réaliste en WebGL 2 (paysage généré par shader à partir des données de la grille hexagonale de 1 km). Terrain fictif, règles factices.
- `prototypes/maquette-carte/v1-schematique.html` : première version, rendu schématique en Canvas 2D (gardée pour comparaison).
- `prototypes/vue-locale/index.html` : maquette de la vue locale (Kettleford, 1750–1850). Chaque maison, filature, entrepôt, arbre et champ est généré de façon déterministe à partir de la courbe de population de la ville, avec une année de construction et de démolition pour chacun.
- `prototypes/vue-parcellaire/index.html` : maquette du processus de croissance. Relief, chemins tracés sur les limites de champs, champs avec propriétaires ; la ville est lotie champ par champ selon le propriétaire et l’époque (1750–1850). Avec `?eco=halifax` (ou un autre bourg, menu « Moteur de la croissance »), elle pousse après 1800 au rythme des logements et des filatures du bourg simulé par la maquette économique.
