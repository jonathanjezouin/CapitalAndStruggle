# Chantier 06 : un village vivant en voxels

- **Jalon** : J1
- **Statut** : à valider (principe accepté par l'auteur le 2026-12-31 ; plan précisé et proposé en ouverture de conversation, pas de code avant son accord)
- **Branche** : `claude/focused-hypatia-o5mxt9`
- **Ouvert le** :   · **Clos le** :

## Objectif

Réunir le rendu en voxels et les éléments fonctionnels de base dans une petite scène : on sélectionne une pop, on lit sa fiche, on voit son trajet.

## Critère de fin

- [ ] Une scène en voxels avec un village, un hameau paysan, une grande ferme et ses champs, une filature, un marché.
- [ ] Chaque pop a un logement et un travail ; elle fait le trajet par la route, matin et soir.
- [ ] Un clic sur une pop, un bâtiment ou une tuile ouvre sa fiche (gabarit de `objets.md` §10, maquette `prototypes/fiches`). Un deuxième clic remonte d'un niveau. Les liens de la fiche ouvrent l'objet cité.
- [ ] Sélectionner une pop surligne son logement, son travail et son trajet ; sélectionner une ferme surligne ses champs.
- [ ] La phrase « En clair » et les chiffres viennent de l'état simulé, jamais d'un texte écrit d'avance.

## Proposé, à valider par l'auteur

- **Vraie échelle** : 547 tuiles (hexagone de rayon 13), 2,7 km de large. Le village y paraît petit ; la caméra s'ouvre donc sur lui.
- **10 pops** : 7 ouvrières et 2 bourgeoises au village, 1 au hameau.
- **8 places pour les 7 pops ouvrières** : filature 5, grande ferme 2, marché 1. Une place de trop, pour que les patrons se disputent les bras et que les salaires bougent.
- **Champs** : 300 tuiles pour la grande ferme, 70 pour le hameau, en parcelles d'environ 9 tuiles. Haies entre parcelles seulement, pour que les hexagones ne se voient pas.
- **Aspect d'une pop** : dix silhouettes à l'échelle, et une pastille au-dessus d'elles vue de loin. Sans pastille, une pop est à peine visible quand on cadre le village, et invisible au-delà.
- **Horloge** : celle de `prototypes/vue-pops` (×1, un jour en 48 s ; ×5, un quart de seconde). L'économie avance au mois.
- **Sélection** : sur la route, mais aussi depuis le logement ou le travail (`objets.md` §14). La fiche d'un bâtiment liste donc ses pops.

## Hors sujet

- Naissances, morts, classes détaillées, lois, personnages, actions du joueur.
- Ville entière et performances à grande échelle.
- Réglage fin de l'économie : règles de `objets.md` §14, équilibres sur une dizaine d'années (D47).

## Plan

1. Le décor à la vraie échelle, avec caméra libre et compteur d'images par seconde, dans `prototypes/village/` (style de `prototypes/essai-styles`, sol fusionné, voir *Mesures*). **L'auteur l'essaie sur son ordinateur et son téléphone avant la suite.**
2. L'état : pops, lieux, champs, baux, prix, avec les règles de `prototypes/boucle/sim.js` (à simplifier). Test en ligne de commande : argent conservé, même graine même résultat, équilibre sur une dizaine d'années.
3. Sélection, fiches, surlignages.
4. Trajets animés.

## Mesures

*Essai jetable du 2026-12-31, hors dépôt, pour vérifier que la taille est tenable.*

- **Rendu actuel étendu tel quel** : environ 16 000 faces par tuile, soit près de 9 millions pour la scène. Trop lourd.
- **Sol fusionné** : on réunit en rectangles les cases voisines de même altitude, et on met les couleurs dans une image (une case, un pixel). 116 000 faces pour toute la scène, avec le même aspect.
- **Arbres** : environ 11 000, soit 370 000 à 890 000 faces selon la taille de leurs voxels (2 m ou 1,3 m). C'est le premier coût à réduire.
- **Total** : 2,2 millions de triangles par image, contre 0,95 million pour `train.html`.
- **Préparation de la scène** : environ 4 s. **Fluidité non mesurée** : pas de carte graphique dans l'environnement de l'agent.

## Découvertes

- La branche par défaut de GitHub est restée `ccr-1a5cd842-368mmv` (état du 8 décembre) : une nouvelle conversation part de là, sans `CLAUDE.md` ni les docs récentes, et non de `main`.

## Bilan

