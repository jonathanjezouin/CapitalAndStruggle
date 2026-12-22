# Capital & Struggle : document de départ

> *Document antérieur au modèle actuel. En cas de contradiction, `objets.md` l'emporte.*

*Synthèse des choix arrêtés après les quatre maquettes. Ce document complète `conception.md` (la vision du jeu) et sert de base au moteur.*

---

## 1. Rappel de la vision

- Simulation historique en temps réel, de 1750 à 1950, sur la naissance du capitalisme mondial.
- **Le joueur incarne une personne, pas un État.** Il peut être industriel, intellectuel, dirigeant, opposant, révolutionnaire, syndicaliste… Chaque profil a ses objectifs. L'influence par les idées ne concerne que les intellectuels.
- **La simulation est autonome. Aucun script** ne déclenche tel événement à telle date. L'histoire peut diverger de la réalité.
- Un **scénario** est un état initial à une date donnée (1750, 1830, 1871…). Son évolution doit rester cohérente.
- Les personnages et événements historiques pourront venir plus tard, comme matière, mais ils ne sont pas le moteur.
- **Le joueur agit avec les mêmes verbes que les personnages non joueurs :** acheter, vendre, construire, embaucher, publier, s'associer, épouser, s'organiser…

## 2. Ce que les maquettes ont appris

| Maquette | Résultat | Leçon |
|---|---|---|
| v1, hexagones schématiques (`maquette-carte/v1-schematique.html`) | Trop abstrait | L'hexagone est un bon outil de calcul, mais il ne doit pas se voir. |
| v2, vue régionale WebGL (`maquette-carte/index.html`) | Joli de loin, mais on ne reconnaît rien | Une texture ne suffit pas : il faut des objets. |
| v3, vue locale maison par maison (`vue-locale/`) | Bâtiments reconnaissables, mais l'ensemble paraît « posé » | Remplir des carreaux donne un damier déguisé. Il manque l'histoire du sol. |
| v4, ville parcellaire (`vue-parcellaire/`) | Organique et crédible | **La forme de la ville doit être le résultat d'un processus** : relief, puis chemins, puis champs avec propriétaires, puis lotissements. |

**Principe directeur :** l'aspect organique ne s'ajoute pas au rendu. Il vient de ce qu'on simule. Une ville crédible hérite de son relief, de ses chemins, de ses limites de champs et de ses propriétaires.

## 3. Le modèle spatial

### 3.1 Quatre couches

1. **Le support physique.** Altitude, pente, sol, eau (rivières, zones inondables), ressources (charbon, minerai…). Ces données sont continues et échantillonnées à la demande.
2. **Le parcellaire.** C'est l'objet central du jeu : chaque surface est une **parcelle**, un polygone avec un propriétaire, un usage et une histoire.
3. **Les réseaux.** Chemins, routes, canaux, voies ferrées, plus tard télégraphe et électricité. Les tracés suivent les **limites** du parcellaire, sauf les grands ouvrages (canal, chemin de fer, percée urbaine) qui le **coupent** et forcent des expropriations.
4. **Le bâti.** Bâtiments posés sur les parcelles, issus de règles de lotissement ou de projets précis (usine, église, château).

À côté, une **grille de calcul en hexagones d'environ 1 km**, invisible. Elle agrège populations, prix, salaires, diffusion des idées, épidémies et recherche de voisinage. **On ne la possède pas et on ne la voit pas.**

### 3.2 La parcelle

| Champ | Contenu |
|---|---|
| géométrie | Polygone convexe, découpable par demi-plans (c'est ce que fait la maquette). |
| limites | Pour chaque côté : nature (haie, mur, chemin, rue, route, rivière, limite de commune) et voisin. |
| propriétaire | Un acteur : personne, famille, organisation, Église, commune, État. Avec l'historique des propriétaires. |
| usage | Labour, pâture, pré, lande, bois, parc, jardin, cour, logements, atelier, usine, équipement… |
| valeur | Valeur foncière, rente, accès au réseau, prestige du lieu. |
| contraintes | Pente, inondabilité, servitudes, statut (communal, glèbe, majorat ou bien inaliénable). |
| histoire | Journal des événements : vente, héritage, mariage, lotissement, démolition, expropriation. |

**Une limite garde sa mémoire.** Quand deux champs voisins sont lotis, la haie qui les séparait devient une rue. Une rue médiévale survit aux reconstructions.

### 3.3 Détail paresseux mais persistant

On ne découpe pas toute la planète en parcelles dès 1750.

1. **Au départ, une zone est décrite de façon agrégée** : bocage ou champs ouverts, densité, taille moyenne des exploitations, grands domaines, villages.
2. **Elle est découpée en parcelles quand la simulation en a besoin** : une ville qui s'étend, une transaction, un chantier, un acteur qui veut un terrain précis.
3. **Le découpage est déterministe.** La même graine et les mêmes données donnent toujours les mêmes champs.
4. **Une fois découpée, la zone est conservée.** Son histoire compte pour la suite de la partie.
5. **Ce qui déclenche le découpage, c'est la simulation, jamais la caméra.** Sinon, regarder un endroit changerait la partie. Ce qui ne sert qu'à l'affichage (arbres, dépendances sans rôle, fumées) reste du décor, recalculé à volonté.

À terme, seuls quelques pourcents des terres émergées seront découpés en parcelles.

## 4. Les acteurs et les objets

| Objet | Rôle |
|---|---|
| **Personnage** | Individu simulé (dont le joueur) : famille, fortune, réseau, réputation, idées, ambitions. |
| **Groupe de population** | Agrégat par lieu, classe, métier, religion, origine. Il porte la démographie, les salaires, les opinions. Des personnages en émergent quand une niche s'ouvre. |
| **Établissement** | Un lieu physique qui a une fonction : filature, mine, banque, école, journal, église, caserne… Il occupe une ou plusieurs parcelles. |
| **Organisation** | Une entité sans lieu propre : société, syndicat, parti, loge, Église, État. Elle possède des établissements et des parcelles. |
| **Bâtiment** | La forme bâtie. Il peut abriter un établissement, des logements, ou les deux. Il a des matériaux, un nombre d'étages, un ornement, un état et une valeur de prestige. |
| **Réseau** | Un graphe d'arêtes qui suivent les limites, avec capacité, coût et propriétaire (compagnie de canal, État…). |

## 5. Les processus de croissance (déjà dans la maquette v4)

- **La demande de logements** vient de la population et des emplois.
- **Le marché foncier.** Chaque propriétaire a sa propre réticence à vendre. Le lord garde ses terres jusqu'à ce que le lotissement lui rapporte plus que la rente. La paroisse ne vend pas. Certains petits propriétaires s'accrochent, et la ville les contourne.
- **Le choix du terrain** dépend de la distance au centre et aux emplois, de la desserte, de la pente et des voisins déjà lotis.
- **Le type de lotissement** dépend du propriétaire et de l'époque : lanières médiévales, cottages, dos-à-dos, rangées, villas.
- **Les reconstructions** : cottages remplacés par des rangées, maisons du bourg rebâties en boutiques à étages, cours qui se remplissent.
- **Les grands ouvrages** comme le chemin de fer imposent leur tracé, exproprient et démolissent.
- **Les équipements suivent la population** : une nouvelle église se bâtit là où les gens sont venus habiter.

## 6. Pistes ouvertes par la maquette (idées à intégrer)

| Idée | Mécanique envisagée |
|---|---|
| **Le relief bloque et détourne.** | Coût de construction et de voirie qui croît avec la pente. Au-delà d'un seuil : constructible seulement en terrasses, ou pas du tout. Les routes contournent ou font des lacets, et le relief découpe les quartiers (bas de la ville ouvrière, hauts bourgeois). |
| **L'ornement apporte du prestige.** | Le bâtiment a un niveau d'ornement (façade, portique, parc, grille). Cela coûte et rapporte du **prestige** au propriétaire, une forme de capital social qui ouvre des mariages, des alliances, des mandats et du crédit. On le voit sur la carte. |
| **Les monuments** (hôtel de ville, bourse, gare, statue, halle). | Projets lancés par une organisation ou un notable, financés par souscription, emprunt ou impôt. Ils fixent durablement un centre, et le prestige rejaillit sur ceux qui les ont portés. |
| **L'héritage médiéval des centres.** | Les scénarios créent un état initial ancien : lanières, rues tortueuses, remparts, places, églises. Ces limites persistent. On les transforme par des percées coûteuses (expropriations), à la manière d'un Haussmann. |
| **Les châteaux rachetés.** | Le château est un bien à fort prestige et à forte charge d'entretien. Un aristocrate désargenté peut **vendre**, **louer** ou **marier** un héritier ou une héritière. Le bourgeois enrichi achète la terre et le titre symbolique. La terre change de main, puis le comportement foncier change aussi : le nouveau propriétaire lotit, exploite, ou garde le parc pour le prestige. |

**Ce que ces pistes ont en commun :** le **prestige** et la **transmission** (héritage, dot, mariage) deviennent des mécaniques de premier plan, au même titre que l'argent. Elles lient le monde physique (parcelles, bâtiments) au monde social (familles, rangs).

## 7. Le rendu

- **Trois niveaux de détail** :
  - **monde** : carte stylisée ;
  - **région** : vue aérienne générée à partir des données agrégées, comme la maquette v2 ;
  - **local** : parcelles, bâtiments et décor, comme la maquette v4.
- **La simulation possède le contenu ; le rendu en déduit l'aspect.** Toits, ombres, haies, arbres, cheminées et fumées se recalculent à partir des données et d'une graine.
- **Micro-décoration** : cheminées et fumées des filatures, trains, péniches, jardins, arbres qui vieillissent. Ce ne sont pas des entités simulées, mais elles **montrent** l'état simulé (une usine arrêtée ne fume plus).
- **Une déformation douce du plan** casse la rigidité géométrique. Elle n'existe qu'à l'affichage, jamais dans la simulation.
- Plus tard, une **couche d'illustrations** (bâtiments dessinés par style et par époque) pourra remplacer les toits procéduraux, posée par le même générateur.

## 8. Choix techniques

- **Le cœur de simulation est en Rust**, sans affichage et **déterministe** : pas de temps fixe, hasard à graine, aucun appel à l'horloge, itération dans un ordre stable. On peut donc rejouer, sauvegarder par graine et journal, et tester.
- **La géométrie est dans le cœur** : polygones convexes, découpe par demi-plans, graphe des limites, plus courts chemins. C'est exactement ce que fait déjà la maquette en JavaScript.
- **L'interface sera web**, avec Canvas 2D puis WebGL, d'abord dans le navigateur, puis empaquetée avec Tauri pour le bureau. Le cœur pourra aussi être compilé en WebAssembly pour tourner directement dans la page.
- **Le cœur et l'interface échangent des instantanés et des différences** de l'état visible (parcelles, bâtiments, réseaux d'une zone), sérialisés en binaire compact.
- **Le cœur est organisé par blocs de données** (tables de parcelles, de bâtiments, d'acteurs). On ne fige pas encore le choix d'une architecture entité-composant-système.

## 9. Questions ouvertes

1. **Le pas de temps** : une simulation mensuelle, avec des sous-pas pour le marché ? Et comment le temps réel s'articule avec la pause ?
2. **L'échelle du premier scénario** : une ville et sa région (environ 50 × 50 km) avant de passer au monde ?
3. **Le niveau de détail des personnages** : combien en simuler individuellement ? Et à quel moment un groupe de population fait-il « émerger » un individu ?
4. **Le droit et les institutions** (propriété, enclosure, expropriation, droit de vote) : faut-il des paramètres par pays, qui évoluent par la politique ?
5. **L'économie minimale** du premier prototype : quels biens, quels marchés, quelle formation des prix ?
6. **La sauvegarde** : graine et journal des actions, ou instantané complet ?

## 10. Suite proposée

| Étape | Contenu | Livrable |
|---|---|---|
| **1. Squelette Rust** | Espace de travail Cargo : `sim-core` (temps, hasard, géométrie, parcellaire, réseau), `sim-cli` (exécute un scénario et exporte des instantanés). | Tests de déterminisme. Même graine, même résultat. |
| **2. Portage de la maquette v4** | Génération du relief, des champs et des chemins, puis croissance de Kettleford, en Rust. Export JSON lu par une visionneuse web reprise de la maquette. | La même ville, produite par le moteur. |
| **3. Économie minimale** | Groupes de population, emplois, salaires, loyers. Les filatures deviennent des établissements créés par des entrepreneurs quand c'est rentable, au lieu de dates fixes. La demande de logements vient des emplois. | La ville croît parce que l'économie l'exige. |
| **4. Acteurs et transmission** | Familles, héritage, mariage, prestige ; marché foncier entre acteurs ; châteaux et maisons de prestige. | Les propriétaires ont une vie, la terre circule. |
| **5. Le joueur** | Un personnage jouable avec les mêmes verbes : acheter un champ, lotir, bâtir une filature. | Premier prototype jouable. |
| **6. Échelle régionale** | Plusieurs villes et villages, réseau régional, détail paresseux, vue régionale. | Passage du local au régional. |
