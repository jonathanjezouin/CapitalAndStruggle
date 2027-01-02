# Chantier 07 : l'application V0.0.1, la vallée du Gier en 1800

- **Jalon** : J1 (première pierre de J4, l'échelle régionale)
- **Statut** : en cours ; étape 1 validée, étape 2 prête, à l'essai chez l'auteur
- **Branche** : `claude/determined-bell-bobtw5`
- **Ouvert le** : 2027-01-01   · **Clos le** :

## Objectif

Réunir le village vivant (chantier 06) et la circulation des marchandises (`objets.md` §14.2) sur un vrai morceau de France : 21 × 15 km, de Rive-de-Gier à Givors, de 1800 à 1810. Première version de l'application, et premier calibrage des échelles.

## Critère de fin

- [ ] L'application s'ouvre sur ordinateur et affiche « V0.0.1 ». On passe de la vue de toute la vallée à une rue, sans changer d'écran.
- [ ] Le relief, les cours d'eau, les falaises et la place des bourgs sont les vrais.
- [ ] Nourriture, laine, vêtements et charbon circulent : on touche un stock, un chargement ou une voie, et la fiche dit à qui c'est, d'où ça vient et ce que coûte le trajet.
- [ ] Le charbon de Rive-de-Gier choisit entre chemin et canal d'après le coût. Sans canal, il coûte plus cher à Givors : un essai le montre.
- [ ] Sur dix ans et dix graines : argent et marchandises conservés, même graine même partie, ni famine générale ni ruine générale.
- [ ] La part de nourriture, de laine et de vêtements venue de l'extérieur est mesurée et affichée. Cible : moins d'un quart pour la nourriture.
- [ ] Fluidité mesurée par l'auteur : 60 images par seconde sur son ordinateur ; sur son téléphone, utilisable.

## Le cadre

- **Étendue** : latitude 45,48 à 45,615, longitude 4,53 à 4,80, soit environ 36 300 tuiles (67 fois le village du chantier 06). Dimensions en tête de fichier, pour pouvoir agrandir vers Lyon et Saint-Étienne.
- **Sols** : 18 000 tuiles labourables (pente d'au plus 15 m d'une tuile à l'autre), 11 000 de prairies (15 à 25 m), le reste en bois, landes et eau. Mesures : `prototypes/region`.
- **Marchés extérieurs** : trois, là où les voies sortent du cadre. Lyon (Rhône et route, au nord), le Rhône au sud, Saint-Chamond et Saint-Étienne (route, au sud-ouest). Ce sont des entrepôts au bord de la carte (§14.2).
- **Voies** : le canal de Givors à Rive-de-Gier, le Rhône, la route de la vallée, des chemins entre bourgs. Les tracés suivent le relief ; ceux de 1800 sont à vérifier au cas par cas.

## Population de départ

*Estimation, environ 250 pops. Connus : Rive-de-Gier 4 263 habitants en 1800, Givors 3 235, Échalas 832 (modèles de données de Wikipédia). Les autres communes sont à relever à l'étape 2.*

| Activité | Pops | D'où vient le chiffre |
|---|---|---|
| Hameaux paysans | 130 | 70 tuiles chacun, soit 9 100 tuiles |
| Grandes fermes | 24 | 150 tuiles par pop, soit 3 600 tuiles |
| Mines | 31 | 11 pour chauffer le cadre, 20 pour l'extérieur |
| Ateliers de vêtements | 27 | 325 parts par mois, à 12 par pop |
| Transport | 16 | 10 chargements de charbon par jour jusqu'à Givors, par le canal |
| Entrepôts | 5 | à régler |
| Maisons bourgeoises | 15 | 6 % |

- **Nourriture** : ces fermes produisent 267 rations par jour pour 265 consommées, sur 12 700 tuiles ; il reste 5 300 tuiles labourables de marge. Avec des rendements plus prudents (85 tuiles par pop nourrie au lieu de 50), le cadre nourrirait environ 210 pops : **la marge est mince**.
- **Pas de filature** : en 1800, les vêtements viennent d'ateliers. La filature du chantier 06 ne sert pas ici.

## Les règles nouvelles

- **Cours d'eau** (D78) : comme les routes, de centre en centre, avec un type.

  | Type | Largeur dessinée | Trafic | Sa tuile |
  |---|---|---|---|
  | Fleuve (Rhône) | la tuile entière | le plus fort | rien ne s'y bâtit, pont pour franchir |
  | Rivière (Gier) | 15 à 40 m | aucun pour l'instant | utilisable |
  | Ruisseau | 5 m | aucun | utilisable |
  | Canal | 18 m | 100 trajets par jour (D66) | utilisable, quais sur ses bords |

  La Saône, hors du cadre, sera un fleuve. Le coût du fleuve est celui du canal au départ ; la différence entre descente et remontée attendra.
- **Une seule voie par lien entre deux tuiles** (D83) : le Gier est rivière en amont de Rive-de-Gier, canal en aval ; la route passe sur des tuiles voisines et croise l'eau par des ponts (D84).
- **Pente** : le transport coûte plus cher quand ça monte (accord de l'auteur, valeur à régler). Départ proposé : +10 % par mètre d'écart au-delà de 5 m entre deux tuiles, plafonné à trois fois le prix.
- **Laine** (D79) : les tuiles de prairie, louées par les fermes et les hameaux comme les champs (D44), donnent de la laine une fois par an, à la tonte, sans pop en plus. Un atelier consomme 1 laine pour 1 vêtement. Départ : 7 par tuile et par an, soit environ deux tiers du besoin ; le reste vient de l'extérieur. Ordre de grandeur de mémoire, à régler.

## Hors sujet

- Lyon et Saint-Étienne simulés, rail, construction de voies, nouveaux bâtiments.
- Naissances, maladies, classes détaillées, lois, personnages, actions du joueur.
- Navigation sur les rivières, sens du courant.
- **Trajets animés** : pour la V0.0.2 (D81). Ici, les stocks, la charge des voies et les chargements se lisent dans les fiches et sur un calque.

## Choix techniques

- **Nouveau dossier `app/`.** Les prototypes restent jetables ; on reprend leurs idées (sol fusionné, blocs, gabarit de fiche), pas leur code tel quel.
- **Simulation en Rust, compilée pour le navigateur** (D14) ; **rendu en voxels avec three.js** (D32). L'ancien moteur (`crates/sim-core`) ne suit pas le modèle actuel : nouvelle brique à côté, sans y toucher.
- **La carte est un fichier préparé une fois** à partir du relief réel, versé au dépôt. L'application ne télécharge rien d'autre.
- **Trois distances de vue** : de loin, des tuiles colorées ; à moyenne distance, sol et masses bâties ; de près, les voxels du chantier 06.

## Plan

*Chaque étape se termine par un essai de l'auteur ; on ne passe à la suivante qu'après son accord.*

1. **La vallée vide** : relief, falaises, cours d'eau, bois, caméra de la vallée à la rue, version affichée, mesure de fluidité. *C'est le plus grand risque : 67 fois la taille du village.*
2. **Le peuplement** : bourgs à leur vraie place, hameaux, fermes et leurs champs, prairies, mines, ateliers, routes et canal. Essai : la carte se lit, et chaque pop a un logement et un travail accessibles.
3. **La circulation, sans affichage** : propriété, réserves, marchés, transport, au jour (§14.2). Essai : courbes sur dix ans, et l'essai avec ou sans canal.
4. **La réunion** : la simulation dans l'application, fiches, charge des voies, horloge. Essai : suivre un chargement de charbon de la mine à Lyon.

## À trancher avant l'étape 3

- **Prix** (Q13) : *proposé*, chaque semaine et sur chaque marché, le prix monte si tout est vendu, baisse s'il reste des invendus.
- **Manque** : tranché (D82). Une pop qui a faim cherche un autre travail ; après un mois sans manger à sa faim, elle quitte la région. Pas de mort pour l'instant.

## Risques

- **Fluidité** à cette taille : traitée en premier.
- **Marchés trop rares** : une place ne sert que 20 tuiles alentour (D65). Il en faudrait près de 30 pour couvrir le cadre, soit à peu près une par commune.
- **Dépendance au charbon vendu à Lyon** : au chantier 06, la demande extérieure divisée par deux faisait s'effondrer le village. À essayer ici aussi.
- **Données de 1800** : populations à relever commune par commune ; eaux et relief actuels, donc sans les changements depuis 1800.

## Étape 1, la vallée vide

- **Où** : `app/` (page `index.html`). Carte préparée par `app/outils/carte.py`, versée dans `app/donnees/carte.json`.
- **L'ouvrir** : `python3 -m http.server -d app`, puis la page dans un navigateur. **Vérifier la carte** : `node app/verifier.mjs`.
- **Comment ça tient** : pas de maillage de la vallée. Une grille suit le regard, entourée d'anneaux deux fois plus grossiers à chaque fois. Le nombre de triangles ne dépend donc pas de la taille de la carte.
- **Fluidité, téléphone de l'auteur** (PowerVR SGX Maca, 432×789 ×2,5) : en détail plein, 61 au sol, 59 au bourg, 60 sur la vallée. Aspect validé. Reste l'ordinateur.

## Étape 2, le peuplement

- **Où** : `app/outils/peuplement.py` lit la carte et écrit `app/donnees/peuplement.json`, la situation de départ que lira aussi la simulation. Aucun hasard.
- **Vrai** : la place des bourgs et des hameaux (lieux-dits d'aujourd'hui), la population de 14 communes. **Supposé** : métiers, propriétaires (noms inventés), tracé des routes, champs, emplacement exact des puits.
- **Contenu** : 284 pops, 166 hameaux, 8 grandes fermes, 5 mines, 5 ateliers, 2 dépôts, 2 entrepôts, 2 quais, 56 marchés, 222 km de routes, 3 900 parcelles.
- **À l'écran** : on touche une tuile, la fiche dit qui y vit, où il travaille, à qui c'est ; ses liens se colorent. Calque « Colorer les fermes ».
- **Vérifié** (`node app/verifier.mjs`) : chaque pop a un logement, un travail à une heure au plus et un marché à 20 tuiles ; aucune direction ne porte deux voies.

## Découvertes

- **Canal et rivière** : la vallée du Gier est trop étroite pour deux tracés voisins ; seul sur ses tuiles, le canal grimpait de 347 m en tout. Tranché par D83 : le Gier devient canal en aval de Rive-de-Gier. La route, elle, trouve ses propres passages. Un rail aussi, mais avec des pentes de 16 % par endroits : il lui faudra des ouvrages.
- **Marchés** : avec 20 tuiles de portée (D65), il en faut 56 pour 284 pops ; 42 avec 30 tuiles, 36 avec 40. Le relief allonge les routes. À trancher par l'auteur.
- **Population** : 284 pops en 1800, et non 250. Chiffres de 14 communes connus (Geneawiki, d'après EHESS et INSEE), les autres estimés d'après leur étendue ; les secteurs des Haies et de Sainte-Catherine comprennent des communes voisines.
- **Nourriture** : 271 rations par jour pour 299 consommées, soit 91 %. 51 exploitations sur 174 ont moins de 80 % des terres voulues, alors que 5 000 tuiles labourables restent libres, loin des hameaux.
- **Hameaux réels** : Overture Maps donne environ 490 lieux nommés dans le cadre, hameaux compris. De quoi placer les vrais à l'étape 2.
- **Falaises lisibles** : en gradins de 25 m qui suivent les courbes de niveau. 93 % des passages bloqués montrent de la roche, 7 % des passages libres aussi.

## Bilan

À la clôture.
