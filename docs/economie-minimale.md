# Capital & Struggle : l'économie minimale

*Premier modèle économique du moteur, pour un premier scénario réel : le West Riding du Yorkshire, de 1750 à 1850. Ce document répond à la question ouverte n° 5 de `fondations.md` et précise l'étape 3 de sa feuille de route. Les valeurs numériques sont des points de départ, à régler dans la maquette.*

---

## 1. Objet

Dans la maquette v4, la ville triche à deux endroits : la courbe de population et les dates des filatures sont écrites d'avance. L'économie minimale doit les **remplacer** : la population, les emplois, les filatures et les loyers doivent sortir de la simulation.

Elle doit aussi rester **lisible**. Le joueur doit pouvoir comparer deux bâtiments, deux villes ou deux années sans se perdre dans des chiffres disparates.

## 2. Ce qui doit émerger : les critères de réussite

On ne règle pas le modèle pour qu'il récite l'histoire. On vérifie qu'il produit **les bonnes tendances pour les bonnes raisons**.

| # | Critère | Comment on le vérifie |
|---|---|---|
| C1 | **Stabilité.** En économie fermée et sans changement technique, les prix et la population se stabilisent. | 100 ans simulés sans oscillation qui s'amplifie, sans famine ni pénurie en cascade. |
| C2 | **La mécanisation apparaît seule** quand elle devient rentable : rare avant 1790, générale après 1820. | Nombre de fabriques par décennie. |
| C3 | **Le travail se concentre.** Le filage et le tissage quittent les maisons pour les fabriques, et la population quitte les hameaux pour les villes. | Part du travail à domicile ; part de la population urbaine. |
| C4 | **L'énergie déplace l'industrie.** Les premières fabriques s'installent sur les rivières des Pennines (énergie hydraulique). Avec la vapeur, elles se déplacent vers le charbon et les canaux. | Carte des fabriques en 1800, puis en 1840. |
| C5 | **Les loyers montent là où les emplois se concentrent**, ce qui pousse à lotir. | Loyer par hexagone ; rythme de lotissement. |
| C6 | **Contrefactuel « charbon cher ».** Avec le même scénario mais un charbon lointain, la mécanisation à vapeur est plus tardive ou n'a pas lieu. | Écart avec la partie de référence. |
| C7 | **Contrefactuel « salaires bas ».** Si le travail est bon marché par rapport à l'énergie, on mécanise moins (thèse de Robert Allen). | Écart avec la partie de référence. |
| C8 | **Test du canal.** Ouvrir un canal divise à peu près par deux le prix du charbon rendu, comme le canal de Bridgewater à Manchester en 1761, et attire des fabriques le long du tracé. | Prix du charbon avant et après ; implantations. |

Les critères C6 à C8 sont les plus importants. Si le modèle les réussit, il **explique** quelque chose au lieu de le réciter.

## 3. Le scénario : le West Riding en 1750

### 3.1 Pourquoi cette région

- **Elle est presque autosuffisante** pour l'industrie qui compte : moutons et laine, grain, charbon, rivières. On peut tester une économie fermée sans trahir l'histoire.
- **Elle a vécu toute la transition** : une proto-industrie à domicile (le fermier-tisserand des collines autour de Halifax), puis les moulins hydrauliques, puis les fabriques à vapeur.
- **Ses institutions sont les plus simples à modéliser** pour l'époque : marché foncier actif, enclosures, travail salarié.

### 3.2 Le terrain

- **Une zone d'environ 50 × 40 km** autour de Leeds, Bradford, Halifax, Huddersfield, Wakefield et Dewsbury.
- **À l'ouest, les Pennines** : landes, pâtures à moutons, vallées encaissées, nombreuses chutes d'eau.
- **À l'est, le bassin houiller** et des terres à grain plus riches.
- **Deux branches textiles.** Le drap de laine cardée (*woollens*) domine autour de Leeds, Huddersfield et Wakefield. La laine peignée (*worsted*) domine autour de Halifax et Bradford. Le premier modèle peut les fusionner en un seul bien, le drap, et les distinguer plus tard.
- **Le relief, les rivières et les affleurements de charbon** viennent de données ouvertes. Les routes, les rivières navigables et les bourgs à marché de 1750 viennent des cartes historiques. Le parcellaire est généré (détail paresseux, voir `fondations.md` § 3.3).

### 3.3 L'infrastructure initiale et ses suites possibles

| Ouvrage | Historique | Dans la simulation |
|---|---|---|
| Navigation de l'Aire et de la Calder | Ouverte vers 1700 (Leeds et Wakefield vers le Humber). | Présente en 1750. |
| Routes à péage (*turnpikes*) | Se multiplient au milieu du XVIIIe siècle. | Une partie présente en 1750 ; les autres sont des projets possibles. |
| Calder & Hebble jusqu'à Sowerby Bridge | Ouverte vers 1770. | Projet que des acteurs peuvent lancer. |
| Canal de Leeds à Liverpool | Commencé en 1770, achevé en 1816. | Projet, et ouverture vers l'ouest. |
| Canal étroit de Huddersfield | Ouvert en 1811. | Projet. |

Les canaux ne sont **pas** datés d'avance. Ce sont des projets qu'un groupe d'acteurs lance quand le trafic attendu paie l'ouvrage. Les dates historiques servent seulement à vérifier la cohérence.

### 3.4 L'extérieur

On ne simule pas le reste du monde. On le résume par quelques **marchés aux limites**, placés aux bords de la carte :

| Marché | Rôle |
|---|---|
| **Hull** (par le Humber) | Exporte le drap, importe de la laine et du grain. |
| **L'East Riding et le Lincolnshire** | Fournissent du grain. |
| **Le Lancashire** (par les Pennines) | Échanges de drap et de filés ; plus tard, le coton. |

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

Chaque groupe a : un nombre de foyers, une taille moyenne de foyer, une épargne, un revenu, un taux d'emploi. Les personnages individuels viendront à l'étape 4 ; ici, les propriétaires et les entrepreneurs sont de simples **acteurs** avec un capital et des biens.

### 6.2 La consommation

Chaque mois, chaque groupe dépense son revenu **par ordre de priorité** :

1. le **grain** (la nourriture) ;
2. le **logement** (le loyer) ;
3. le **charbon** (le chauffage) ;
4. le **drap** (les vêtements) ;
5. le reste est **épargné**, ou dépensé en « autres » (un bien de luxe agrégé, sans production simulée, pour les groupes aisés).

Quand le revenu ne suffit pas, on réduit d'abord les derniers postes. Un groupe qui ne peut plus se nourrir subit une hausse de mortalité et tend à partir.

**Le salaire réel** d'un groupe est son revenu divisé par le coût de son panier de base. C'est la mesure principale de son bien-être, et elle est comparable d'un lieu à l'autre.

### 6.3 Démographie et migrations (une fois par an)

- **Naissances et décès** dépendent du salaire réel, avec un effet amorti. Une baisse brutale du salaire réel augmente la mortalité ; une hausse durable augmente la natalité.
- **Les migrations.** Un foyer compare ce qu'il gagne là où il est avec ce qu'il gagnerait ailleurs : salaire réel attendu, multiplié par la chance de trouver un emploi, moins le loyer. Il part si l'écart dépasse un **coût de départ**, qui croît avec la distance.
- **Les Settlement Laws** (lois sur le domicile de secours) augmentent ce coût de départ pour les pauvres. C'est un paramètre institutionnel, le premier du jeu.
- **Les migrations venant de l'extérieur** (Irlande, campagnes voisines) passent par les marchés aux limites, comme des biens : un « réservoir » de foyers prêts à venir si le salaire réel local dépasse un seuil.

## 7. La production

### 7.1 Les secteurs et leurs recettes

| Secteur | Recette | Énergie | Lieu du travail | Disponible |
|---|---|---|---|---|
| **Grain** | Champs ouverts | Humaine, animale | Champs | 1750 |
| | Exploitation enclose et améliorée | Humaine, animale | Champs | 1750 (après enclosure) |
| **Laine** | Pâture extensive | — | Pâtures, landes | 1750 |
| **Filage** | Rouet, à domicile | Humaine | Maison | 1750 |
| | Jenny, à domicile | Humaine | Maison | à partir de 1770 environ |
| | Fabrique (cardage et filage mécaniques) | Hydraulique ou vapeur | Fabrique | à partir de 1780 environ |
| **Tissage et finissage** | Métier à bras, à domicile, puis foulon | Humaine, puis hydraulique pour le foulon | Maison et moulin | 1750 |
| | Métier mécanique | Vapeur | Fabrique | à partir de 1820 environ |
| **Charbon** | Puits peu profond | Humaine, animale | Mine | 1750 |
| | Puits profond avec pompe à vapeur | Vapeur | Mine | 1750 |

Chaque recette définit pour un module : les postes (dont la part possible d'enfants et de femmes), les intrants par unité produite, l'énergie, la production mensuelle, le capital et la durée de construction.

**Les dates de disponibilité** fixent la **frontière technique** : ce qu'on sait faire à une date donnée. C'est le seul élément daté d'avance, et il est assumé. Les inventions elles-mêmes pourront devenir endogènes plus tard. Une recette disponible **n'est adoptée que si elle est connue localement et rentable aux prix locaux** (voir § 8.3).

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

### 8.3 L'adoption des recettes

Une recette disponible est **connue localement** si elle est employée à proximité, ou si l'acteur est relié par son réseau à un lieu qui l'emploie. Elle est adoptée si elle est **plus rentable aux prix locaux** que la recette en place. Les techniques se diffusent donc par plaques.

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

## 14. Le calibrage

On compare des **ordres de grandeur** et des **tendances**, jamais des dates :

- les séries de prix et de salaires anglais (travaux de Robert Allen et de Gregory Clark) ;
- la population des villes du West Riding aux recensements, à partir de 1801 ;
- l'effet d'un canal sur le prix du charbon (Bridgewater, 1761) ;
- la chronologie de la mécanisation de la laine, plus lente que celle du coton.

## 15. Hors périmètre

Ces éléments sont laissés de côté pour ce premier modèle :

- le crédit, les banques et les sociétés par actions ;
- le fer et les machines comme biens produits (une machine s'achète comme un capital, à un prix donné par le scénario) ;
- l'État, l'impôt et les lois, en dehors des Settlement Laws ;
- les personnages, les familles et l'héritage (étape 4) ;
- la distinction entre laine cardée et laine peignée ;
- le coton (il viendra comme un choc d'ouverture).

## 16. Questions ouvertes

1. **La taille de la carte et le nombre de marchés** : une quinzaine de bourgs à marché suffit-elle ?
2. **La part des femmes et des enfants** dans les postes : un simple paramètre par recette, ou une composition des foyers ?
3. **La diffusion des techniques** : à quelle distance et à quelle vitesse une recette devient-elle « connue localement » ?
4. **Le bien « autres »** : faut-il simuler une production de biens de consommation des classes aisées, ou le garder comme une dépense sans effet ?
5. **Les mauvaises récoltes** : un aléa climatique annuel par zone, dès ce modèle ?

## 17. La suite

1. **Une maquette jetable dans le navigateur.** Elle ne gère que les marchés, sans parcelles : une quinzaine de nœuds placés approximativement comme les bourgs du West Riding, avec leurs liaisons, simulés de 1750 à 1850. Elle affiche des courbes (prix, salaires réels, nombre de fabriques, population par ville, loyers) et une petite carte schématique des fabriques. Des curseurs permettent de régler les paramètres clés et de rejouer les contrefactuels C6 à C8.
2. **Le réglage** des paramètres jusqu'à ce que les critères C1 à C8 tiennent.
3. **Le branchement sur la v4** : la population et les fabriques de la maquette économique remplacent les courbes factices de la vue parcellaire.
4. **Le portage en Rust**, avec le squelette de l'étape 1 de `fondations.md`.
