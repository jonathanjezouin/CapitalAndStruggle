# Chantier 06 : un village vivant en voxels

- **Jalon** : J1
- **Statut** : en cours (plan validé par l'auteur le 2027-01-01)
- **Branche** : `claude/focused-hypatia-o5mxt9`
- **Ouvert le** : 2027-01-01   · **Clos le** :

## Objectif

Réunir le rendu en voxels et les éléments fonctionnels de base dans une petite scène : on sélectionne une pop, on lit sa fiche, on voit son trajet.

## Critère de fin

- [ ] Une scène en voxels avec un village, un hameau paysan, une grande ferme et ses champs, une filature, un marché.
- [ ] Chaque pop a un logement et un travail ; elle fait le trajet par la route, matin et soir.
- [ ] Un clic sur une pop, un bâtiment ou une tuile ouvre sa fiche (gabarit de `objets.md` §10, maquette `prototypes/fiches`). Un deuxième clic remonte d'un niveau. Les liens de la fiche ouvrent l'objet cité.
- [ ] Sélectionner une pop surligne son logement, son travail et son trajet ; sélectionner une ferme surligne ses champs.
- [ ] La phrase « En clair » et les chiffres viennent de l'état simulé, jamais d'un texte écrit d'avance.

## Retenu

*Validé par l'auteur le 2027-01-01 :*

- **Vraie échelle** (D50) : 547 tuiles (hexagone de rayon 13), 2,7 km de large. Le village y paraît petit ; la caméra s'ouvre donc sur lui.
- **Aspect d'une pop** (D49) : dix silhouettes à l'échelle, et une pastille au-dessus d'elles vue de loin. Sans pastille, une pop est à peine visible quand on cadre le village, et invisible au-delà.

*Composition de départ, montrée à l'auteur et réglable en cours de route :*

- **10 pops** : 7 ouvrières et 2 bourgeoises au village, 1 au hameau.
- **8 places pour les 7 pops ouvrières** : filature 5, grande ferme 2, marché 1. Une place de trop, pour que les patrons se disputent les bras et que les salaires bougent.
- **Champs** : 300 tuiles pour la grande ferme, 70 pour le hameau, en parcelles d'environ 9 tuiles. Haies entre parcelles seulement, pour que les hexagones ne se voient pas.
- **Horloge** : celle de `prototypes/vue-pops` (×1, un jour en 48 s ; ×5, un quart de seconde). L'économie avance au mois.
- **Sélection** : sur la route, mais aussi depuis le logement ou le travail (`objets.md` §14). La fiche d'un bâtiment liste donc ses pops.

## Hors sujet

- Naissances, morts, classes détaillées, lois, personnages, actions du joueur.
- Ville entière et performances à grande échelle.
- Réglage fin de l'économie : règles de `objets.md` §14, équilibres sur une dizaine d'années (D47).

## Plan

1. Le décor à la vraie échelle, avec caméra libre et compteur d'images par seconde, dans `prototypes/village/` (style de `prototypes/essai-styles`, sol fusionné, voir *Mesures*). **L'auteur l'essaie sur son ordinateur et son téléphone avant la suite.** *Fait le 2027-01-01 : « très fluide, même sur mon tél ».*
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

*Décor du 2027-01-01, `prototypes/village/`.*

- **Triangles par image** : de 0,2 à 0,9 million selon la vue (0,5 au village, 0,6 pour toute la scène). La scène est découpée en blocs de 256 m, dessinés seulement s'ils sont dans le champ, et les arbres ont quatre finesses selon la distance.
- **Préparation** : 1,5 s de calcul, par petits morceaux, du village vers les bords. La page reste utilisable pendant ce temps.
- **Ombres** : calculées seulement là où on regarde, et refaites au plus une fois sur une centaine d'images quand on se déplace.
- **Fluidité, mesurée par l'auteur sur son téléphone** (2027-01-01, puce PowerVR, écran 432×801 ×2,5), en images par seconde ; entre parenthèses, les 5 % d'images les plus lentes :

  | Détail | De près | Village | Toute la scène |
  |---|---|---|---|
  | Plein | 60 (37) | 61 (29) | 60 (19) |
  | Léger | 70 (43) | 59 (48) | 59 (48) |

  Préparation : 3,1 s. À refaire avec le bouton « Mesurer la fluidité ».

**Reproduire** : ouvrir `prototypes/village/index.html` dans un navigateur, avec une connexion (three.js vient d'un CDN). `node prototypes/village/verifier.js` contrôle la carte : même carte à chaque calcul, composition, trajets par la route, bâtiments hors des routes.

## Découvertes

- La branche par défaut de GitHub était restée `ccr-1a5cd842-368mmv` (état du 8 décembre) : une nouvelle conversation partait de là, sans `CLAUDE.md` ni les docs récentes. **Réglé par l'auteur le 2027-01-01** : c'est `main`.
- Le sol fusionné laisse des fentes d'un pixel aux jointures des rectangles : on voit des points clairs qui scintillent. Les faces débordent donc de 5 cm.
- Les marches de relief de 50 cm dessinaient des traits sombres dans les champs, qu'on prenait pour des limites de parcelles. **Réglé** (D51) : jusqu'à 1 m entre deux cases, une marche prend la couleur et la lumière du sol ; au-delà, c'est une falaise, avec sa roche et son ombre. Vérifié aussi sur un relief d'essai cinq fois plus raide.
- Sans ces traits, rien ne montre plus une pente douce vue d'en haut. Sur une carte aux collines marquées, il faudra éclairer les pentes pour que le relief se lise.

## Bilan

