# Capital and Struggle

Simulation historique du capitalisme mondial, 1750–1950.

## Pilotage

- `docs/feuille-de-route.md` : jalons, chantiers du jalon en cours, chantier actif. **Commencer ici.**
- `docs/methode.md` : comment on travaille (jalons, chantiers, tri des nouveautés, revue de la semaine).
- `docs/interactions.md` : comment les domaines se parlent (grandeurs communes).
- `docs/domaines/` : une fiche de conception par domaine.
- `docs/decisions.md`, `docs/questions.md`, `docs/frigo.md`, `docs/journal.md` : ce qui est tranché, ce qui ne l'est pas, les idées au frais, le fil des revues.
- `docs/chantiers/` : une fiche par chantier (`modele.md` pour en créer une).
- `CLAUDE.md` : consignes pour les agents IA.

## Conception et maquettes

- `docs/conception.md` : document de conception initial.
- `docs/pistes/` : idées gardées au frais, une fiche par piste (par exemple `idees-et-techniques.md` : idées et techniques élaborées et diffusées par des personnes et des lieux).
- `docs/fondations.md` : document de départ (modèle spatial, acteurs, processus de croissance, pistes, choix techniques, feuille de route).
- `docs/economie-minimale.md` : premier modèle économique (West Riding du Yorkshire vers 1800, techniques fixes) : unités, population, production, marchés, transport, critères de réussite.
- `docs/temps-et-circulation.md` : le temps de jeu (pas d'une heure, vitesses de 1 à 5 heures par seconde, horloges, chaîne en trois étapes) et la circulation des marchandises (stocks dans les bâtiments, règle du prix au marché, coût et densité du transport).
- `docs/boucle-marchand.md` : la boucle de jeu du premier profil jouable, un marchand-fabricant de Halifax (1800–1815) : ce qu’il gère, ses verbes, ses écrans, la première maquette jouable. En attente : on construit d'abord le monde (`docs/halifax.md`).
- `docs/halifax.md` : la simulation horaire de Halifax et de ses cinq villages en 1800 (bâtiments, foyers, chaîne laine → drap → habits par le marché du samedi, salaires, transport, secours).
- `prototypes/halifax/index.html` : cette simulation dans le navigateur, heure par heure (pause, ×1 à ×5 = 1 à 5 heures par seconde), avec la carte, la halle, les fiches des bâtiments et des lieux. En ligne de commande : `cargo run --release -p sim-core --example halifax -- [graine] [années]`.
- `prototypes/economie/index.html` : maquette jouable de ce modèle dans le navigateur, avec carte, courbes, journal et banc d'essai des critères. Elle tourne sur le moteur Rust compilé en WebAssembly (`sim-wasm.js`, chargé par l'adaptateur `sim.js`, aussi utilisable avec Node) et s'ouvre directement depuis le disque.
- `crates/sim-core` : cœur de simulation en Rust, déterministe. Contient le moteur de l'économie minimale, seule référence du modèle ; `cargo test` vérifie les critères C1 à C8 sur quatre graines. Voir `docs/economie-minimale.md`, § 19.
- `crates/sim-wasm` : le même cœur compilé en WebAssembly pour les pages. Après une modification du moteur, relancer `scripts/build-wasm.sh`.
- `crates/sim-cli` : ligne de commande : `cargo run --release -p sim-cli -- run --seed 1` (historique en JSON) ou `-- criteria` (banc d'essai des critères).
- `prototypes/maquette-carte/index.html` : maquette jetable, rendu réaliste en WebGL 2 (paysage généré par shader à partir des données de la grille hexagonale de 1 km). Terrain fictif, règles factices.
- `prototypes/maquette-carte/v1-schematique.html` : première version, rendu schématique en Canvas 2D (gardée pour comparaison).
- `prototypes/vue-locale/index.html` : maquette de la vue locale (Kettleford, 1750–1850). Chaque maison, filature, entrepôt, arbre et champ est généré de façon déterministe à partir de la courbe de population de la ville, avec une année de construction et de démolition pour chacun.
- `prototypes/vue-parcellaire/index.html` : maquette du processus de croissance. Relief, chemins tracés sur les limites de champs, champs avec propriétaires ; la ville est lotie champ par champ selon le propriétaire et l’époque (1750–1850). Avec `?eco=halifax` (ou un autre bourg, menu « Moteur de la croissance »), elle pousse après 1800 au rythme des logements et des filatures du bourg simulé par la maquette économique.
- `prototypes/hameau/index.html` : maquette du « geste » de base. Un hameau fictif (Hollin Beck, environ 140 habitants) simulé minute par minute : des maisons, des habitants, des postes de travail, des marchandises qui sont des unités traçables (pierres de laine, pièces de drap). On voit l'atelier quitter la maison, de 1795 au tissage mécanique de 1830, resserré en dix semaines. Moteur jetable en JavaScript (`sim.js`).
