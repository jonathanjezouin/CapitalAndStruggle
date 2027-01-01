# Décisions

*Les choix tranchés. On n'y revient pas sans raison nouvelle ; si on y revient, on ajoute une ligne plutôt que d'effacer l'ancienne.*

| # | Date | Décision | Raison | Source |
|---|---|---|---|---|
| D01 | 2026-12-08 | Le joueur incarne une personne, pas un État. | Cœur de la différence avec les jeux de grande stratégie. | `conception.md` |
| D02 | 2026-12-08 | Pas de modèle de langage pour les PNJ : ce sont des agents à règles. | Maîtrise, coût, déterminisme. | `conception.md` |
| D03 | 2026-12-08 | Temps réel à vitesse variable, avec pause et ralentissement pendant les crises. | Une révolution se joue au jour près, une décennie calme en quelques minutes. | `conception.md` |
| D04 | 2026-12-08 | Prix formés localement, par nœud de marché, sans calcul d'équilibre global ; les marchandises circulent par arbitrage. | Prix régionaux émergents, chocs locaux. | `conception.md` |
| D05 | 2026-12-08 | Adoption des techniques selon la rentabilité locale (thèse de Robert Allen). | Les techniques se diffusent par plaques. | `conception.md` |
| D06 | 2026-12-09 | Aucun script historique : la simulation est autonome, un scénario n'est qu'un état initial. | L'histoire peut diverger ; cohérence plutôt que reproduction. | `fondations.md` §1 |
| D07 | 2026-12-09 | Le joueur agit avec les mêmes verbes que les PNJ. | Pas de mécanique réservée au joueur. | `fondations.md` §1 |
| D08 | 2026-12-09 | L'influence par les idées ne concerne que les intellectuels. | Chaque profil a ses propres objectifs. | `fondations.md` §1 |
| D09 | 2026-12-09 | La forme de la ville résulte d'un processus : relief, puis chemins, puis champs avec propriétaires, puis lotissements. | Leçon des maquettes v3 et v4. | `fondations.md` §2 |
| D10 | 2026-12-09 | **[Remplacée par D23, D24]** La parcelle (polygone convexe avec propriétaire, usage et histoire) est l'objet spatial central. | Mémoire du sol, marché foncier. | `fondations.md` §3.2 |
| D11 | 2026-12-09 | **[Remplacée par D23]** La grille de calcul en hexagones d'environ 1 km reste invisible et ne se possède pas. | L'hexagone visible rendait le jeu trop abstrait (maquette v1). | `fondations.md` §3.1 |
| D12 | 2026-12-09 | Détail paresseux mais persistant et déterministe ; le découpage en parcelles est déclenché par la simulation, jamais par la caméra. | Regarder un endroit ne doit pas changer la partie. | `fondations.md` §3.3 |
| D13 | 2026-12-09 | La simulation possède le contenu, le rendu en déduit l'aspect. Le décor et la déformation du plan n'existent qu'à l'affichage. | Séparer simulation et rendu. | `fondations.md` §7 |
| D14 | 2026-12-09 | Cœur de simulation en Rust, sans affichage, déterministe (hasard à graine, pas d'horloge, ordre d'itération stable). | Rejouer, sauvegarder, tester. | `fondations.md` §8 |
| D15 | 2026-12-09 | **[Remplacée par D32, pour le rendu]** Interface web (Canvas 2D puis WebGL), puis Tauri pour le bureau ; le cœur pourra être compilé en WebAssembly. | Continuité avec les maquettes. | `fondations.md` §8 |
| D16 | 2026-12-09 | Travail par jalons et chantiers, un seul chantier actif (voir `methode.md`). | Avancer seul sans se perdre. | — |
| D17 | 2026-12-16 | Le projet avance par un prototype qui s'agrandit, pas par une conception complète préalable. Chaque domaine entre d'abord en version naïve. | Les collisions entre concepts n'apparaissent qu'en faisant tourner ; un détail non vérifiable serait à refaire. | Conversation de méthode |
| D18 | 2026-12-16 | Neuf domaines de conception, qui se parlent uniquement par des grandeurs communes ; un seul domaine propriétaire par grandeur (`interactions.md`). | Permettre à un domaine de grossir sans casser les autres. | Conversation de méthode |
| D19 | 2026-12-16 | Deux rails : la conception est libre, le développement tenu par le jalon (un chantier à la fois, pas de code sans fiche validée). | L'auteur travaille seul, depuis son téléphone ; sa capacité de vérification est la limite. | Conversation de méthode |
| D20 | 2026-12-16 | Une seule hiérarchie de territoires. Les noms des niveaux dépendent des lois et de l'époque, et le découpage peut évoluer (colonisation, annexion, fusion). L'État est le niveau du haut ; il est administré par une organisation « gouvernement », avec une autorité pleine ou contestée. | Le plus simple et le plus lisible. | Chantier 00 |
| D21 | 2026-12-16 | Une organisation n'est pas un acteur : elle regroupe des personnages qui la dirigent à travers des postes. Seuls les personnages agissent. | Retour de l'auteur sur le chantier 00. | Chantier 00 |
| D22 | 2026-12-16 | Modèle générique des organisations validé comme base : type, postes (périmètre, pouvoirs, mode d'accès, titulaire), sections, membres, patrimoine, orientation (`domaines/personnages-idees.md`). | Une seule structure pour gouvernement, Église, syndicat, société… | Chantier 00 |
| D23 | 2026-12-22 | La tuile est l'unité de base du sol : un hexagone d'environ 100 m (un hectare), insécable, avec un seul type de sol et une seule altitude. Elle est toujours sélectionnable ; son contour s'affiche à la sélection ou sur demande. Remplace D10 et D11. | Une seule unité, comprise par le joueur ; distances et surfaces simples. | `objets.md` §2 |
| D24 | 2026-12-22 | Une parcelle est un ensemble de tuiles contiguës : un propriétaire, un usage, un seul type de bâtiment. Remplace D10. | Cumuler plusieurs types perdrait le joueur. | `objets.md` §3 |
| D25 | 2026-12-22 | Deux types bâtis pour l'instant : habitations et lieu de travail. Le marché, la distribution et le stockage restent à concevoir. | Simplification acceptable. | `objets.md` §3.1 |
| D26 | 2026-12-22 | Un trop grand écart d'altitude entre deux tuiles fait une rupture (falaise). Seul un ouvrage coûteux la franchit : rampe, pont, tunnel. Pas d'ouvrage piéton. | Paysages marqués, relief qui compte. | `objets.md` §2.2 |
| D27 | 2026-12-22 | Routes, voies ferrées et petites rivières traversent les tuiles, de centre à centre, dessinées en courbes. | Aspect naturel. | `objets.md` §4 |
| D28 | 2026-12-22 | Une pop = 100 habitants, sans exception, avec un seul patrimoine. Une pop bourgeoise est une « maison ». | La base est la base. | `objets.md` §8.1 |
| D29 | 2026-12-22 | Chaque personnage appartient à une pop ; une pop a au plus un chef et lui survit. | Penseurs et généraux peuvent n'en diriger aucune. | `objets.md` §8.2 |
| D30 | 2026-12-22 | Le jeu se joue sur la vraie Terre, avec des villes réelles. Trois niveaux politiques : État, région, commune, distincts des régions géographiques et culturelles. | Revendications, ancrage historique. | `objets.md` §5, §6 |
| D31 | 2026-12-22 | La classe d'une pop se déduit de ce qu'elle possède et de son métier. Le matériel de production fait partie du patrimoine. | Les passages entre classes viennent d'eux-mêmes. Règles à spécifier. | `objets.md` §8.4 |
| D32 | 2026-12-22 | Le jeu est rendu en 3D, en voxels générés par le code, avec une caméra libre. Remplace D15 pour le rendu. | Densité, relief et bâtiments se lisent ; choix de l'auteur sur essai comparé. | `objets.md` §11 |
| D33 | 2026-12-22 | La cible est l'ordinateur ; le téléphone sert aux essais et aux échanges. | Choix de l'auteur. | `objets.md` §11 |
| D34 | 2026-12-22 | Première économie : des lieux d'habitation où l'on consomme, des lieux de travail où l'on produit. Pas d'aristocrates pour l'instant ; travail salarié à la journée. | Simplifier pour faire tourner la boucle. | `objets.md` §14 |
| D35 | 2026-12-22 | Chaque lieu de travail a une caisse et appartient à une pop bourgeoise ; terres et logements ont eux aussi un propriétaire. | L'argent circule sans sortir de nulle part. | `objets.md` §14 |
| D36 | 2026-12-22 | Les prix suivent les stocks, les salaires suivent les places vides et les candidats. Un marché extérieur au bord de la carte achète et vend. | Boucle qui se corrige seule. | `objets.md` §14 |
| D37 | 2026-12-22 | Toute marchandise passe par le marché, qui sert de stock. Le transport coûte selon la distance, sans charretiers simulés au début. | Version simple. | `objets.md` §14 |
| D38 | 2026-12-22 | La ferme est un lieu de travail unique avec ses champs, même dispersés. Elle paie ses journaliers d'abord en nourriture, puis en argent. | Une pop paysanne travaille sur beaucoup de tuiles. | `objets.md` §14 |
| D39 | 2026-12-23 | Deux types de fermes : le hameau paysan (logement et travail sur la même tuile, la pop mange sa récolte) et la grande ferme (lieu de travail seul, journaliers salariés). Ajoute un troisième type bâti à D25. | Passer de l'un à l'autre libère des bras et nourrit l'exode rural. | `objets.md` §14 |
| D40 | 2026-12-23 | Une pop paysanne peut partir d'elle-même pour un meilleur salaire, rarement, sauf si le régime légal l'attache à la terre (servage). | Remarque de l'auteur. | `objets.md` §14 |
| D41 | 2026-12-23 | Trois régimes fonciers existent dans le modèle (servile, coutumier, libre), fixés par la loi. Seul le régime libre est développé pour l'instant ; les autres sont gardés pour les futures lois. | Le plus simple conceptuellement. | `objets.md` §14 |
| D42 | 2026-12-23 | Un bâtiment d'habitation a un propriétaire qui touche un loyer ; un bâtiment de production a un propriétaire, et des machines. | Clarification de l'auteur. | `objets.md` §14 |
| D43 | 2026-12-30 | Le sol et le bâtiment d'une parcelle ont un seul et même propriétaire. Les machines appartiennent à l'exploitant, qui peut louer les murs. | Séparer les deux ajouterait un loyer pour peu de jeu. | `objets.md` §14 |
| D44 | 2026-12-30 | Chaque champ est affecté à une ferme par un bail, au meilleur loyer offert, révisable après la récolte. Sans offre, friche. | Le regroupement des terres vient de lui-même. | `objets.md` §14 |
| D45 | 2026-12-30 | Le chiffrage de `objets.md` §14.1 sert de point de départ. | À régler par la simulation. | `objets.md` §14.1 |
| D46 | 2026-12-30 | La ville exporte ses vêtements vers le marché extérieur. Cinquième lieu de travail : le chantier, qui bâtit logements et lieux de travail. | Les besoins locaux n'emploient qu'une partie des bras. | `objets.md` §14.1 |
| D47 | 2026-12-31 | Les simulations d'essai restent courtes et simples : on cherche des équilibres sur une dizaine d'années, pas des trajectoires de 50 ans sur un morceau d'économie isolé. | Choix de l'auteur. | `chantiers/02-boucle-economique.md` |
| D48 | 2026-12-31 | Une seule forme de fiche pour tout objet sélectionné : titre, phrase « en clair », état, liens cliquables, argent, histoire. | Les choix des pops doivent être explicites et visibles. | `objets.md` §10 |
| D49 | 2027-01-01 | Une pop se dessine de près en dix silhouettes, et de loin avec une pastille de couleur au-dessus d'elles. | Une pop doit rester visible et sélectionnable à la vraie échelle. | `objets.md` §11 |
| D50 | 2027-01-01 | La scène du chantier 06 est à la vraie échelle : 547 tuiles, 2,7 km de large. La caméra s'ouvre sur le village. | Choix de l'auteur, plutôt que de rétrécir les champs. | `chantiers/06-scene-village.md` |
| D51 | 2027-01-01 | Le sol est dessiné en pente continue d'une tuile à l'autre ; seule une rupture se voit, en falaise (complète D26). | Un trait de marche dans un champ se confond avec une limite de parcelle. | `objets.md` §2.2 |
| D52 | 2027-01-01 | La rupture (falaise) commence au-delà de 12 m d'écart d'altitude entre deux tuiles voisines. | Choix de l'auteur, valeur de la maquette : en dessous, la pente reste continue et se franchit. | `objets.md` §2.2 |
| D53 | 2027-01-01 | Couleur de la pastille d'une pop, selon sa classe : bleu pour une ouvrière, vert pour une paysanne, prune pour une bourgeoise ; orange pour celle qu'on a choisie. | Validé par l'auteur ; couleurs distinctes aussi pour les daltoniens. | `objets.md` §11 |
| D54 | 2027-01-01 | Le chantier 06 s'arrête après la sélection et les fiches. Les trajets animés sont remis à plus tard. | Choix de l'auteur. | `chantiers/06-scene-village.md` |
