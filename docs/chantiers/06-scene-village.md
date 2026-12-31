# Chantier 06 : un village vivant en voxels

- **Jalon** : J1
- **Statut** : à cadrer (principe accepté par l'auteur le 2026-12-31 ; fiche à valider avant tout code)
- **Branche** :
- **Ouvert le** :   · **Clos le** :

## Objectif

Réunir le rendu en voxels et les éléments fonctionnels de base dans une petite scène : on sélectionne une pop, on lit sa fiche, on voit son trajet.

## Critère de fin

- [ ] Une scène en voxels avec un village, un hameau paysan, une grande ferme et ses champs, une filature, un marché.
- [ ] Chaque pop a un logement et un travail ; elle fait le trajet par la route, matin et soir.
- [ ] Un clic sur une pop, un bâtiment ou une tuile ouvre sa fiche (gabarit de `objets.md` §10, maquette `prototypes/fiches`). Un deuxième clic remonte d'un niveau. Les liens de la fiche ouvrent l'objet cité.
- [ ] Sélectionner une pop surligne son logement, son travail et son trajet ; sélectionner une ferme surligne ses champs.
- [ ] La phrase « En clair » et les chiffres viennent de l'état simulé, jamais d'un texte écrit d'avance.

## Hors sujet

- Naissances, morts, classes détaillées, lois, personnages, actions du joueur.
- Ville entière et performances à grande échelle.
- Réglage fin de l'économie : règles de `objets.md` §14, équilibres sur une dizaine d'années (D47).

## Plan

1. La scène : reprendre `prototypes/essai-styles` (`scene.js`, `voxels.js`). Attention à l'échelle : une pop de hameau cultive environ 70 tuiles, une de grande ferme environ 150. La scène compte donc plusieurs centaines de tuiles, contre quelques-unes dans l'essai : vérifier la fluidité dès cette étape.
2. L'état : pops, lieux, champs, baux, prix, avec les règles de `prototypes/boucle/sim.js` (à simplifier).
3. Sélection, fiches, surlignages.
4. Trajets animés.

## Découvertes

- …

## Bilan

