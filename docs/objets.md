# Capital & Struggle : les objets du jeu

*Spécification des objets simulés, de ce qu'on peut sélectionner et de ce qu'on affiche. Ce document précise le tableau des acteurs et objets de `fondations.md` (§4) et remplace les « groupes de population » par des **pops**. Il sert de base à la refonte de l'affichage et de la sélection de la maquette des flux (`prototypes/vue-flux/`).*

---

## 1. Décisions

- **Tout ce qu'on peut sélectionner est un objet**, avec une fiche commune (§2). Cliquer, c'est choisir un objet. La carte montre alors ses relations.
- **Ce qui est calculé n'est pas un objet, c'est un calque** : charge du réseau, congestion, grille de calcul, prix, densité. On les affiche, on ne les sélectionne pas.
- **La population est faite de pops.** Une pop représente environ **100 personnes** d'une même classe sociale et d'un même métier. Elle a un **logement** et, pour ses actifs, un **lieu de travail**.
- **Le lien entre logement et lieu de travail produit le flux de déplacement.** Les flux ne sont pas stockés. On les recalcule chaque mois à partir des pops et du réseau.
- **La densité vient de la capacité** : un ensemble de logements abrite un nombre de pops borné par ses logements, et un établissement emploie un nombre de pops borné par ses postes.

## 2. La fiche commune

Chaque type d'objet remplit les mêmes rubriques. C'est ce qui rend la sélection et l'affichage uniformes.

| Rubrique | Contenu |
|---|---|
| **Identité** | Identifiant stable, type, nom, date de création, date de disparition éventuelle. |
| **Lieu** | Où il se trouve : une parcelle, un bâtiment, un tronçon, ou un autre objet (une pop habite un ensemble de logements). |
| **État** | Ce qui change au fil des mois : effectifs, salaires, stocks, état d'entretien, opinions… |
| **Relations** | Les liens vers d'autres objets : propriétaire, occupants, employeur, fournisseurs, membres. |
| **Histoire** | Journal des événements datés : vente, construction, embauche, grève, déménagement. |
| **Affichage** | Ce que montre la fiche quand l'objet est sélectionné, et ce que la carte surligne. |
| **Verbes** | Ce que le joueur peut faire sur l'objet, selon son rôle. |

## 3. Les objets

### 3.1 Le monde physique

| Objet | Ce que c'est | Lieu | État | Relations |
|---|---|---|---|---|
| **Parcelle** | Le polygone foncier, objet central du parcellaire (voir `fondations.md` §3.2). | Elle-même | Usage, valeur, contraintes | Propriétaire, voisines, limites, ce qui est bâti dessus |
| **Bâtiment** | Une forme bâtie : maison, rangée, filature, entrepôt, église. | Une parcelle | Matériaux, étages, état, ornement, **capacité** (logements ou postes de travail) | Propriétaire, ensemble de logements ou établissement qu'il abrite |
| **Ensemble de logements** | Le groupe de maisons d'un même lotissement : une rangée de dos-à-dos, une cour, un groupe de cottages. C'est **l'unité d'habitation des pops**. | Une parcelle (ou une partie) | Nombre de logements, loyer, salubrité, **occupation** | Propriétaire (bailleur), bâtiments qui le composent, pops qui y habitent |
| **Tronçon** | Une arête du réseau : route, chemin, rue, sentier, canal, voie ferrée. | Une limite de parcelles (ou un tracé qui les coupe) | Nature, capacité, état, péage | Propriétaire (paroisse, compagnie, État), carrefours voisins |

**Pourquoi un ensemble de logements, et pas la maison ?** Une maison abrite 5 ou 6 personnes. Une pop de 100 personnes en occupe donc une vingtaine. Attacher la pop à une maison obligerait à la morceler. On l'attache à l'ensemble que le lotissement a produit, et qui a une vraie unité sociale : même bailleur, même époque, même type, même rue.

### 3.2 L'activité

| Objet | Ce que c'est | Lieu | État | Relations |
|---|---|---|---|---|
| **Établissement** | Une activité : filature, atelier, mine, boutique, banque, école, journal, église, gare. Il est distinct du bâtiment : il peut déménager, faire faillite ou changer de patron. | Un ou plusieurs bâtiments | Postes de travail, salaires, production, stocks, comptes, en grève ou non | Propriétaire (personnage ou organisation), pops employées, fournisseurs et clients (flux de marchandises) |

### 3.3 Les acteurs

| Objet | Ce que c'est | Lieu | État | Relations |
|---|---|---|---|---|
| **Pop** | Environ 100 personnes d'une même classe et d'un même métier, avec un logement et un travail communs (§4). | Un ensemble de logements | Taille, actifs, revenu, épargne, santé, opinions, conscience, mémoire | Logement, établissement, organisations dont elle est proche |
| **Personnage** | Un individu simulé, dont le joueur. | Un logement (maison de maître, château…) | Fortune, réputation, prestige, idées, ambitions | Famille, réseau, biens, organisations, pop dont il est issu |
| **Famille** | Un lignage : ce qui se transmet. | — | Patrimoine, rang, alliances | Personnages membres, biens, mariages |
| **Organisation** | Une entité collective sans lieu propre : société, syndicat, parti, Église, commune, État, compagnie de chemin de fer. | Un siège éventuel | Fonds, membres, programme, influence | Établissements et parcelles possédés, personnages dirigeants, pops adhérentes |

## 4. La pop

### 4.1 Définition

Une pop est un groupe d'environ **100 personnes** qui partagent :

- la **classe sociale** et le **métier** (fileurs, tisserands à bras, mineurs, journaliers, artisans, domestiques, employés…) ;
- le **logement** : un même ensemble de logements ;
- le **travail** : un même établissement pour ses actifs, ou le chômage.

Elle peut aussi porter une religion, une origine (migrants irlandais, ruraux du comté), une langue.

**Les 100 personnes sont des ménages entiers.** Elles comptent des enfants, des vieux et des actifs. Une pop a donc une **part d'actifs**, de l'ordre de 40 personnes, variable selon l'époque et la classe (le travail des enfants en filature, celui des femmes). Seuls les actifs se déplacent pour travailler.

### 4.2 Attributs

| Attribut | Rôle |
|---|---|
| Taille | Autour de 100. Elle bouge avec les naissances, les décès, les arrivées et les départs. |
| Classe, métier | Ils fixent les emplois possibles et les besoins. |
| Actifs | Ils fixent le flux de déplacement et la main-d'œuvre fournie. |
| Logement | L'ensemble de logements habité. |
| Établissement | Le lieu de travail des actifs, ou aucun (chômage). |
| Revenu, épargne | Salaire moins loyer et besoins. L'épargne amortit le chômage et les grèves. |
| Santé | Elle dépend de la salubrité du logement, de la surpopulation et du travail. |
| Opinions, conscience | Ce qui se diffuse entre pops voisines ou collègues. Elles préparent grèves, adhésions et votes. |
| Mémoire | Les événements vécus : licenciement, grève, baisse de salaire, expulsion. Ils pèsent sur les opinions et sur les choix futurs. |

**La mémoire est la vraie raison de choisir des pops plutôt que des cohortes.** Une cohorte est un nombre qui grossit ou fond. Une pop se souvient qu'elle a fait grève à la filature Rough en 1826. C'est ce qui permet de simuler la conscience de classe, la diffusion des idées et l'organisation.

### 4.3 Division et fusion

Une pop reste homogène :

- **Elle se divise** quand ses membres divergent : une partie trouve un autre emploi, déménage ou change d'opinion. Par exemple, 30 actifs embauchés ailleurs emmènent leurs ménages dans une nouvelle pop d'environ 75 personnes.
- **Elle fusionne** avec une autre pop quand toutes deux ont le même logement, le même travail, la même classe, le même métier et des opinions proches. La mémoire fusionnée garde les événements des deux.
- **Taille visée : 50 à 150 personnes.** En dessous, on cherche une fusion. Au-dessus, on divise.

### 4.4 Ce qu'une pop décide

Chaque mois, chaque pop a une **probabilité de réévaluer** sa situation. Elle est faible si tout va bien, et plus forte si la pop est au chômage, mal payée, trop loin de son travail ou mal logée. Le tirage est déterministe (graine du jeu).

Quand elle réévalue, la pop compare :

- **son travail** : salaire moins coût du trajet, si l'établissement a des postes libres ;
- **son logement** : loyer, salubrité, distance aux emplois, et le « ni trop près » (fumées, bruit) ;
- **partir** : vers une autre ville, ou l'émigration.

Les autres pops ne bougent pas ce mois-là. C'est ce qui donne l'inertie : les flux glissent, ils ne sautent pas.

### 4.5 Échelle et détail paresseux

À 100 personnes par pop, Kettleford en 1850 compte environ 500 pops. Le monde de 1750, avec 800 millions d'habitants, en compterait 8 millions : c'est trop.

On applique la règle de `fondations.md` (§3.3) :

- **Là où le parcellaire est détaillé**, une pop compte environ 100 personnes.
- **Ailleurs**, des pops agrégées représentent beaucoup plus de monde (par exemple une paroisse rurale entière, par métier), sans logement ni établissement précis.
- **Une pop agrégée se découpe en pops de 100** quand la simulation détaille la zone, jamais quand la caméra s'approche. Le découpage est déterministe.

### 4.6 Des pops aux personnages

Un personnage peut **émerger** d'une pop quand une niche s'ouvre : meneur de grève, contremaître promu, fils d'artisan qui monte une affaire. Il garde un lien avec sa pop d'origine.

## 5. La densité

La densité n'est pas un attribut à part. Elle se lit en rapprochant **occupation** et **capacité**.

| Lieu | Capacité | Occupation | Quand elle est dépassée |
|---|---|---|---|
| **Ensemble de logements** | Logements × personnes par logement (environ 5,5), soit un nombre de pops | Pops qui y habitent | Surpopulation : caves habitées, logeurs, cours qui se remplissent. La salubrité et la santé baissent, le loyer monte. |
| **Établissement** | Postes de travail, soit un nombre de pops d'actifs | Pops qui y travaillent | Pas de dépassement : l'établissement n'embauche plus. Les pops refusées restent au chômage ou cherchent ailleurs. |
| **Tronçon** | Capacité de passage | Flux qui l'empruntent | Congestion : le trajet s'allonge, et le coût du trajet pèse sur les choix du mois suivant. |

**Les ordres de grandeur sont asymétriques**, et c'est normal :

- une pop occupe une vingtaine de maisons ;
- une grande filature de 900 postes emploie les actifs d'une vingtaine de pops.

D'un côté une pop s'étale sur plusieurs bâtiments, de l'autre plusieurs pops se concentrent dans un seul.

## 6. Les flux

Les flux ne sont pas des objets. On les **dérive** chaque mois :

1. **Déplacements domicile-travail.** Chaque pop qui a un emploi produit un trajet de son logement vers son établissement, pondéré par ses actifs.
2. **Marchandises.** Chaque établissement produit des flux vers ses fournisseurs et ses clients (coton, charbon, fil, étoffe), en charrettes, en péniches ou en wagons.
3. **On charge ces trajets sur le réseau** par le plus court chemin, compte tenu de la congestion du mois précédent.
4. **La charge de chaque tronçon** donne la congestion, qui allonge les temps de trajet, qui pèsent sur les réévaluations des pops.

À l'affichage, **un point mobile représente une pop en route**, c'est-à-dire ses actifs, le matin vers le travail et le soir vers la maison. Le dessin et le modèle disent alors la même chose.

## 7. Calques

Les calques montrent des résultats calculés. Ils ne se sélectionnent pas, mais ils s'allument et se combinent.

| Calque | Ce qu'il montre |
|---|---|
| Charge du réseau | Épaisseur des tronçons selon le flux, couleur selon la congestion. |
| Mouvement | Les points mobiles des pops et des charrettes. |
| Densité | Occupation des ensembles de logements rapportée à leur capacité. |
| Classes | Couleur des ensembles de logements selon la classe dominante de leurs pops. |
| Chômage, revenu, santé | Couleur des ensembles de logements selon l'état moyen de leurs pops. |
| Grille de calcul | Mailles d'agrégation, pour le débogage et l'échelle régionale. |
| Paysage, propriétaires, âge du lotissement | Les calques de la vue parcellaire. |

## 8. Sélection et affichage

Ce qu'on voit en cliquant sur chaque objet.

| Objet sélectionné | Fiche | Sur la carte |
|---|---|---|
| **Parcelle** | Surface, propriétaire et ses prédécesseurs, usage, valeur, histoire | Contour de la parcelle, ses limites et leur nature |
| **Bâtiment** | Type, date, matériaux, capacité, propriétaire | Contour du bâtiment ; ce qu'il abrite |
| **Ensemble de logements** | Logements, loyer, salubrité, occupation, liste des pops | Les pops qui y habitent, et les lignes vers leurs lieux de travail |
| **Pop** | Classe, métier, taille, actifs, revenu, santé, opinions, mémoire | Son logement, son établissement et son trajet sur le réseau |
| **Établissement** | Postes, salaires, production, propriétaire, liste des pops employées | Les logements d'où viennent ses ouvriers (bassin d'emploi), ses flux de marchandises |
| **Tronçon** | Nature, capacité, charge, temps de trajet, propriétaire | Les pops et les charrettes qui l'empruntent, d'où elles viennent et où elles vont |
| **Personnage** | Fortune, famille, réputation, idées | Ses biens : parcelles, bâtiments, établissements |
| **Organisation** | Membres, fonds, programme | Ses établissements et ses parcelles ; les pops adhérentes |

**Règle de sélection sur la carte** : un clic désigne l'objet le plus précis sous le curseur, dans l'ordre pop en route, établissement, bâtiment, ensemble de logements, tronçon, parcelle. Un deuxième clic au même endroit remonte au niveau suivant (de la maison à l'ensemble, de l'ensemble à la parcelle).

## 9. Questions ouvertes

1. **Taille de pop variable** : faut-il une taille fixe de 100 pour lire la carte facilement (un point = 100 personnes), ou une taille libre entre 50 et 150 ?
2. **Ménages mixtes** : un ménage où le père est journalier et les enfants fileurs doit-il être coupé en deux pops, ou faut-il permettre deux lieux de travail par pop ?
3. **Domestiques** : ils logent chez l'employeur. Forment-ils des pops logées dans une maison de maître ?
4. **Opinions** : quelle structure minimale (quelques axes, ou des idées discrètes) pour la diffusion entre pops ?
5. **Pops agrégées** : à quelle taille, et selon quel découpage (paroisse, maille de 1 km, comté) ?

## 10. Suite proposée

1. **Refaire la maquette des flux avec des pops** : environ 500 pops à Kettleford en 1850, logées dans les ensembles de logements de la vue parcellaire et employées par les filatures, le bourg et la gare.
2. **Refaire la sélection** selon le §8 : fiche commune, clic sur l'objet le plus précis, surlignage des relations.
3. **Ajouter les calques** du §7, en commençant par la densité et les classes.
