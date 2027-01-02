# Feuille de route

*Vue d'ensemble vivante, revue chaque semaine. Voir `methode.md` pour la façon de s'en servir.*

> **2026-12-22.** Le modèle a changé de base : tuiles d'un hectare, pops de 100, voxels (`objets.md`, D23 à D33). Le moteur Rust, Halifax et la maquette de Kettleford sont mis de côté. **Étape en cours : spécifier les objets**, un par conversation (classes, matériel de production, marché, etc.). Les jalons et chantiers ci-dessous datent d'avant et seront à revoir ensuite.

## Jalons

Chaque jalon a un critère de réussite. On ne passe au suivant que lorsqu'il est atteint, ou lorsqu'une décision l'a modifié.

| # | Jalon | Critère de réussite | Statut |
|---|---|---|---|
| J0 | Maquettes et fondations | Une vision et un modèle spatial arrêtés (`conception.md`, `fondations.md`) | ✅ atteint |
| J1 | **Une ville qui pousse parce que l'économie l'exige** | Kettleford, produite par le moteur Rust, croît sans dates fixes : les filatures naissent quand elles sont rentables, et les logements suivent l'emploi. Même graine, même résultat. | 🔨 en cours |
| J2 | Des propriétaires qui vivent | Familles, héritage, mariage, prestige ; la terre circule entre acteurs | à venir |
| J3 | Premier prototype jouable | Un personnage joueur achète, lotit, bâtit une filature avec les mêmes verbes que les PNJ | à venir |
| J4 | Échelle régionale | Plusieurs villes, un réseau régional, le détail paresseux, la vue régionale. Le Lancashire s'industrialise tout seul. | à venir |
| J5 | Personnages et influence | Le graphe d'influence, les idées comme positions, le relais de personnages | à venir |
| J6+ | Europe, monde, politique, finance | À découper le moment venu | flou, volontairement |

## Chantiers du jalon en cours (J1)

Seuls les premiers sont détaillés. La liste bougera.

| # | Chantier | Statut | Fiche |
|---|---|---|---|
| 00 | Carte des interactions (`interactions.md`) : relire et corriger le brouillon | ✅ terminé (D20, D21, D22) | — |
| 01 | Squelette Rust : espace de travail Cargo, temps, hasard à graine, tests de déterminisme | à cadrer | — |
| 02 | Prototype économique minimal : une ville, quelques biens, sans affichage, sortie en courbes. Objectif : vérifier tôt que l'émergence fonctionne. | ✅ terminé | `chantiers/02-boucle-economique.md` |
| 02b | Test de charge du moteur : 100 000 parcelles et 10 000 acteurs pendant 200 ans simulés, chronométrés | à cadrer, après 01 | — |
| 03 | Portage du relief, des champs et des chemins (maquette v4) en Rust | plus tard | — |
| 04 | Visionneuse web lisant l'export du moteur | plus tard | — |
| 05 | Croissance de la ville pilotée par l'économie | plus tard | — |
| 06 | Un village vivant en voxels : pops, trajets, fiches de sélection | ✅ terminé, sans les trajets animés (D54) | `chantiers/06-scene-village.md` |
| 07 | L'application V0.0.1 : la vallée du Gier, 1800-1810 | en cours, étape 2 à l'essai | `chantiers/07-application-v0-0-1.md` |

*Le 00 est une conversation de conception, sans code. Les 02 et 02b traitent les deux grands risques (émergence, performances) : à faire tôt.*

## Conception des domaines

En parallèle, sans limite, depuis le téléphone : voir `domaines/`. Les notions à mûrir en premier pour J1 sont l'« unité » de bâtiment (Bâti), les marchés et les établissements (Économie), et les groupes de population (Société).

## Chantier actif

**Le 07 : la V0.0.1 de l'application** (D74, `chantiers/07-application-v0-0-1.md`) : réunir le village et la circulation des marchandises sur un vrai morceau de la région Lyon - Saint-Étienne, 1800-1810 (D75). Étape 1, la vallée vide : validée, fluide sur téléphone. Étape 2, le peuplement : à l'essai chez l'auteur (`app/`).

- **Le 06 est clos** (2027-01-01, `chantiers/06-scene-village.md`) : une commune en voxels à la vraie échelle, dix pops en équilibre sur dix ans, une fiche pour chaque objet. L'auteur a arrêté là cette première modélisation ; les trajets animés sont au frigo.
- **Le 02 est clos** (`chantiers/02-boucle-economique.md`) : la boucle de base trouve des équilibres.
- **Conception prête à être essayée : la circulation des marchandises** (2027-01-01, `objets.md` §14.2). Pour la porter dans le prototype du village : passer l'économie du mois au jour, retirer la pop du marché, donner un propriétaire et un lieu à chaque stock, compter les trajets par tuile, puis animer (D72). Un village seul ne montre ni entrepôt, ni société de transport : il faudra au moins une ville et une mine.
