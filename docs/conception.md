# Jeu 1750–1950 — Document de conception

> *Document antérieur au modèle actuel. En cas de contradiction, `objets.md` l'emporte.*

Dec 8, 2026 · @Jonathan

## Vision

Un jeu de simulation historique en temps réel sur l'essor du capitalisme mondial, de 1750 à 1950, où le joueur incarne une personne et non un État.

- **Période** : de la proto-industrialisation et des révolutions atlantiques jusqu'aux deux guerres mondiales et aux premières décolonisations.
- **Échelle** : le monde entier, avec ses transformations sociales, géographiques, économiques, géopolitiques et politiques (lois, idées, conflits sociaux, grèves, lieux de pouvoir).
- **Différence avec Victoria 3** : une géographie beaucoup plus fine et vivante, un joueur incarné qui agit surtout par l'influence, et une économie spatiale où les prix et les techniques varient d'une région à l'autre.
- **Pas de modèle de langage** pour l'instant : les personnages non joués sont des agents pilotés par des règles.

## Rôle du joueur

Le joueur incarne un individu situé quelque part dans le monde, avec un pouvoir limité : il agit en choisissant le bon moment et en s'appuyant sur ses réseaux, jamais par décret absolu.

| Rôle | Verbes principaux |
| --- | --- |
| Chef d'État | Arbitrer entre les forces en présence, faire voter des lois, nommer, négocier, déclarer la guerre |
| Intellectuel | Publier, débattre, fréquenter les salons, enseigner, correspondre, traduire |
| Révolutionnaire | Organiser, se cacher, partir en exil, financer une presse clandestine, lancer une grève ou une insurrection |
| Général | Mener des campagnes, réformer l'armée, se mêler de politique, tenter un coup d'État |
| Industriel | Implanter des usines, investir, déposer des brevets, embaucher ou décréter un lock-out, financer partis et journaux, bâtir une cité ouvrière |
| Financier (plus tard) | Prêter, refinancer, fusionner des compagnies, sauver ou faire chuter un État |

**Temps réel** à vitesse variable, avec une pause et un ralentissement automatique pendant les crises : une révolution se joue au jour près, une décennie calme défile en quelques minutes.

## Influence : la mécanique centrale

Le cœur du jeu est un graphe « a été influencé par », à la manière de Wikipédia : le joueur n'est pas obligé de gouverner, il peut influencer des personnages influents dans différents pays.

- **Relais de personnages** : à la mort de son personnage, le joueur en choisit un autre, n'importe où dans le monde, parmi ceux qu'il a influencés (disciple, lecteur, adversaire). Ce qui se transmet d'une vie à l'autre, ce sont les idées.
- **Les idées sont des positions** : chaque personnage se situe sur des axes (propriété, nation, religion, rôle de l'État…). Influencer, c'est déplacer ces positions.
- **Les canaux passent par la géographie** : correspondance, livres et traductions, salons, enseignement, journaux financés. Villes d'exil (Londres, Genève, Bruxelles), langues et censure deviennent des enjeux.
- **Les idées se déforment** en circulant : un disciple peut retourner une pensée, comme Marx avec Hegel. L'influence par opposition compte aussi.
- **Choisir une cible est un pari** : un jeune officier obscur peut devenir chef d'État vingt ans plus tard, ou mourir à sa première campagne.
- **Score = héritage** : pas de condition de victoire. La fin de partie montre la descendance intellectuelle du joueur sur la carte du monde.

## Géographie

La géographie relie le personnage à la simulation : un individu est toujours quelque part, et ce qu'il voit, rencontre et peut atteindre en dépend.

- **Carte fine et vivante** : des cellules (hexagones ou Voronoï) avec un usage du sol (champs, forêts, mines, tissu urbain) qui évolue. On voit les villes s'étendre et les faubourgs ouvriers pousser autour des usines.
- **Réseau de transport** : routes, canaux, mer, rail et télégraphe forment un graphe avec coûts, capacités et durées. Une nouvelle ligne transforme la carte économique d'elle-même.
- **Villes à quartiers** : quartiers bourgeois, quartiers ouvriers, centre du pouvoir. C'est là que naissent émeutes, barricades et clubs politiques.
- **Migrations comme flux** : exode rural et émigration transocéanique visibles ; les diasporas transportent aussi les idées.
- **Colonies et frontières** : zones d'expansion, comptoirs et territoires dont le contrôle évolue jusqu'aux indépendances.
- **Environnement** : déforestation, épuisement des sols, pollution, et climat qui module les récoltes.

## Socle économique

Modes de production, concurrence et circulation des marchandises forment le socle. Il repose sur un système spatial d'agents où les prix émergent localement, sans calcul d'équilibre global.

### Marchés et circulation

- **Marchés en réseau** : chaque bourg ou ville est un nœud avec stocks et prix par bien. Les prix évoluent chaque mois selon le rapport stock / demande.
- **Arbitrage marchand** : une marchandise circule quand l'écart de prix dépasse le coût du transport. Les prix régionaux en découlent naturellement.

### Chocs

- Blocus : coupe des liaisons maritimes.
- Siège : isole un nœud.
- Guerre : réquisitions et risque accru sur certaines routes.
- Climat : récoltes modulées par région.
- Mauvaise organisation politique : coût de transaction (péages, insécurité, corruption, impôts arbitraires).

### Modes de production

Chaque production a plusieurs « recettes » (métier à bras, mule-jenny, métier mécanique ; charbon de bois ou coke). Un producteur adopte une recette si elle est connue localement et rentable aux prix locaux du travail, du capital et de l'énergie (thèse de Robert Allen). Les techniques se diffusent donc par plaques.

### Concurrence

- **Coût de revient** selon la recette, les prix des intrants et l'échelle.
- **Prix rendu** = coût + transport ; le moins cher rendu prend des parts, avec de l'inertie (habitudes, qualité, réseaux).
- **Entrée et sortie** : une perte durable entraîne la fermeture, donc chômage, exode et tensions sociales ; les profits élevés attirent des entrants.
- **Concentration** : les économies d'échelle font émerger cartels et trusts, et donc la question antitrust.
- **Concurrence entre régions** : cotonnades indiennes face au Lancashire, blé américain face aux campagnes européennes vers 1880.

### Boucle vers la géographie

Les entreprises s'implantent là où l'accès aux intrants et aux débouchés est meilleur. L'habitat suit l'emploi, la rente foncière monte, la ville s'étend, et l'agglomération attire d'autres industries (à la Krugman). Exemple de chaîne émergente attendue :

1. Le fret transatlantique devient moins cher.
2. Le blé américain arrive en Europe à bas prix.
3. Crise agricole et émigration.
4. Tarifs douaniers (Méline en France) et recompositions politiques.

## Finance et monnaie (phase ultérieure)

La finance viendra après une économie « réelle » stable, mais le modèle de données la prévoit dès le départ.

- **Propriétaire** pour chaque unité de production : un personnage, une famille, l'État, puis des sociétés par actions.
- **Capital** comptabilisé : machines, stocks, bâtiments.
- **Profits** suivis, réinvestis ou consommés. Le crédit s'intercalera plus tard entre épargne et investissement.
- **Archétype du financier** (type JP Morgan) : il contrôle des flux de capital plutôt que des usines. Il refinance, fusionne des compagnies ferroviaires, sauve le Trésor américain en 1895.
- **À terme** : banques, dette publique, étalon-or, crises financières.

## Technique et feuille de route

La simulation tourne en couches à des fréquences différentes, et le premier jalon est un prototype régional.

| Couche | Fréquence |
| --- | --- |
| Personnages, influence, crises | Jour |
| Prix, production, échanges | Mois |
| Démographie, usage du sol, villes | Année |

### Points de vigilance

- **Stabilité** : amortissement des prix et stocks tampons pour éviter oscillations, bulles et pénuries en cascade.
- **Performance** : un producteur représentatif par cellule et par secteur ; plus courts chemins précalculés, recalculés seulement quand le réseau change ; détail fin uniquement là où le joueur regarde.
- **Calibrage** : séries historiques (prix du blé, salaires, données de Maddison) pour vérifier que le modèle ne dérive pas.
- **Lisibilité** : l'interface et les visualisations comptent autant que le modèle.

### Étapes

1. Prototype sur une région (Angleterre 1750–1850) avec quatre biens : grain, textile, charbon, fer. Critère de réussite : le Lancashire s'industrialise tout seul.
2. Ajout des personnages et du graphe d'influence.
3. Extension à l'Europe, puis au monde.
4. Politique, géopolitique et conflits sociaux complets.
5. Monnaie, crédit et finance.

### Questions ouvertes

- Grille de la carte : hexagones ou Voronoï, et quelle taille de cellule ?
- Comment représenter les axes d'idées, et combien en faut-il ?
- Quelle part d'histoire imposée face à l'émergence pure ?
- Stack technique du moteur et du rendu de la carte.
