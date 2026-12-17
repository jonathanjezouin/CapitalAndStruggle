# Capital & Struggle : l'économie minimale

*Premier modèle économique du moteur, pour un premier scénario réel : le West Riding du Yorkshire **vers 1800**, simulé sur quelques années **à technologie fixe**. Ce document répond à la question ouverte n° 5 de `fondations.md` et précise l'étape 3 de sa feuille de route. Les valeurs numériques sont des points de départ, à régler dans la maquette (`prototypes/economie/`).*

**Décisions arrêtées (17 décembre 2026) :**

- **Technologie fixe.** La diffusion des techniques est un sujet de conception à part entière. Le premier modèle simule un état donné, vers 1800, sur 10 à 20 ans, avec les techniques de cette date. Toutes les recettes de 1800 sont connues partout. Ce qui reste simulé, c'est le **choix** entre elles, selon leur rentabilité aux prix locaux.
- **1800 plutôt que 1750**, parce que le travail à domicile et les premières fabriques coexistent. La concurrence entre recettes est donc possible dès le départ.
- **Le travail des femmes et des enfants et la durée du travail sont fixés pour la période**, par un taux d'activité par groupe. Ils dépendront plus tard des lois et des techniques.

---

## 1. Objet

Dans la maquette v4, la ville triche à deux endroits : la courbe de population et les dates des filatures sont écrites d'avance. L'économie minimale doit les **remplacer** : la population, les emplois, les filatures et les loyers doivent sortir de la simulation.

Elle doit aussi rester **lisible**. Le joueur doit pouvoir comparer deux bâtiments, deux villes ou deux années sans se perdre dans des chiffres disparates.

## 2. Ce qui doit émerger : les critères de réussite

On ne règle pas le modèle pour qu'il récite l'histoire. On vérifie qu'il produit **les bonnes tendances pour les bonnes raisons**.

| # | Critère | Comment on le vérifie |
|---|---|---|
| C1 | **Stabilité.** En économie fermée comme ouverte, les prix, les salaires et la population se stabilisent. | 20 ans simulés sans oscillation qui s'amplifie, sans famine ni pénurie en cascade. |
| C2 | **Les fabriques s'implantent seules** là où elles sont rentables, et s'arrêtent de croître quand elles ne le sont plus. | Le nombre de modules converge au lieu d'exploser. |
| C3 | **Le partage entre travail à domicile et fabrique converge** vers un équilibre plausible pour 1800 : les deux coexistent. | Part du filage fait en fabrique ; part de la population urbaine. |
| C4 | **Les fabriques s'installent aux bons endroits** : les moulins hydrauliques dans les vallées des Pennines, la vapeur près du charbon et des voies d'eau. | Carte des fabriques. |
| C5 | **Les loyers montent là où les emplois se concentrent**, ce qui pousse à bâtir. | Loyer par zone ; rythme de construction. |
| C6 | **Contrefactuel « charbon cher ».** Avec un charbon plus coûteux à extraire, la vapeur recule au profit de l'eau et du travail à domicile. | Comparaison avec la partie de référence. |
| C7 | **Contrefactuel « main-d'œuvre abondante ».** Si le travail est bon marché par rapport à l'énergie, on mécanise moins (thèse de Robert Allen). | Comparaison avec la partie de référence. |
| C8 | **Test du canal.** Ouvrir un canal fait nettement baisser le prix du charbon rendu au bout de la ligne, comme le canal de Bridgewater, qui l'a à peu près divisé par deux à Manchester en 1761. Il attire aussi des fabriques le long du tracé. | Prix du charbon avant et après ; implantations. |

Les critères C6 à C8 sont les plus importants. Si le modèle les réussit, il **explique** quelque chose au lieu de le réciter. Avec une technologie fixe, ce ne sont plus des tendances sur un siècle mais des **comparaisons entre deux parties** au même point de départ, ce qui est plus propre à mesurer.

## 3. Le scénario : le West Riding vers 1800

### 3.1 Pourquoi cette région

- **Elle est presque autosuffisante** pour l'industrie qui compte : moutons et laine, grain, charbon, rivières. On peut tester une économie fermée sans trahir l'histoire.
- **Elle a vécu toute la transition** : une proto-industrie à domicile (le fermier-tisserand des collines autour de Halifax), puis les moulins hydrauliques, puis les fabriques à vapeur. **Vers 1800, on est au milieu du gué** : le tissage se fait encore à la main et à domicile, le filage se partage entre les jennies des maisons et les premières fabriques, hydrauliques pour la plupart, quelques-unes à vapeur.
- **Ses institutions sont les plus simples à modéliser** pour l'époque : marché foncier actif, enclosures, travail salarié.

### 3.2 Le terrain

- **Une zone d'environ 50 × 40 km** autour de Leeds, Bradford, Halifax, Huddersfield, Wakefield et Dewsbury.
- **À l'ouest, les Pennines** : landes, pâtures à moutons, vallées encaissées, nombreuses chutes d'eau.
- **À l'est, le bassin houiller** et des terres à grain plus riches.
- **Deux branches textiles.** Le drap de laine cardée (*woollens*) domine autour de Leeds, Huddersfield et Wakefield. La laine peignée (*worsted*) domine autour de Halifax et Bradford. Le premier modèle peut les fusionner en un seul bien, le drap, et les distinguer plus tard.
- **Le relief, les rivières et les affleurements de charbon** viennent de données ouvertes. Les routes, les voies d'eau et les bourgs à marché de 1800 viennent des cartes historiques. Le parcellaire est généré (détail paresseux, voir `fondations.md` § 3.3).

### 3.3 L'infrastructure initiale et ses suites possibles

| Ouvrage | Historique | Dans la simulation |
|---|---|---|
| Navigation de l'Aire et de la Calder | Ouverte vers 1700 (Leeds et Wakefield vers le Humber). | Présente en 1800. |
| Routes à péage (*turnpikes*) | Se multiplient au milieu du XVIIIe siècle. | Le réseau principal est présent en 1800. |
| Calder & Hebble jusqu'à Sowerby Bridge | Ouverte vers 1770. | Présente en 1800. |
| Canal de Bradford et canal de Leeds à Liverpool (section Leeds–Skipton) | Ouverts dans les années 1770. | Présents en 1800, sans la traversée des Pennines. |
| Canal de Sir John Ramsden (Huddersfield) | Ouvert vers 1780. | Présent en 1800. |
| Canal de Barnsley | Ouvert vers 1799. | Présent en 1800. |
| Canal de Rochdale (Sowerby Bridge–Manchester) | Ouvert en 1804. | **Ouvrage testable** : on l'ouvre ou non pour le critère C8. |
| Canal étroit de Huddersfield | Ouvert en 1811. | Projet ultérieur. |

À terme, les canaux ne seront **pas** datés d'avance : ce seront des projets qu'un groupe d'acteurs lance quand le trafic attendu paie l'ouvrage. Dans le premier modèle, le canal de Rochdale est un interrupteur, pour mesurer son effet. Les dates historiques servent seulement à vérifier la cohérence.

### 3.4 L'extérieur

On ne simule pas le reste du monde. On le résume par quelques **marchés aux limites**, placés aux bords de la carte :

| Marché | Rôle |
|---|---|
| **Hull et l'East Riding** (par l'Aire et le Humber) | Achète le drap pour l'exportation ; vend de la laine et du grain. |
| **Le Lancashire** (par les Pennines) | Échanges de drap, de filés et de charbon ; plus tard, le coton. |

Chaque marché aux limites a un **prix donné par le scénario** pour chaque bien (constant, ou suivant une série) et une **capacité illimitée**. Il achète et vend à ce prix, plus le coût du transport jusqu'à lui.

**Deux modes de jeu pour les tests :**

- **Fermé** : les marchés aux limites sont coupés. C'est le test de stabilité C1.
- **Ouvert** : les marchés aux limites sont actifs. C'est le mode normal. Le coton viendra plus tard comme une **ouverture** : un nouveau bien vendu par un marché aux limites, et un choc à observer.

## 4. Les principes

1. **Les prix sont locaux.** Chaque marché a ses prix. Il n'y a jamais de calcul d'équilibre global.
2. **Tout déplacement passe par le réseau** et coûte selon le mode, la distance et le bien.
3. **Une seule monnaie de compte**, la livre sterling, affichée en livres, shillings et pence. Pas de crédit dans ce modèle : l'investissement vient des profits et de l'épargne accumulés.
4. **Le calcul est précis, l'affichage est lisible.** Le moteur compte en nombres exacts (entiers ou fractions fixes, pour le déterminisme). Le joueur voit des grandeurs comparables, en unités humaines.
5. **Les mêmes règles pour tous.** Un acteur non joueur et le joueur décident avec les mêmes informations et les mêmes verbes.

## 5. Les unités

### 5.1 Des unités à taille humaine

Les biens se mesurent en **besoins humains**, et non en tonnes ou en unités abstraites.

| Bien | Unité | Lecture pour le joueur |
|---|---|---|
| **Grain** | Ce que mange une personne en un an. | « Cette ferme nourrit 40 personnes. » |
| **Laine** | Ce qu'il faut pour vêtir une personne pendant un an. | « Ces pâtures fournissent la laine de 300 personnes. » |
| **Filé** | Idem, une fois filé. | « Cette fabrique file pour 2 000 personnes. » |
| **Drap** | Les vêtements d'une personne pendant un an. | « Ces tisserands habillent 600 personnes. » |
| **Charbon** | Le chauffage d'un foyer pendant un an. Une machine à vapeur se mesure dans la même unité. | « Ce puits chauffe 800 foyers. » |
| **Logement** | Un logement abrite un foyer. | « Rangée de 12 logements, 58 habitants. » |
| **Travail** | Un poste occupe un travailleur. | « 240 postes, dont 90 tenus par des enfants. » |

- **Un foyer compte en moyenne 5 personnes.** Le moteur suit le nombre de foyers et la taille moyenne par groupe.
- **Les flux sont mensuels, mais affichés en équivalents annuels** : « habille 2 000 personnes par an » se lit mieux que « 166,7 unités par mois ».
- **Les prix s'affichent par unité humaine** : « le grain d'une personne pour un an coûte 3 £ à Leeds et 2 £ 14 s. à Wakefield ».

### 5.2 Les modules de production

Une activité se compose de **modules standard** :

- **Un module** est défini par sa recette : postes de travail, intrants, énergie, production, capital nécessaire.
- **Un établissement** compte un nombre entier de modules. Une fabrique de quatre modules emploie quatre fois plus de monde qu'une fabrique d'un module, avec la même recette.
- **Chaque établissement garde son propriétaire, sa recette, ses comptes et son rendement propre** : un léger écart de productivité, l'âge des machines, la qualité de la gestion. C'est ce qui maintient une **vraie concurrence** entre de nombreux propriétaires, que les bâtiments agrégés de Victoria 3 ne permettent pas.

### 5.3 Les bâtiments

Le joueur ne voit **jamais une surface comme mesure de capacité**. Un bâtiment compte seulement :

- **des logements**, chacun pour un foyer ;
- **des postes de travail**, s'il abrite un établissement.

La parcelle garde sa surface réelle pour la valeur foncière et le rendu. Mais deux rangées de 12 logements se comparent directement, même si leurs parcelles diffèrent.

## 6. La population

### 6.1 Les groupes

La population est découpée en **groupes**, par hexagone de la grille de 1 km :

| Groupe | Revenu principal |
|---|---|
| Journaliers agricoles | Salaire agricole. |
| Fermiers et tenanciers | Vente de grain et de laine, moins le fermage. |
| Artisans à domicile (fileuses, tisserands) | Paiement à la pièce par un marchand-fabricant. |
| Ouvriers de fabrique et de mine | Salaire. |
| Marchands, fabricants, professions | Profits, honoraires. |
| Propriétaires fonciers | Rente et loyers. |

Chaque groupe a : un nombre de foyers, une taille moyenne de foyer, une épargne, un revenu, un taux d'emploi, et un **taux d'activité** : la part de ses membres qui travaillent.

**Le taux d'activité est fixé pour la période.** Il englobe le travail des femmes et des enfants, et un poste correspond à une journée de travail standard de l'époque. Le joueur voit toujours **deux chiffres et pas plus** : « 58 habitants, 23 travailleurs ». Quand les lois sur les fabriques entreront dans le jeu, ce taux dépendra des lois et des techniques, et on pourra détailler hommes, femmes et enfants. Les personnages individuels viendront à l'étape 4 ; ici, les propriétaires et les entrepreneurs sont de simples **acteurs** avec un capital et des biens.

### 6.2 La consommation

Chaque mois, chaque groupe dépense son revenu **par ordre de priorité** :

1. le **grain** (la nourriture) ;
2. le **logement** (le loyer) ;
3. le **charbon** (le chauffage) ;
4. le **drap** (les vêtements) ;
5. le reste est **épargné**, ou dépensé en « autres ».

**Les « autres » dépenses** sont celles des groupes aisés pour des choses que le modèle ne produit pas : domestiques, meubles, thé, livres… Elles **partent vers les marchés aux limites**, sans production locale. En économie fermée, cet argent est épargné. Le circuit reste simple, et l'argent ne disparaît pas sans trace.

Quand le revenu ne suffit pas, on réduit d'abord les derniers postes. Un groupe qui ne peut plus se nourrir subit une hausse de mortalité et tend à partir.

**Le salaire réel** d'un groupe est son revenu divisé par le coût de son panier de base. C'est la mesure principale de son bien-être, et elle est comparable d'un lieu à l'autre.

### 6.3 Démographie et migrations (une fois par an)

- **Naissances et décès** dépendent du salaire réel, avec un effet amorti. Une baisse brutale du salaire réel augmente la mortalité ; une hausse durable augmente la natalité.
- **Les migrations.** Un foyer compare ce qu'il gagne là où il est avec ce qu'il gagnerait ailleurs : salaire réel attendu, multiplié par la chance de trouver un emploi, moins le loyer. Il part si l'écart dépasse un **coût de départ**, qui croît avec la distance.
- **Les Settlement Laws** (lois sur le domicile de secours) augmentent ce coût de départ pour les pauvres. C'est un paramètre institutionnel, le premier du jeu.
- **Les migrations venant de l'extérieur** (Irlande, campagnes voisines) passent par les marchés aux limites, comme des biens : un « réservoir » de foyers prêts à venir si le salaire réel local dépasse un seuil.

## 7. La production

### 7.1 Les secteurs et leurs recettes

Les recettes de 1800, toutes connues partout :

| Secteur | Recette | Énergie | Lieu du travail | Forme |
|---|---|---|---|---|
| **Grain** | Agriculture de la zone | Humaine, animale | Champs | Agrégée |
| **Laine** | Pâture | — | Pâtures, landes | Agrégée |
| **Filage** | Jenny à domicile | Humaine | Maison | Agrégée (travail à domicile) |
| | Filature hydraulique | Eau | Moulin, dans une vallée | Établissement à modules |
| | Filature à vapeur | Charbon | Fabrique, en ville | Établissement à modules |
| **Tissage et finissage** | Métier à bras à domicile, puis foulon | Humaine, eau pour le foulon | Maison | Agrégée (travail à domicile) |
| **Charbon** | Puits avec pompe à vapeur | Charbon | Mine | Établissement à modules |

Chaque recette définit pour un module : les postes, les intrants par unité produite, l'énergie, la production, le capital et la durée de construction.

**La frontière technique est fixe** : le métier mécanique n'existe pas encore, et aucune recette n'apparaît en cours de partie. Faire évoluer cette frontière, puis rendre les inventions endogènes, sera un chantier de conception à part. Ce qui reste simulé, c'est **le choix** : un entrepreneur choisit la recette la plus rentable aux prix locaux (voir § 8.3).

### 7.2 Le travail à domicile (la proto-industrie)

C'est le point de départ du West Riding, et il est essentiel au critère C3.

- **Un marchand-fabricant** possède un établissement **dispersé** : il achète la laine, la confie à des fileuses et des tisserands qui travaillent chez eux, les paie à la pièce et vend le drap.
- **Ses postes sont répartis dans les foyers** des hexagones qu'il dessert. Il n'y a pas de trajet : on travaille chez soi, souvent en complément de la ferme.
- **Ses coûts** : le paiement à la pièce, et le transport de la laine et des pièces entre les maisons et le marché. Plus le réseau de fileuses est étendu, plus ce coût monte.

**La mécanisation concentre le travail.** La fabrique produit moins cher par unité, mais elle oblige les ouvriers à venir. Ils doivent donc se loger à distance de marche. **C'est ce mécanisme qui fait naître la ville industrielle.** Il n'y a rien à écrire en plus pour l'urbanisation.

### 7.3 L'énergie

- **L'énergie hydraulique** demande un **site de moulin** : un tronçon de rivière avec une chute suffisante. Les sites sont des attributs des parcelles en bord de rivière, en nombre limité, et ils ont un propriétaire. Une rivière peut porter une suite de moulins, chacun réduisant la chute disponible pour ceux qui suivent.
- **La vapeur** demande du **charbon**, livré par le réseau. Elle peut s'installer partout, mais son coût dépend du prix du charbon rendu sur place.
- Le passage de l'une à l'autre n'est pas daté. Il dépend de la saturation des sites hydrauliques, du prix du charbon et des salaires. C'est le critère C4.

### 7.4 L'agriculture

L'agriculture reste **agrégée** : un producteur représentatif par hexagone, pour le grain et la laine, avec une surface, une recette et un rendement qui dépend du sol, de la pente et de l'altitude. Le fermage va au propriétaire.

**Les mauvaises récoltes** sont un aléa annuel par zone, désactivé par défaut. Sans aléa, on vérifie la stabilité. Une seule mauvaise récolte provoquée sert ensuite de test de choc : hausse du prix du grain, chômage, départs, puis retour au calme.

L'**enclosure** est une décision des propriétaires d'un hexagone : elle coûte (haies, actes), elle augmente le rendement et réduit le besoin de journaliers. Les journaliers ainsi libérés deviennent des candidats à l'exode.

## 8. Les établissements et les entrepreneurs

### 8.1 Les comptes

Chaque établissement tient des comptes mensuels : ventes, achats d'intrants, salaires, énergie, transport, loyer ou rente du terrain, entretien. Le profit va au propriétaire, qui le **réinvestit** ou le **consomme** selon son profil.

### 8.2 Créer, agrandir, fermer

- **Les candidats.** Chaque année, chaque acteur qui dispose d'un capital suffisant étudie quelques projets : quel secteur, quelle recette, quel lieu, combien de modules.
- **L'évaluation.** Il calcule le profit attendu aux **prix moyens des 12 derniers mois** (et non aux prix du moment), en tenant compte du transport jusqu'aux marchés, du coût du terrain et des salaires du bassin d'emploi.
- **La décision.** Il investit si le rendement attendu dépasse un **taux exigé** : le rendement de la terre ou des rentes d'État (environ 4 à 5 %), plus une prime de risque.
- **Pas de ruée.** Au plus une décision par acteur et par an. Les projets sont **annoncés** dès leur lancement, et les autres acteurs en tiennent compte dans leurs calculs. La construction prend des mois.
- **Agrandir.** Un établissement rentable ajoute des modules plutôt que d'en créer un nouveau, s'il a la place.
- **Fermer.** Un établissement qui perd de l'argent pendant plusieurs mois et n'a plus de trésorerie ferme un module, puis tout. Le chômage qui en résulte alimente l'exode et les tensions.

### 8.3 Le choix des recettes

À technologie fixe, toutes les recettes de 1800 sont connues partout. Un entrepreneur choisit la recette et le lieu **les plus rentables aux prix locaux**. Le travail à domicile, lui, recule ou progresse selon ce qu'il rapporte face au salaire du lieu. La diffusion des techniques (une recette d'abord connue à un endroit, puis apprise de proche en proche) viendra plus tard.

Le rapport entre le salaire et le prix de l'énergie décide de l'intérêt des machines : là où le travail est cher et le charbon bon marché, on mécanise plus tôt. C'est le critère C7.

## 9. Les marchés et les prix

### 9.1 Les marchés de biens

Chaque **bourg à marché** est un nœud avec, pour chaque bien, un **stock** et un **prix**. Chaque hexagone est rattaché au marché le moins coûteux à atteindre.

Chaque mois :

1. Les producteurs livrent ce qu'ils ont produit, et les acheteurs (groupes et établissements) passent leurs demandes.
2. Les ventes se font au prix en vigueur, dans la limite du stock. En cas de pénurie, les demandes sont servies au prorata.
3. Le prix s'ajuste selon l'écart entre la demande et l'offre, rapporté au stock, avec une **variation maximale par mois** et un **lissage**.
4. Le stock porte un coût de stockage ; le grain se perd un peu chaque mois.

### 9.2 Le marché du travail

Le marché du travail est organisé par **bassin d'emploi** : l'ensemble des hexagones à moins d'environ 45 minutes de marche d'un établissement.

- Le salaire de chaque bassin monte quand les postes vacants dépassent les chômeurs, et baisse dans le cas inverse. **Il baisse plus lentement qu'il ne monte.**
- Les postes de la proto-industrie, payés à la pièce, suivent le prix du drap et la concurrence des fabriques.

### 9.3 Le logement

Le logement est organisé par **hexagone**.

- Le loyer monte quand les logements vacants sont rares, et baisse quand ils sont nombreux.
- **Un propriétaire ou un entrepreneur en bâtiment lotit** quand le loyer attendu paie le terrain et la construction au taux exigé. C'est le **lien avec la v4** : le choix du champ et du type de lotissement viennent de la maquette parcellaire, mais la quantité et le moment viennent maintenant de la demande.

## 10. Le transport

### 10.1 Le graphe

Tout déplacement de marchandise passe par un **graphe**. Chaque arête a :

| Attribut | Contenu |
|---|---|
| **Mode** | Chemin, route à péage, rivière navigable, canal ; plus tard cabotage et chemin de fer. |
| **Coût par unité et par km**, selon la **classe de bien** | Les **pondéreux** (charbon, grain, pierre) coûtent cher à transporter sur route ; le **drap** beaucoup moins. L'eau est bien moins chère que la route pour les pondéreux. |
| **Péage et propriétaire** | Trust de route, compagnie de canal. Le péage est un revenu pour son propriétaire. |
| **Vitesse** | Pour les délais de livraison et, plus tard, pour les nouvelles et les idées. |
| **Capacité** | Au-delà, le coût monte : c'est la congestion, et un motif pour construire une nouvelle voie. |
| **Risque** | Glaces, crues, brigandage ; plus tard la guerre. |

### 10.2 Deux échelles

- **Le graphe local** suit les limites des parcelles, comme dans la v4. Il sert à l'**accès** : trajets à pied, desserte des terrains, valeur foncière, bassins d'emploi.
- **Le graphe régional** relie les marchés. Les plus courts chemins entre marchés sont **précalculés**, et recalculés seulement quand le réseau change.

### 10.3 Les échanges entre marchés

Chaque mois, pour chaque bien et chaque paire de marchés reliés : si l'écart de prix dépasse le coût du trajet, une quantité passe du moins cher au plus cher. Cette quantité est proportionnelle à l'écart, limitée par la capacité et lissée d'un mois à l'autre. Il n'y a pas de marchand individuel à simuler.

### 10.4 Les nouveaux ouvrages

Une route à péage ou un canal est un **projet** porté par un groupe d'acteurs. Il est lancé quand le trafic attendu, multiplié par le péage, paie la construction au taux exigé. Le tracé suit le relief et coupe le parcellaire, ce qui impose des achats ou des expropriations (`fondations.md` § 3.1). Ouvrir un ouvrage change les coûts du graphe, donc les prix, donc les implantations : c'est le critère C8.

## 11. L'ordre de mise à jour

Le pas de base est le **mois**. Certaines mises à jour sont **annuelles**. L'ordre est fixe, et chaque étape parcourt les objets dans un ordre stable, pour le déterminisme.

**Chaque mois :**

1. **Production.** Chaque établissement produit selon ses modules, ses intrants disponibles et ses postes occupés.
2. **Échanges entre marchés** selon les prix du mois précédent.
3. **Marchés de biens** : ventes, rationnement, mise à jour des stocks.
4. **Paiements** : salaires, loyers, rentes, péages.
5. **Consommation** des groupes, et épargne.
6. **Mise à jour des prix** des biens, des salaires et des loyers.
7. **Comptes** des établissements ; fermetures éventuelles.
8. **Chantiers** : avancement des constructions en cours.

**Chaque année :**

1. **Démographie** : naissances et décès.
2. **Migrations**, internes et depuis l'extérieur.
3. **Investissements** : créations, agrandissements, adoptions de recettes, projets d'ouvrages.
4. **Lotissement et logement** (le processus de la v4).
5. **Enclosures**.

## 12. Ce que voit le joueur

**En sélectionnant un bâtiment :**

> **Rangée de dos-à-dos, Holbeck, 1823.**
> 12 logements, 58 habitants. Ouvriers de fabrique.
> Loyer : 2 s. 6 d. par semaine. Propriétaire : Ogden frères.

> **Fabrique de Marsh Lane, 1809.**
> 4 modules de filage mécanique, vapeur. 320 postes, dont 110 enfants.
> File pour 8 000 personnes par an. Marge : +8 %.
> Laine achetée à Wakefield ; filé vendu à Leeds.

**En sélectionnant un marché :** les prix par unité humaine, leur évolution, et d'où viennent et où partent les marchandises.

**Les couches de la carte :** salaire réel, loyers, chômage, prix d'un bien, flux de marchandises. Sur la vue locale, les flux se voient par la micro-décoration : charrettes, péniches, fumées.

## 13. Les garde-fous de stabilité

| Risque | Garde-fou |
|---|---|
| Oscillation des prix (toile d'araignée) | Variation mensuelle maximale, lissage, stocks tampons. |
| Ruée sur un secteur rentable | Prix moyens sur 12 mois, une décision par acteur et par an, projets annoncés, délais de construction. |
| Emballement population-emploi | La hausse des loyers et des salaires freine l'arrivée de nouveaux foyers et la rentabilité des fabriques. |
| Effondrement en cascade | Les salaires baissent lentement, les établissements ferment par modules, les foyers épargnent. |
| Dérive numérique | Calcul en nombres exacts ; contrôle de la conservation : rien ne se crée ni ne se perd hors production et consommation. |
| Toile d'araignée entre filé et drap, ou entre grain et emploi agricole | Le marchand révise son prix selon le niveau **et la variation** de son stock ; les producteurs regardent les prix des quatre derniers mois. |
| Monnaie créée ou détruite | Comptabilité cohérente : toute vente a un acheteur qui paie (voir § 18.1). |

## 14. Le calibrage

On compare des **ordres de grandeur** et des **tendances**, jamais des dates :

- les séries de prix et de salaires anglais (travaux de Robert Allen et de Gregory Clark) ;
- la population des villes du West Riding au premier recensement, en 1801 : c'est presque notre date de départ ;
- l'effet d'un canal sur le prix du charbon (Bridgewater, 1761) ;
- la part du filage fait en fabrique vers 1800 et la persistance du tissage à domicile.

## 15. Hors périmètre

Ces éléments sont laissés de côté pour ce premier modèle :

- l'évolution de la frontière technique et la diffusion des techniques ;
- le détail du travail des femmes et des enfants et la durée du travail (fixés par le taux d'activité) ;
- le crédit, les banques et les sociétés par actions ;
- le fer et les machines comme biens produits (une machine s'achète comme un capital, à un prix donné par le scénario) ;
- l'État, l'impôt et les lois, en dehors des Settlement Laws ;
- les personnages, les familles et l'héritage (étape 4) ;
- la distinction entre laine cardée et laine peignée ;
- le coton (il viendra comme un choc d'ouverture).

## 16. Décisions prises sur les questions ouvertes

| Question | Décision |
|---|---|
| Diffusion des techniques | Hors périmètre : technologie fixe, vers 1800. |
| Femmes, enfants, durée du travail | Taux d'activité fixe par groupe ; affichage « habitants, travailleurs ». |
| Taille de la carte, nombre de marchés | Une douzaine de bourgs réels et deux marchés aux limites. |
| Le bien « autres » | Une dépense qui part vers les marchés aux limites ; épargnée en économie fermée. |
| Mauvaises récoltes | Un interrupteur, désactivé par défaut ; sert de test de choc. |

## 17. La suite

1. **Une maquette jetable dans le navigateur** (`prototypes/economie/`). Elle ne gère que les marchés, sans parcelles : une douzaine de bourgs placés comme dans le West Riding, avec leurs liaisons, simulés sur quelques années à partir de 1800. Elle affiche des courbes (prix, salaires réels, fabriques, population, loyers) et une carte schématique. Des réglages permettent de rejouer les contrefactuels C6 à C8 et de les comparer à la partie de référence.
2. **Le réglage** des paramètres jusqu'à ce que les critères C1 à C8 tiennent (fait en partie, voir § 18).
3. **Le branchement sur la v4** : la population et les fabriques de la maquette économique remplacent les courbes factices de la vue parcellaire. *Fait en première version* : `vue-parcellaire/index.html?eco=halifax`. Après 1800, Kettleford bâtit au rythme du parc de logements du bourg simulé (en proportion), et y reçoit les filatures que les entrepreneurs simulés lancent dans ce bourg, avec leur nom et leur type (roue à eau sans cheminée, ou vapeur). Reste à faire : choisir le champ selon le loyer du lieu plutôt que selon une note fixe, et passer la vue sur un vrai bourg plutôt que sur Kettleford.
4. **Le portage en Rust**, avec le squelette de l'étape 1 de `fondations.md`. *Fait* : `crates/sim-core` et `crates/sim-cli`, voir § 19.

## 18. Ce que le réglage a appris (décembre 2026)

La première version de la maquette réussissait la plupart des critères pour de mauvaises raisons : Leeds perdait la moitié de ses habitants, les loyers restaient au plancher là où l'on embauchait, et l'économie fermée faisait des cycles de dix ans. Les corrections ci-dessous sont toutes des **mécanismes**, pas des coefficients forcés. Chacune se dit en une phrase au joueur.

### 18.1 Les mécanismes ajoutés

| Mécanisme | Ce qu'il corrige | En une phrase |
|---|---|---|
| **L'argent circule** (comptabilité cohérente) | Les marchés achetaient tout ce qui était produit : la monnaie se créait à la production et disparaissait à la consommation. L'économie fermée gonflait jusqu'à des millions de livres. | Les marchands de chaque bourg tiennent le stock, paient le travail et encaissent les ventes. L'argent n'entre ou ne sort que par les marchés aux limites, les machines achetées au dehors et la rente dépensée à Londres. En économie fermée, la masse monétaire est constante à 1 % près. |
| **Calibrage par inversion** (« attachement au lieu ») | À la fin du rodage, les salaires réels différaient du simple au triple entre les campagnes des Pennines et les plaines de l'est. Un dixième de la population partait dès la première année. | Une part de la vie ne passe pas par le marché : potager, communaux, famille. On la mesure comme l'écart qui fait de la population de 1801 un équilibre. Ensuite, seuls les **changements** déplacent les gens. C'est la méthode habituelle de l'économie spatiale quantitative. |
| **Lieux centraux** | Leeds n'avait aucune fonction propre : ses services ne vivaient que de sa paroisse. | Les rentiers et les marchands dépensent dans les bourgs proches, d'autant plus qu'ils sont gros (poids : population × e^(−distance/15 km)). Le chef-lieu attire les boutiques, les notaires et les assemblées. |
| **Secours de la paroisse** (Speenhamland, 1795) | En économie fermée, les ménages pauvres des bourgs n'achetaient qu'un tiers de leur ration : c'était la famine. | Si le revenu ne paie pas la ration de pain, les contribuables du lieu complètent. |
| **Usages du grain qui suivent son prix** | La demande de grain était rigide (une ration), donc le prix pouvait varier du simple au décuple. | Bière, avoine des chevaux, pain plus blanc : quand le grain est bon marché par rapport au salaire, on en consomme jusqu'à 40 % de plus ; quand il est cher, un peu moins (pommes de terre). |
| **Le marchand regarde son stock monter ou baisser** | Fileuses et tisserands se renvoyaient la balle (cycle de deux ans). | Le prix se révise selon le niveau du stock **et** sa variation, lissée sur quelques mois. |
| **Une filature à vapeur brûle 350 unités de charbon par an** (au lieu de 140) | Le charbon pesait trop peu dans les coûts pour que C6 tienne. | Une machine de Watt de 20 chevaux brûle quelques centaines de tonnes par an, soit le chauffage de 300 à 400 foyers. |
| **Débouchés du drap plus larges** | Le marché extérieur saturait : le prix du drap s'effondrait et le travail textile payait moins que la terre. | Hull : 3 £ 12 s l'unité, et il faut vendre 150 000 unités par mois de plus pour faire baisser ce prix d'un facteur e. |

### 18.2 Le calibrage sur les recensements de 1801 et 1811

Croissance de la population des bourgs sur 10 ans, simulée (graine 1) et observée entre les recensements. Les chiffres observés sont ceux des townships, cités de mémoire : **à vérifier sur les abrégés du recensement**.

| Bourg | Simulé | Observé 1801–1811 |
|---|---|---|
| Leeds | +19 % | +17 % (30 700 → 36 000) |
| Bradford | +17 % | +21 % |
| Huddersfield | +43 % | +33 % |
| Keighley | +17 % | +19 % |
| Halifax | +56 % | +3 % |
| Dewsbury | +82 % | +11 % |
| Wakefield | +27 % | +6 % |
| Barnsley | +12 % | +39 % |
| Pontefract | −27 % | +11 % |
| Otley | −10 % | +12 % |
| **Région** | **+14 %** | **+16 %** (West Riding) |

Écart moyen : un facteur 1,23. Les bourgs de vallée où s'installent les moulins (Halifax, Dewsbury, Holmfirth) poussent trop vite, et les petits bourgs agricoles de l'est perdent leurs services au profit de Leeds. Ce sont les deux pistes du prochain réglage. Le salaire réel moyen passe de 0,72 à 0,86, et la part urbaine de 34 % à 39 %.

### 18.3 Les critères, sur quatre graines

| Critère | Résultat | Mesure (graines 1 à 4) |
|---|---|---|
| C1 ouverte | ✓ | Prix réels du grain et du drap : 2 % de variation. |
| C1 fermée | ≈ | Population stable (257 000 → 259 000–262 000), sans pénurie grave (quand le grain est cher, la ration descend à 85 %, comme le prévoit la demande élastique ; le banc d'essai du navigateur compte encore cela comme une famine) ; salaire réel entre 1,08 et 1,34. Mais les prix réels du drap varient encore de 11 à 28 % selon la graine et le moteur : sans débouché, le drap s'ajuste par à-coups. |
| C2 | ✓ | +37 à +47 modules les quatre premières années, +9 à +13 les cinq dernières. |
| C3 | ✓ | 27 à 35 % du filé en fabrique ; 9 000 à 12 000 fileuses à domicile. |
| C4 | ✓ | 74 % des moulins hydrauliques dans les vallées ; 74 à 79 % de la vapeur dans les bourgs à charbon. |
| C5 | ✓ | Loyer de 1 s 11 d par semaine là où l'emploi croît le plus, contre 11 d là où il croît le moins ; 30 % de logements bâtis en plus contre 6 %. |
| C6 | ✓ | 12 à 20 modules à vapeur avec un charbon trois fois plus cher, contre 33 à 41. |
| C7 | ≈ | 33 à 37 modules à vapeur avec une main-d'œuvre abondante, contre 33 à 41 : l'effet est faible et change de signe selon la graine. |
| C8 | ≈ | Le canal attire les fabriques (24 à 31 modules à Halifax et Hebden Bridge, contre 14 à 15). Mais le charbon de Hebden **monte** : le canal ouvre le Lancashire, où le charbon est plus cher, au charbon du Yorkshire, et les prix se rejoignent. Bridgewater faisait l'inverse parce qu'il menait le charbon bon marché vers la ville chère. Le test est à refaire sur une ligne de ce type. |

**Pourquoi C7 résiste.** La région prend le prix du filé et du drap au dehors. Un travail moins cher rend alors **toutes** les recettes plus rentables, la fabrique comprise. La thèse d'Allen suppose un **choix de technique** : à prix donné du produit, le marchand compare la fabrique au travail à domicile. Ici, l'investissement se décide sur un rendement absolu. C'est un point de conception à reprendre, avec le § 8.3.

**Le même modèle ne donne pas les mêmes modules dans Node et dans le navigateur.** Les populations concordent, mais les modules à vapeur diffèrent de quelques unités (33 contre 40 pour la graine 1). Les deux versions de V8 ne calculent pas `exp`, `log` et `pow` de la même façon : Node 22 garde les fonctions de fdlibm, le Chromium récent en a changé (écart d'un bit sur 2 % des tirages environ). Une décision d'investissement est un seuil qui amplifie l'écart dès la première année. Le moteur en Rust règle la question (§ 19) ; les critères, eux, doivent toujours se juger sur plusieurs graines.

## 19. Le moteur en Rust

Le moteur de la maquette est porté dans l'espace de travail Cargo du dépôt : `crates/sim-core` (le cœur, sans affichage) et `crates/sim-cli` (la ligne de commande). C'est l'étape 1 de `fondations.md`, réduite à l'économie : le parcellaire viendra avec l'étape 2.

**Mêmes nombres que la maquette, au bit près.** Le portage suit `sim.js` opération par opération, dans le même ordre : une addition faite dans un autre ordre suffit à changer le dernier bit, et un seuil d'investissement transforme ce bit en fabrique. Sur sept scénarios de quinze ans (référence, économie fermée, canal, mauvaise récolte, charbon cher, main-d'œuvre abondante, plusieurs graines), le moteur Rust donne chaque mois les mêmes prix, salaires, loyers, populations, établissements et événements que la maquette lancée avec Node. Les mesures du banc d'essai sont identiques.

**Les fonctions mathématiques.** `f64::exp` ou `powf` appellent la bibliothèque du système, qui varie d'une machine à l'autre. La crate `libm` (fdlibm) donne `exp` comme V8, mais ses `log` et `pow` suivent une variante (musl) qui diffère d'un bit une fois sur cent. On a donc recopié celles de V8 (`src/base/ieee754.cc`) dans `sim-core/src/math.rs`, y compris un parenthésage propre à V8 dans `pow`. Un test les compare à 800 valeurs calculées par Node.

**Ce qui est vérifié** (`cargo test`) :

- les fonctions mathématiques et le générateur de hasard, contre Node ;
- trois parties complètes (référence graine 1, économie fermée graine 3, canal graine 2), mois par mois, contre la maquette ;
- même graine, même partie ; autre graine, autre partie ;
- en économie fermée, l'argent est conservé à 10⁻⁹ près chaque mois : il circule entre marchands, ménages, chantiers et entrepreneurs, sans fuite ni création ;
- en économie fermée, la population reste à 5 % près de son niveau de départ.

Les fixtures se régénèrent avec `node crates/sim-core/tests/fixtures/generer.js`. Règle : on change la maquette et le moteur ensemble, puis on régénère ; un test rouge signale un portage qui a divergé.

**Vitesse.** Le banc d'essai complet (six parties de quinze ans, avec cinq ans de rodage chacune) prend environ 25 ms, contre une seconde dans Node.

**Usage.**

```
cargo run --release -p sim-cli -- run --seed 1 --years 15 [--closed] [--rochdale] [--bad-harvest] [--coal 3] [--reservoir 0.75]
cargo run --release -p sim-cli -- criteria --seed 1 --years 15
```

`run` écrit en JSON l'historique mensuel (totaux et état de chaque bourg), les établissements et le journal. `criteria` écrit les mesures du § 18.3.

**Ce qui reste.** La maquette JavaScript reste l'outil de réglage, parce qu'elle s'affiche. Tant qu'elle évolue, chaque changement se fait des deux côtés. Quand le modèle sera stable, le sens s'inversera : le moteur Rust, compilé en WebAssembly, alimentera la page, et la maquette JavaScript sera retirée.
