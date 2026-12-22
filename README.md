# Capital and Struggle

Simulation historique du capitalisme mondial, 1750–1950.

- `docs/conception.md` : document de conception initial.
- `docs/fondations.md` : document de départ (modèle spatial, acteurs, processus de croissance, pistes, choix techniques, feuille de route).
- `prototypes/tuile-habitations/` : dix-neuf tuiles d’un hectare en relief. On ajoute des pops, on ouvre des routes, on change l’altitude, et la tuile passe du hameau au tissu dense.
- `prototypes/essai-styles/` : la même scène de sept tuiles en voxels 3D (three.js) et en 2D vue de dessus, pour choisir le style du jeu. `scene.js` contient la scène commune, `voxels.js` et `dessus.js` les deux rendus. Textures d’herbe, de terre et de culture reprises de `TheAgeOfCapital`.
- `docs/objets.md` : décisions sur les unités de base et les objets du jeu : tuile hexagonale d’un hectare (une altitude, des ruptures), parcelles faites de tuiles, routes et rivières de centre à centre, territoires, vraie Terre, propriété, pops de 100 habitants (la pop bourgeoise comme « maison »), personnages qui dirigent une pop, actes, sélection.
- `prototypes/maquette-carte/index.html` : maquette jetable, rendu réaliste en WebGL 2 (paysage généré par shader à partir des données de la grille hexagonale de 1 km). Terrain fictif, règles factices.
- `prototypes/maquette-carte/v1-schematique.html` : première version, rendu schématique en Canvas 2D (gardée pour comparaison).
- `prototypes/vue-locale/index.html` : maquette de la vue locale (Kettleford, 1750–1850). Chaque maison, filature, entrepôt, arbre et champ est généré de façon déterministe à partir de la courbe de population de la ville, avec une année de construction et de démolition pour chacun.
- `prototypes/vue-parcellaire/index.html` : maquette du processus de croissance. Relief, chemins tracés sur les limites de champs, champs avec propriétaires ; la ville est lotie champ par champ selon le propriétaire et l’époque (1750–1850).
- `prototypes/vue-flux/index.html` : maquette du niveau « cohortes et flux », posée sur la vue parcellaire. Des groupes d’ouvriers par maille de 200 m se répartissent entre les lieux de travail (salaire moins coût du trajet), leurs trajets et les charrettes chargent le réseau hérité des champs, et la congestion ralentit les tronçons. Trois rythmes : flux et affectation chaque mois, structure chaque année. Les points mobiles dessinent le flux et ne représentent aucune personne.
- `prototypes/vue-pops/index.html` : maquette des jetons, posée sur la vue parcellaire. Une pop = 100 personnes dont 40 actifs, logée dans un lotissement (autant de pops que de centaines d’habitants), employée dans une filature qui a un nombre de places. Chaque matin les pops marchent à leur travail, le soir elles rentrent. Chaque pop garde une mémoire de ses choix. Sélection d’une pop, d’une filature, d’un lotissement ou d’un chemin.
