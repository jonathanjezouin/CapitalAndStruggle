# Chantier 06 : un village vivant en voxels

- **Jalon** : J1
- **Statut** : terminé, arrêté par l'auteur avant les trajets animés (D54)
- **Branche** : `claude/focused-hypatia-o5mxt9`
- **Ouvert le** : 2027-01-01   · **Clos le** : 2027-01-01

## Objectif

Réunir le rendu en voxels et les éléments fonctionnels de base dans une petite scène : on sélectionne une pop, on lit sa fiche, on voit son trajet.

## Critère de fin

- [x] Une scène en voxels avec un village, un hameau paysan, une grande ferme et ses champs, une filature, un marché.
- [ ] Chaque pop a un logement et un travail ; elle fait le trajet par la route, matin et soir. *En partie : le trajet par la route est calculé et surligné, mais les pops ne marchent pas (voir « Pour reprendre »).*
- [x] Un clic sur une pop, un bâtiment ou une tuile ouvre sa fiche (gabarit de `objets.md` §10, maquette `prototypes/fiches`). Un deuxième clic remonte d'un niveau. Les liens de la fiche ouvrent l'objet cité.
- [x] Sélectionner une pop surligne son logement, son travail et son trajet ; sélectionner une ferme surligne ses champs.
- [x] La phrase « En clair » et les chiffres viennent de l'état simulé, jamais d'un texte écrit d'avance.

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
2. L'état : pops, lieux, champs, baux, prix, avec les règles de `prototypes/boucle/sim.js` (à simplifier). Test en ligne de commande : argent conservé, même graine même résultat, équilibre sur une dizaine d'années. *Fait le 2027-01-01, voir « L'état simulé ».*
3. Sélection, fiches, surlignages. *Fait le 2027-01-01, voir « La sélection et les fiches ». Retour de l'auteur : « tout bon ».*
4. Trajets animés. *Pas fait, voir « Pour reprendre ».*

## L'état simulé

*`prototypes/village/etat.js`, sans aucun dessin. Un tour = un mois. Les réglages sont réunis en tête du fichier (`REGLES`).*

- **Un mois, dans l'ordre** : produire, payer, consommer, exporter les vêtements, fixer les prix, récolter et revoir les baux (en août), décisions des patrons, décisions des pops.
- **Prix** : il dépend des mois d'avance en magasin. Magasin vide, c'est le prix de l'extérieur ; magasin plein, le prix est au plus bas. Il rattrape la moitié de l'écart chaque mois.
- **Salaires** : +2 % par mois tant qu'il manque une pop et que l'employeur garde 30 % de ce qu'elle lui rapporte ; −1 % par mois si sa marge est plus mince que cela, ou si d'autres pops attendent la place.
- **Places** : une place ferme après trois mois à perte ; elle rouvre dès qu'elle redevient rentable.
- **Pops** : elles comparent les salaires, trajet déduit. Il faut une place libre et 10 % de mieux pour partir ; plus l'écart est grand, plus le départ est probable ce mois-là.
- **Champs** : un bail sur cinq est remis en jeu chaque année, au meilleur loyer (D44).
- **Raisons** : chaque décision garde la sienne, en données (`pop.choix`, `lieu.acte`, `champ.bail`). Les phrases « En clair » en viennent.

**Résultat, sur dix parties de dix ans** : argent conservé, comptes justes, raisons toutes vraies, même graine même partie. Ni faim, ni chômage, ni ruine. Moyennes, avec le plus grand écart d'une année à l'autre :

- nourriture 28,9 £ (3 %), vêtements 4,0 £ (5 %) ;
- salaires : filature 53,2 £ (9 %), ferme 52,6 £ (11 %), marché 51,6 £ (7 %).

**Ce qu'on voit** : il manque toujours une pop. Le lieu complet baisse son salaire, celui qui manque de bras le monte, jusqu'à ce qu'une pop change, environ une fois par an (9 à 13 changements en dix ans, sur 200 parties).

**Solidité** (20 parties par essai) :

- Réglages voisins (seuil de départ de 5 à 20 %, hausse des salaires de 1 à 4 %, prix plus lents) : même équilibre.
- La part que les patrons veulent garder (30 %) fixe le niveau des salaires : 46 £ si elle est de 40 %, 61 £ si elle est de 20 %. Mais à 20 %, une maison bourgeoise finit ruinée dans 18 parties sur 20 ; à 25 %, aucune.
- Récoltes variant de 50 % au lieu de 10 % : l'équilibre tient, avec trois ou quatre mois de manque en dix ans pour tout le village.
- **La demande extérieure fait vivre le village.** Un quart de moins : les salaires de la filature tombent à 42 £, sans faim. **Moitié moins : il s'effondre.** Salaires divisés par deux, plus d'un mois sur quatre sans manger à sa faim, Maison Holt ruinée. Rien n'arrête la chute : une pop ne peut pas quitter la région (au frigo depuis le chantier 02).

**Écarts avec le modèle**, à revoir avant de porter quoi que ce soit dans le moteur :

- Le prix suit le niveau du stock, au lieu de monter ou baisser chaque mois comme dans `prototypes/boucle/sim.js` : avec dix pops, il restait collé à son plafond.
- Une cinquième dépense, le superflu : une pop garde une réserve, et dépense chaque mois un dixième de ce qui la dépasse en produits lointains (2 % pour les bourgeois). Sans cela, l'argent s'entasse : 940 £ par pop au bout de dix ans, au lieu de 160.
- Le village importe la moitié de sa nourriture : 370 tuiles de champs ne nourrissent pas dix pops dont deux bourgeoises. Le prix reste donc près de celui de l'extérieur, sauf après la récolte.
- Pas de mine, d'atelier, de chantier ni d'investissement : le charbon et les outils viennent de l'extérieur.
- Autant de logements que de pops, loyers fixes. La pop paysanne ne peut donc pas quitter sa terre.

**Reproduire** : `node prototypes/village/verifier.js` (3 s). Les courbes : ouvrir `prototypes/village/courbes.html` ; `?graine=2` ouvre une autre partie.

## La sélection et les fiches

*`prototypes/village/fiches.js` écrit les textes à partir de l'état, sans aucun dessin. `selection.js` pose les pops, les pastilles, les noms et les surlignages.*

- **Toucher** ouvre l'objet le plus précis sous le doigt : la pop (sa pastille ou ses silhouettes), sinon le lieu ou le champ, sinon la tuile. Toucher encore au même endroit remonte d'un niveau, jusqu'à la commune, puis revient au début.
- **Fiche** : le gabarit de D48, dans le même ordre pour tous. Un lien ouvre l'objet cité ; une flèche ramène à la fiche d'avant. En bas de l'écran sur téléphone, à droite sur ordinateur.
- **Surlignage** : trait épais pour l'objet (une pop : son logement, son travail et son trajet), trait fin pour ce qui en dépend (les champs d'une ferme, les biens d'une maison bourgeoise). Les bords en falaise d'une tuile sont en rouge.
- **Pastilles** : bleu pour une pop ouvrière, vert pour une paysanne, prune pour une bourgeoise, orange pour celle qu'on a choisie. De loin, celles d'une même tuile se regroupent, avec leur nombre. Couleurs validées par l'auteur (D53), et contrôlées pour les daltoniens.
- **Caméra** : un toucher la déplace juste assez pour que la fiche ne cache pas l'objet ; un lien y va, et recule s'il le faut pour le montrer en entier. On ne peut plus la faire sortir de la carte.
- **Temps** : « Mois suivant », ou lecture continue. La fiche ouverte se met à jour. Une pop se tient à son lieu de travail, puisque les trajets ne sont pas animés.
- **Phrase « En clair »** : elle vient des raisons gardées par l'état (`pop.choix`, `lieu.acte`, `champ.bail`), et de ce qui a bougé dans le mois.

**Contrôles** (`verifier.js`) : toutes les fiches, chaque mois, sur quatre parties de dix ans, dont deux en crise, soit 31 267 fiches.

- Aucun mot manquant ; chaque lien ouvre une fiche ; en remontant, on arrive toujours à la commune.
- Le reste affiché est la somme des lignes, et ce dont la caisse a bougé.
- La phrase d'un lieu de travail est vraie au moment où on la lit ; la fin de bail annoncée est la bonne.
- Une pop allume son logement, son travail et son trajet ; une ferme, tous ses champs.
- Lire une fiche ne change rien à l'état simulé (D12, D13).

Sept fautes glissées exprès dans le code ont toutes été attrapées.

**Essais de la page, hors dépôt** : vrais touchers sur téléphone et ordinateur, sans erreur ; cinq tailles d'écran de 360×640 à 1280×800, sans débordement ; 174 objets ouverts par lien à chaque taille, tous entiers à l'écran ; 2 500 glissements au hasard, carte jamais perdue.

**Reproduire** : ouvrir `prototypes/village/index.html` et toucher une pop. `node prototypes/village/verifier.js --phrases` contrôle, puis liste toutes les sortes de phrases rencontrées.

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

**Reproduire** : ouvrir `prototypes/village/index.html` dans un navigateur, avec une connexion (three.js vient d'un CDN). `node prototypes/village/verifier.js` contrôle aussi la carte : même carte à chaque calcul, composition, trajets par la route, bâtiments hors des routes.

## Découvertes

*Triées à la clôture : ce qui reste à faire est au frigo ou dans `questions.md` (Q13), le savoir-faire de rendu et de fiches dans `domaines/interface-rendu.md`.*

- La branche par défaut de GitHub était restée `ccr-1a5cd842-368mmv` (état du 8 décembre) : une nouvelle conversation partait de là, sans `CLAUDE.md` ni les docs récentes. **Réglé par l'auteur le 2027-01-01** : c'est `main`.
- Le sol fusionné laisse des fentes d'un pixel aux jointures des rectangles : on voit des points clairs qui scintillent. Les faces débordent donc de 5 cm.
- Les marches de relief de 50 cm dessinaient des traits sombres dans les champs, qu'on prenait pour des limites de parcelles. **Réglé** (D51) : jusqu'à 1 m entre deux cases, une marche prend la couleur et la lumière du sol ; au-delà, c'est une falaise, avec sa roche et son ombre. Vérifié aussi sur un relief d'essai cinq fois plus raide.
- Sans ces traits, rien ne montre plus une pente douce vue d'en haut. Sur une carte aux collines marquées, il faudra éclairer les pentes pour que le relief se lise.
- Un patron qui ne regarde que le salaire du mois embauche et renvoie la même pop en boucle. Il compare donc ce que rapporte la dernière pop embauchée, et attend trois mois de perte.
- Une raison notée au moment du choix devient fausse dès qu'une autre pop bouge (« c'est complet », alors qu'une place vient de se libérer). Les raisons sont donc écrites une fois que plus personne ne bouge.
- Les patrons décident avant les pops : une phrase tirée de la seule décision du patron est périmée à la fin du mois (« cherche une pop », alors qu'elle vient d'arriver). La fiche dit donc d'abord qui est parti ou arrivé, puis les places vraiment vides.
- Posée au hasard dans sa tuile, une pop disparaît souvent derrière un mur. On lui cherche un endroit dégagé, visible depuis le sud ; sa pastille reste visible de partout.
- Dans la fiche d'une maison bourgeoise, les « dépenses » comprennent ce qu'elle avance à sa filature ou à sa ferme. À nommer à part le jour où l'investissement existera.

## Pour reprendre : les trajets animés

- **Prêt** : `trajet(a, b)`, dans `carte.js`, donne les points du trajet d'une tuile à l'autre, sur l'axe des routes (contrôlé à moins de 50 cm près). `selection.js` pose déjà les dix silhouettes et la pastille de chaque pop : il reste à les faire avancer sur ces points.
- **Horloge prévue** : celle de `prototypes/vue-pops` (`SPDS`, `DEBUT`, `FIN`, `MARCHE`). Départ à 5 h 30, travail de 6 h à 19 h, retour ; repos le dimanche ; aux deux vitesses les plus hautes, une journée type. L'économie reste au mois, et la place des pops à l'écran n'y change rien (D12).
- **Groupe en marche** : cinq rangs de deux, 2,6 m entre les rangs, environ 1 m de part et d'autre de l'axe.
- **Aux champs** : la pop d'une ferme va au champ du moment, et une friche doit avoir l'air d'une friche.
- **Fluidité** : à remesurer sur le téléphone de l'auteur. Elle ne l'a pas été depuis l'ajout des pops, des noms et des surlignages.

## Bilan

*Retour de l'auteur (2027-01-01) : « tout bon ». Il arrête là cette première modélisation.*

- **Fait** : une commune de 547 tuiles à la vraie échelle, fluide sur un téléphone ; dix pops, trois employeurs et leurs champs, en équilibre sur dix ans ; une fiche pour chaque pop, lieu, champ et tuile, écrite à partir de l'état simulé, avec ses surlignages.
- **Pas fait** : les trajets animés, matin et soir.
- **Appris** : une commune entière en voxels tient sur un téléphone. Dix pops trouvent un équilibre avec des règles simples, mais elles vivent de la demande extérieure : divisée par deux, le village s'effondre. Garder la raison de chaque choix dans l'état suffit pour écrire la phrase « En clair », et permet de la contrôler automatiquement.
- **Vérifier** : `node prototypes/village/verifier.js` (3 s). **Voir** : `prototypes/village/index.html`, avec une connexion.
