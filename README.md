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

## L'application

- `app/` : **la V0.0.1** (chantier 07), la vallée du Gier en voxels, à l'échelle, sur le vrai relief. `python3 -m http.server -d app` pour l'ouvrir, `node app/verifier.mjs` pour vérifier la carte, `python3 app/outils/carte.py` puis `python3 app/outils/peuplement.py` pour la refaire.

## Le modèle actuel

- `docs/objets.md` : **le modèle de référence**. Tuile d’un hectare, parcelles, relief, réseau, territoires, propriété, pops, classes, personnages, actes, sélection, style visuel, questions ouvertes.
- `prototypes/essai-styles/` : **la référence visuelle**, en voxels (three.js). `index.html` compare la même scène en voxels et en 2D vue de dessus ; `train.html` montre un petit train sur sept tuiles (gare, ponts, tunnel, caméra libre). `scene.js` contient la scène, `voxels.js` le rendu retenu, `dessus.js` le rendu 2D écarté. Textures 2D reprises de `TheAgeOfCapital`.
- `prototypes/tuile-habitations/` : dix-neuf tuiles d’un hectare en relief. On ajoute des pops, on ouvre des routes, on change l’altitude, et la tuile passe du hameau au tissu dense.
- `prototypes/campagne/` : une commune d'environ 1 000 tuiles à l'échelle, avec ses hameaux, avant et après regroupement des terres.
- `prototypes/comptes/` : les comptes mensuels de la boucle de base (`python3 comptes.py`).
- `prototypes/boucle/` : simulation jetable de cette boucle, une ville et ses fermes, en courbes (`index.html` ; critères : `node criteres.js`).
- `prototypes/fiches/` : la fiche de sélection, avec le même gabarit pour une pop, un bâtiment et une tuile.
- `prototypes/village/` : **le chantier 06**, un village et sa campagne en voxels, à la vraie échelle (547 tuiles). On touche une pop, un bâtiment ou un champ pour lire sa fiche et voir ce qui s'y rattache (`index.html`) ; les trajets ne sont pas animés. Derrière, un état simulé au mois : dix pops, trois employeurs et leurs champs (`etat.js`, en courbes : `courbes.html`). Contrôles : `node verifier.js`.

## Vision et pistes

- `docs/conception.md` : document de conception initial.
- `docs/pistes/` : idées gardées au frais, une fiche par piste (par exemple `idees-et-techniques.md` : idées et techniques élaborées et diffusées par des personnes et des lieux).
- `docs/fondations.md` : document de départ (modèle spatial, acteurs, processus de croissance, pistes, choix techniques, feuille de route).

## Travaux antérieurs

*Mis de côté : ils ne suivent pas le modèle actuel. On peut y puiser, pas s’y référer.*

- `prototypes/maquette-carte/index.html` : maquette jetable, rendu réaliste en WebGL 2 (paysage généré par shader à partir des données de la grille hexagonale de 1 km). Terrain fictif, règles factices.
- `prototypes/maquette-carte/v1-schematique.html` : première version, rendu schématique en Canvas 2D (gardée pour comparaison).
- `prototypes/vue-locale/index.html` : maquette de la vue locale (Kettleford, 1750–1850). Chaque maison, filature, entrepôt, arbre et champ est généré de façon déterministe à partir de la courbe de population de la ville, avec une année de construction et de démolition pour chacun.
- `prototypes/vue-parcellaire/index.html` : maquette du processus de croissance. Relief, chemins tracés sur les limites de champs, champs avec propriétaires ; la ville est lotie champ par champ selon le propriétaire et l’époque (1750–1850). Avec `?eco=halifax` (ou un autre bourg, menu « Moteur de la croissance »), elle pousse après 1800 au rythme des logements et des filatures du bourg simulé par la maquette économique.
- `prototypes/vue-flux/index.html` : maquette du niveau « cohortes et flux », posée sur la vue parcellaire. Des groupes d’ouvriers par maille de 200 m se répartissent entre les lieux de travail (salaire moins coût du trajet), leurs trajets et les charrettes chargent le réseau hérité des champs, et la congestion ralentit les tronçons. Trois rythmes : flux et affectation chaque mois, structure chaque année. Les points mobiles dessinent le flux et ne représentent aucune personne.
- `prototypes/vue-pops/index.html` : maquette des jetons, posée sur la vue parcellaire. Une pop = 100 personnes dont 40 actifs, logée dans un lotissement (autant de pops que de centaines d’habitants), employée dans une filature qui a un nombre de places. Chaque matin les pops marchent à leur travail, le soir elles rentrent. Chaque pop garde une mémoire de ses choix. Sélection d’une pop, d’une filature, d’un lotissement ou d’un chemin.
- `docs/economie-minimale.md` : premier modèle économique (West Riding du Yorkshire vers 1800, techniques fixes) : unités, population, production, marchés, transport, critères de réussite.
- `docs/temps-et-circulation.md` : le temps de jeu (pas d'une heure, vitesses de 1 à 5 heures par seconde, horloges, chaîne en trois étapes) et la circulation des marchandises (stocks dans les bâtiments, règle du prix au marché, coût et densité du transport).
- `docs/boucle-marchand.md` : la boucle de jeu du premier profil jouable, un marchand-fabricant de Halifax (1800–1815) : ce qu’il gère, ses verbes, ses écrans, la première maquette jouable. En attente : on construit d'abord le monde (`docs/halifax.md`).
- `docs/halifax.md` : la simulation horaire de Halifax et de ses cinq villages en 1800 (bâtiments, foyers, chaîne laine → drap → habits par le marché du samedi, salaires, transport, secours).
- `prototypes/halifax/index.html` : cette simulation dans le navigateur, heure par heure (pause, ×1 à ×5 = 1 à 5 heures par seconde), avec la carte, la halle, les fiches des bâtiments et des lieux. En ligne de commande : `cargo run --release -p sim-core --example halifax -- [graine] [années]`.
- `prototypes/economie/index.html` : maquette jouable de ce modèle dans le navigateur, avec carte, courbes, journal et banc d'essai des critères. Elle tourne sur le moteur Rust compilé en WebAssembly (`sim-wasm.js`, chargé par l'adaptateur `sim.js`, aussi utilisable avec Node) et s'ouvre directement depuis le disque.
- `crates/sim-core` : cœur de simulation en Rust, déterministe. Contient le moteur de l'économie minimale, seule référence du modèle ; `cargo test` vérifie les critères C1 à C8 sur quatre graines. Voir `docs/economie-minimale.md`, § 19.
- `crates/sim-wasm` : le même cœur compilé en WebAssembly pour les pages. Après une modification du moteur, relancer `scripts/build-wasm.sh`.
- `crates/sim-cli` : ligne de commande : `cargo run --release -p sim-cli -- run --seed 1` (historique en JSON) ou `-- criteria` (banc d'essai des critères).
