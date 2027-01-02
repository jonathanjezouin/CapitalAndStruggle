# Capital & Struggle : les objets du jeu

*Ce document est le modèle de référence. Les travaux antérieurs (moteur économique, Halifax, fiches de domaines) ne le suivent pas : en cas de contradiction, c'est lui qui compte. Décisions correspondantes : D23 à D33 de `decisions.md`.*

*Décisions sur l'unité de base de la carte, les parcelles, le réseau, les territoires, la propriété et les pops. Ce document précise `fondations.md` (§3 et §4) et le remplace quand ils divergent. Les maquettes actuelles (`vue-parcellaire`, `vue-flux`, `vue-pops`) ne suivent pas encore ce modèle : leurs parcelles sont des polygones libres. `tuile-habitations` essaie les règles du §3.4.*

---

## 1. Décisions

- **Deux unités de base, insécables partout** : la **tuile** pour le sol, la **pop** pour la population. Rien ne se coupe en dessous.
- **La tuile est un hexagone d'environ 100 m de large, à peu près un hectare.** Elle a un seul type de sol et une seule altitude.
- **Une parcelle est un ensemble de tuiles contiguës**, avec un seul propriétaire et un seul usage. Elle peut porter un seul type de bâtiment.
- **Tout se compte en tuiles** : distances, surfaces, placements, voisinages, territoires.
- **Les routes et les rivières vont de centre de tuile à centre de tuile**, en traversant les tuiles. Elles ne longent jamais les bords, et ne sont jamais dessinées droites.
- **Une pop = 100 habitants, dont 50 actifs, sans exception.** Chaque pop a un seul patrimoine.
- **Une pop bourgeoise est une « maison »** : la famille, ses associés, ses commis, ses contremaîtres, ses domestiques.
- **Chaque personnage appartient à une pop, et une pop a au plus un chef**, qui décide pour elle.
- **Les capacités se comptent en pops** : une parcelle bâtie a N places de pop, pour loger ou pour travailler.
- **Rien ne change sans un acte**, décidé par un personnage, une organisation ou un groupe de pops (§9).
- **Tout ce qu'on peut sélectionner est un objet**, avec une fiche commune (§10). **Ce qui est calculé est un calque.**

## 2. La tuile

### 2.1 L'atome du sol

| Attribut | Contenu |
|---|---|
| **Sol** | Un seul type : terre arable, prairie, lande, forêt, marais, roche, sable, eau (mer, lac). |
| **Altitude** | Une seule valeur par tuile. |
| **Sous-sol** | Gisement éventuel : charbon, minerai, pierre, argile. |
| **Climat** | Hérité de son groupe (§2.4). |
| **Parcelle** | Une seule, ou aucune là où rien n'est encore approprié en détail. |
| **Territoire** | Une seule commune, et par elle une région et un État ; une région naturelle ; une région culturelle. |
| **Histoire** | Les changements de sol et les actes qui l'ont touchée. |

Le joueur ne voit jamais de demi-tuile. Un marais asséché, ce sont des tuiles de marais qui deviennent des tuiles de prairie ou de terre arable.

### 2.2 Le relief, et les ruptures

- Chaque tuile a une altitude. Entre deux tuiles voisines, **l'écart d'altitude donne la pente**, qui pèse sur le coût des routes, des constructions et des cultures.
- **Au-delà de 25 m d'écart entre deux tuiles voisines (D76), là où une route ne peut pas être construite, l'écart devient une rupture** : falaise, escarpement, berge abrupte, gorge. Une rupture **bloque le passage** (pas de route, pas de chemin direct) et se **dessine** comme telle. En dessous du seuil, le sol est dessiné en pente continue d'une tuile à l'autre, sans marche ni trait (D51).
- Les ruptures donnent des **paysages déchirés** et lisibles : une ville haute et une ville basse, une vallée encaissée, un plateau qui ne se franchit qu'en quelques points. Le relief découpe les quartiers et dirige les réseaux.

### 2.3 Distances et voisinage

- Une tuile a six voisines. **Les distances se comptent en tuiles**, pondérées par la pente, les ruptures, le sol et le réseau.
- Les calculs de voisinage (quelles pops près de quel lieu de travail, diffusion d'une idée ou d'une épidémie) se font sur cette grille.

### 2.4 Échelle : les groupes de tuiles

À un hectare, le monde compte environ 15 milliards de tuiles. On ne les stocke pas une à une :

- **Conceptuellement, la tuile existe partout.**
- **En mémoire, une zone non détaillée est un groupe de tuiles identiques**, rangé en un seul enregistrement. Des groupes hexagonaux de tuiles hexagonales pavent exactement le plan (fleurs de 7, ou groupes plus grands, sur plusieurs niveaux).
- Le groupe porte ce qui varie lentement : climat, occupation dominante, propriété agrégée, pops agrégées.
- **Quand la simulation détaille une zone, on déplie le groupe** en tuiles individuelles, qui peuvent alors différer. La règle du détail paresseux s'applique (`fondations.md` §3.3) : déterministe, déclenché par la simulation et jamais par la caméra, et une zone dépliée le reste.

## 3. La parcelle

### 3.1 Un ensemble de tuiles

- **Une parcelle est un ensemble de tuiles contiguës**, une ou plusieurs.
- Elle a **un seul propriétaire** et **un seul usage** : champ, pâture, bois, lotissement, filature, gare, église, parc.
- Elle peut porter **un seul type de bâtiment**. **La règle est stricte** : cumuler plusieurs types sur une tuile perdrait le joueur.
- **Deux types bâtis pour l'instant : habitations et lieu de travail** (noms provisoires). Les boutiques ne sont pas représentées. Seule exception, mal définie : la tuile du **marché**, au centre-ville. Elle sera revue avec la circulation des marchandises (tuiles de distribution, de stockage).
- **Ordres de grandeur** : une cour ou une petite rangée de maisons, 1 tuile ; une filature, 1 à 3 tuiles ; un champ, 3 à 20 tuiles ; un grand domaine, des centaines. Mesuré sur la maquette `vue-pops`, Kettleford compte 42 tuiles habitées en 1750 et environ 150 en 1850, avec 3 à 4 pops par tuile en médiane et 10 au maximum.
- Les maisons dessinées dans une parcelle sont du **décor**. Ce qui compte, ce sont ses **places de pop**.

### 3.2 Filiation

- **Découper** une parcelle, c'est répartir ses tuiles entre des parcelles filles, qui gardent sa trace.
- **Fusionner**, c'est réunir des parcelles voisines d'un même propriétaire en une parcelle qui garde leur trace.
- **Vendre** ne change que le propriétaire.
- **Changer d'usage** (champ, puis rangées ouvrières, puis filature, puis friche) s'écrit dans l'histoire de la parcelle.

On remonte toujours le temps : « cette filature occupe trois tuiles de l'ancien champ de Long Croft, découpé en 1797, vendu en 1805 ».

### 3.3 L'apparition des parcelles

**Sur une terre ancienne**, l'état initial d'une zone dépliée vient d'une **histoire accélérée** :

1. **Les lieux habités** : villages et hameaux près de l'eau et aux carrefours, selon la densité du groupe.
2. **Les chemins** entre eux, qui suivent la pente et contournent les ruptures.
3. **Le paysage agraire autour de chaque village**, selon le type porté par le groupe : champs ouverts en longues bandes de tuiles, bocage en petits enclos irréguliers, terrasses de montagne, petites parcelles méditerranéennes, grands domaines.
4. **Les propriétaires** selon la structure portée par le groupe : réserve du seigneur, terres de l'Église, parcelles paysannes, communaux sur les terres pauvres ou éloignées.
5. **Quelques générations accélérées** : héritages, ventes, partages. Le partage égal émiette, le droit d'aînesse garde entier.

Le résultat reste **cohérent avec le groupe** : s'il annonce 60 % au seigneur, les parcelles lui donnent environ 60 % des tuiles.

**Sur une terre vierge ou transformée** (défrichement, assèchement d'un marais, colonisation), un **acte** désigne un ensemble de tuiles, éventuellement change leur sol, puis les groupe en parcelles selon sa règle :

- **en grille** : blocs réguliers de tuiles, sans égard au relief ;
- **en bandes perpendiculaires à l'eau** : chaque parcelle touche la rivière ou le canal de drainage ;
- **en grands lots** concédés.

Avant l'acte, la terre n'est pas vide : des pops l'utilisent (pêche, pâture, bois, chasse), avec des droits d'usage que l'acte peut éteindre.

### 3.4 La tuile d'habitations

Une tuile d'habitations est un **groupement de maisons** qui porte de 0 à 10 pops : hameau (1), village (2 à 3), quartier (4 à 6), tissu dense (7 à 10).

**On complète la tuile, on ne la redessine jamais.** Une nouvelle pop ajoute des maisons, puis des étages. Les maisons existantes gardent leur place, sauf travaux de voirie.

**Sa capacité est le plus petit de deux nombres** (valeurs d'essai) :

| Directions reliées | 0 | 1 | 2 | 3 | 4 | 5 | 6 |
|---|---|---|---|---|---|---|---|
| Places | 2 | 6 | 10 | 9 | 8 | 7 | 6 |

| Meilleure route | aucune | sentier | chemin | empierrée | pavée |
|---|---|---|---|---|---|
| Places | 2 | 2 | 4 | 7 | 10 |

Une route est donc nécessaire pour grandir, mais un carrefour loge moins de monde : **relier ou loger, il faut choisir**.

**Ouvrir une direction coûte de plus en plus cher en ville** : travaux × relief, plus une **expropriation proportionnelle aux pops logées** des deux côtés. Les maisons sur le tracé sont démolies, et les pops en trop sont délogées. Une percée tardive, à la Haussmann, est donc possible mais très coûteuse.

**Une nouvelle direction se branche sur le tracé existant sans le déplacer.** L'ordre d'arrivée des routes est gardé : la plus ancienne reste l'axe principal. Chaque bord a un point de passage fixe, commun aux deux tuiles.

**La classe de la route est un acte ; son habillage est déduit** : trottoirs et réverbères apparaissent avec la densité.

## 4. Le réseau et l'eau

### 4.1 Routes, chemins, voies

- **Une route est une suite de liens entre centres de tuiles voisines.** Elle traverse les tuiles ; elle ne longe pas leurs bords.
- Elle ne consomme pas la tuile : c'est un **droit de passage** sur les tuiles et les parcelles qu'elle traverse.
- **Coût et tracé** : la pente entre tuiles pèse, une rupture bloque. Les routes contournent les escarpements, montent en lacets, passent les rivières aux gués et aux ponts. Une rupture ne se franchit que par un ouvrage coûteux (rampe taillée, pont, tunnel). Il n'y a pas d'ouvrage réservé aux piétons.
- **Nature** : sentier, chemin, route, rue, canal, voie ferrée, chacun avec sa capacité et son propriétaire (paroisse, compagnie de péage, compagnie de canal ou de chemin de fer, État).
- **Dessin** : jamais droit. Le tracé passe par les centres des tuiles, puis il est **lissé en courbe** et légèrement déformé. Les routes gardent ainsi l'air organique de la vue parcellaire.

### 4.2 Les eaux

- **La mer et les lacs** sont des **tuiles d'eau**.
- **Tous les cours d'eau** sont, comme les routes, des **suites de liens entre centres de tuiles**, dessinées en courbes, avec un type qui fixe leur largeur et leur trafic (D78) : fleuve, rivière, ruisseau, canal.
- **Un fleuve remplit sa tuile** : rien ne s'y bâtit, et il faut un pont pour le franchir. Une rivière, un ruisseau ou un canal laisse sa tuile utilisable.
- **Une direction d'une tuile ne porte qu'une voie** (D83) : rivière, canal, route ou rail. Deux voies d'une même vallée passent sur des tuiles voisines. Aménager une rivière la transforme en canal ; un canal peut aussi être creusé en pleine terre, c'est le même objet.
- **Croisement** (D84) : une route croise une rivière ou un canal au centre d'une tuile, par un pont.
- Les cours d'eau naturels suivent la pente, d'altitude en altitude, et forment des bassins versants.
- Une tuile traversée par une rivière peut porter un moulin, un pont, un gué ; ses voisines basses peuvent être inondables.

## 5. Les territoires

### 5.1 Politiques

Trois niveaux emboîtés, chacun avec une autorité qui légifère, décide et prélève :

| Niveau | Exemples de compétences |
|---|---|
| **État** | Lois nationales, impôt, douane, armée, monnaie. Il peut avoir des colonies ou des dépendances. |
| **Région** (comté, province, département) | Justice, administration, circonscription électorale. |
| **Commune** (ou paroisse) | Unité de base des décisions locales : état civil, assistance aux pauvres, communaux, actes locaux. |

Un territoire est un **ensemble de tuiles**, et sa frontière suit leurs bords. Une frontière ne bouge que par un acte : traité, annexion, réforme administrative.

### 5.2 Géographiques

- **Les régions naturelles** (vallée, plateau, île, bassin houiller) se calculent à partir du relief, de l'eau et du sous-sol.
- **Les régions historiques et culturelles** ont un nom, une mémoire, une identité. Leur population se lit dans les pops qui y vivent : langue, religion, culture.
- **Une revendication** naît de l'écart entre une région culturelle et les territoires politiques qui la découpent, portée par des personnages et par l'opinion des pops.

### 5.3 Calculés

**La ville** (tache bâtie continue), le quartier, le bassin d'emploi : des calques avec un nom, sans propriétaire ni autorité. **Une ville n'est pas une commune** : faire d'une agglomération une commune est un acte politique.

## 6. La vraie Terre

Le jeu se joue sur **la Terre réelle, avec des villes réelles**.

- **Le physique** vient de données mondiales : altitude, côtes, rivières, climat, ramenées aux tuiles et à leurs groupes.
- **L'humain en 1750** vient en partie de reconstructions historiques (population, cultures et villes sur grille, listes de villes anciennes, atlas des frontières), et en partie de **tables écrites à la main par grande région** : paysage agraire, structure de la propriété, régime politique, religion, langue.
- **Seule la zone de départ du scénario est dépliée au début**, par exemple une ville et sa campagne. Le reste se déplie quand la simulation en a besoin.

## 7. Propriété, occupation, juridiction

| Relation | Sur quoi | Exemple |
|---|---|---|
| **Posséder** | Parcelles et ce qui est bâti dessus, établissements, parts | La maison Holt possède la filature et deux parcelles de rangées. |
| **Occuper, utiliser** | Places de logement, droits d'usage, droits de passage | Une pop loue une place dans une rangée et paie un loyer. Des pops font paître leurs bêtes sur la lande commune. |
| **Gouverner** | Territoires | La commune gère l'assistance aux pauvres. L'État vote les lois et peut exproprier. |

- **Chaque parcelle a un seul propriétaire à un moment donné** : une pop (par son patrimoine), une organisation, une commune ou l'État.
- **Chaque tuile est dans un seul territoire à chaque niveau.**
- **On peut posséder sans gouverner, et gouverner sans posséder.**
- **Les droits d'usage** sont la couche la plus conflictuelle : enclosures, assèchements et arpentages les éteignent.
- **Là où rien n'est déplié**, la propriété reste agrégée sur le groupe de tuiles.

## 8. Pops et personnages

### 8.1 La pop

| Attribut | Rôle |
|---|---|
| **Taille** | 100 habitants, dont 50 actifs. Toujours. |
| **Classe, métier** | Ouvriers de filature, artisans, journaliers, paysans, bourgeois, aristocrates… Ils fixent les places possibles et les besoins. |
| **Culture** | Langue, religion, origine. |
| **Logement** | Une place dans une parcelle d'habitation. |
| **Travail** | Une place dans une parcelle de travail, ou aucune. Les bourgeois et les aristocrates vivent de leur patrimoine. |
| **Patrimoine** | Un seul par pop. Épargne pour une pop ouvrière ; parcelles, établissements et parts pour une maison bourgeoise. |
| **Argent** | Revenus (salaire, loyers, ventes, dividendes), dépenses (loyer, nourriture, vêtements, combustible, puis instruction et prestige), épargne. |
| **Opinions, conscience** | Se diffusent entre pops voisines ou collègues. |
| **Mémoire** | Les événements vécus : licenciement, grève, perte d'un droit, expulsion. |

**La pop bourgeoise est une « maison »** au sens ancien : la famille, ses associés, ses commis, ses contremaîtres, ses domestiques. Cent personnes, un patrimoine, un chef. Une ville comme Kettleford compterait une trentaine de maisons bourgeoises, environ 7 % de la population.

**Ce qu'une pop décide seule** : changer de travail, changer de logement, partir. Chaque mois, elle a une probabilité de réévaluer sa situation, plus forte si elle est au chômage, mal payée, loin ou mal logée.

**La concurrence vient de l'autonomie** : les pops ouvrières se disputent les places, les maisons bourgeoises se disputent les bras, les clients et les locataires.

**Changer de classe** est exceptionnel et demande des conditions réunies : épargne, instruction, occasion.

**Les actes collectifs** (pétition, grève, émeute, départ) se déclenchent quand le mécontentement d'un groupe de pops dépasse un seuil, et passent par leur personnage.

**Hors des zones dépliées**, les pops restent agrégées dans les groupes de tuiles, et se déplient en pops de 100 avec la zone.

### 8.2 Le personnage

- **Chaque personnage appartient à une pop** et **une pop a au plus un chef** : le filateur pour sa maison, le meneur pour sa pop de fileurs, le lord pour sa maison aristocratique. Un penseur en exil ou un général peut n'en diriger aucune.
- **Le chef décide pour sa pop** : acheter, vendre, bâtir, embaucher, fixer un salaire pour une maison bourgeoise ; parler, négocier, appeler à la grève pour une pop ouvrière.
- **Il partage le milieu et les opinions de sa pop** et en tire sa légitimité.
- **Il peut émerger** quand une pop sans chef rencontre une niche : meneur de grève, contremaître qui fonde sa propre maison.
- **La pop survit à son chef** : à sa mort, un héritier ou un successeur prend la tête de la pop et de son patrimoine.

### 8.3 Pistes, pas encore décidées

- **Mort** : un taux périodique, qui varie selon les conditions (manque de biens de consommation, maladie, conditions de travail).
- **Naissance** : un tirage anonyme. À chaque période, chaque pop a une probabilité de naissance, de même nature que celle de mort ; si le tirage tombe juste, une nouvelle pop apparaît. Pas de filiation entre pops. *Préférence de l'auteur, à affiner.*
- **Où apparaît la nouvelle pop** : sur une place libre de la même tuile, sinon au plus près, sinon elle est sans logement et peut partir. *Principe accepté.*
- **Avec quoi elle commence** : la culture de la pop d'origine, et **aucun patrimoine**. *À affiner.* Le matériel (outils, machines) sera produit, acheté et usé dans le jeu : une pop qui naîtrait équipée créerait du matériel hors de toute production.
- **Qui représente la pop** : très majoritairement des hommes dans les sociétés patriarcales, puis une part croissante de femmes à mesure que les lois le permettent. Tant que les lois ne sont pas adaptées, une pop représentée par une femme subit plus de mécontentement.

### 8.4 Les classes

*Principe accepté, règles à spécifier.* La classe n'est pas une étiquette fixe : elle **se déduit** de deux choses.

- **Ce que la pop possède.** Son patrimoine comprend l'argent, les parcelles, les bâtiments et **le matériel de production**. Ce qui compte : ne posséder que sa force de travail, posséder de quoi travailler soi-même (outil, métier à tisser, terre), ou posséder de quoi faire travailler les autres.
- **Son métier** : fileur, commis, artisan, paysan, négociant.

Un commis et un fileur ne possèdent rien l'un et l'autre, mais n'ont ni le même métier ni la même vie. **Les passages viennent d'eux-mêmes** : l'artisan ruiné vend son matériel et devient ouvrier ; celui qui embauche devient bourgeois.

## 9. Les actes

Une situation initiale, puis rien ne change sans un acte. Chaque acte a un **auteur** (personnage, organisation ou groupe de pops), un **objet** (tuiles, parcelles, pops, territoire), des **conditions** et des **effets**, écrits dans l'histoire des objets touchés. Le joueur et les personnages non joueurs disposent des mêmes actes.

| Famille | Exemples |
|---|---|
| **Terre** | Vendre, acheter, louer, bâtir, démolir, découper ou fusionner des parcelles |
| **Transformation du sol** | Défricher, assécher, drainer, irriguer : des tuiles changent de sol. C'est un chantier qui dure, coûte de l'argent et des bras, et peut être fait par l'État, concédé à une compagnie ou encouragé par une loi. |
| **Découpage d'un territoire** | Décision politique qui redistribue des droits : loi nationale, acte local, arpentage, expropriation |
| **Économie** | Ouvrir un établissement, embaucher, fixer un salaire, agrandir, fermer |
| **Collectif** | Pétition, grève, émeute, adhésion, départ |
| **Politique** | Voter une loi, fonder une commune, déplacer une frontière |

Un chef d'État qui veut assécher un marais désigne des tuiles, ou un élément géographique nommé qui est un ensemble de tuiles (« le marais de Chat Moss »). L'acte change leur sol au fil du chantier, puis les groupe en parcelles selon sa règle.

## 10. La fiche commune et la sélection

Chaque objet sélectionnable remplit les mêmes rubriques : **identité**, **lieu**, **état**, **relations**, **histoire**, **affichage** (fiche et surlignage), **actes possibles**.

| Objet sélectionné | Fiche | Sur la carte |
|---|---|---|
| **Tuile** | Sol, altitude, sous-sol, parcelle, territoires, histoire | La tuile, ses ruptures avec ses voisines |
| **Parcelle** | Propriétaire et prédécesseurs, usage, places, filiation | Ses tuiles et son contour |
| **Pop** | Classe, métier, patrimoine, argent, opinions, mémoire, personnage | Son logement, son travail, son trajet |
| **Personnage** | Pop dirigée, famille, réputation, idées | Le patrimoine de sa pop |
| **Tronçon de route** | Nature, charge, propriétaire | Les pops et charrettes qui l'empruntent |
| **Territoire** | Autorité, lois, population | Ses tuiles et sa frontière |

**Gabarit de la fiche** *(D48 ; maquette : `prototypes/fiches` ; en situation : `prototypes/village`)*, le même pour tous les objets et dans cet ordre :

1. **Titre** : type, taille, nom.
2. **En clair** : une phrase qui dit ce que fait l'objet et pourquoi. Elle vient de la simulation, qui garde la raison de chaque choix.
3. **État** : besoins pour une pop, places et stock pour un bâtiment, sol et altitude pour une tuile.
4. **Liens** : logement, travail, propriétaire, exploitant. Chacun est cliquable et ouvre sa fiche.
5. **Argent, par mois** : entrées, sorties, reste.
6. **Histoire** : les derniers actes.

Les **actes possibles** s'ajouteront en bas quand le joueur pourra agir.

Un clic désigne l'objet le plus précis sous le curseur. Un deuxième clic au même endroit remonte d'un niveau (de la pop à la parcelle, de la parcelle à la tuile, de la tuile à la commune).

## 11. Le style visuel

- **3D en voxels**, dans l'esprit de *Station to Station*. Référence : `prototypes/essai-styles` (`voxels.js`, `train.html`).
- **Tout est généré par le code**, à partir de l'état du jeu : pas de modèle fait à la main par défaut. Personnages expressifs, animations fines et monuments pourront demander des retouches.
- **Tailles de voxel essayées** : 1 m pour le sol, 75 cm pour les bâtiments, 50 cm pour les véhicules.
- **Caméra libre** : tourner, incliner, déplacer, zoomer. C'est elle qui permet de voir ce qu'un bâtiment masque, y compris les flux.
- **La densité et l'époque se lisent sur le bâti** : chaume, puis tuile, puis ardoise ; maisons basses, puis étages.
- **Une pop se voit à toutes les distances** : dix silhouettes de près, une pastille de couleur au-dessus d'elles de loin (D49). Bleu pour une pop ouvrière, vert pour une paysanne, prune pour une bourgeoise, orange pour celle qu'on a choisie (D53).
- **Cible : l'ordinateur.**
- **Reste à prouver** : la fluidité à l'échelle d'une ville entière, et la simplification de ce qui est loin.

## 12. Calques

Charge du réseau, mouvement des pops et des charrettes, densité, classes, chômage et revenus, relief et ruptures, sols, villes, régions naturelles, régions culturelles, territoires politiques, propriétaires, âge des parcelles bâties.

## 13. Questions ouvertes

1. **Le marché** : ~~où une pop achète-t-elle~~ (§14.2), et comment se forment les prix ? (Q13)
2. ~~**Le seuil de rupture**~~ : tranché, 25 m (D76).
3. **Les places par tuile** : les valeurs du §3.4 sont à régler en jouant. Combien de pops travaillent sur une tuile de travail ?
4. **Les classes** : quelles classes exactement, et à partir de quels seuils de patrimoine passe-t-on de l'une à l'autre (§8.4) ?
5. **Les ménages mixtes** (le père journalier, les enfants fileurs) : une pop, ou deux ?
6. **Les groupes de tuiles** : quelles tailles, combien de niveaux ?
7. **Les juridictions qui se chevauchent** (paroisse religieuse et commune civile, seigneuries) : plus tard.
8. ~~**La tuile du marché**~~ : tranché, place publique pour le détail, entrepôt pour le gros (§14.2).
9. **La naissance dans une maison bourgeoise** : une pop sans patrimoine, donc de quelle classe et de quel métier (§8.3) ?
10. **Expropriation** : faut-il des percées tardives plus chères que dans la maquette ? Pas tranché.
11. **Le matériel de production** : quels objets, comment sont-ils produits, vendus, usés, et où sont-ils placés ?

## 14. L'économie de base

*Première version, volontairement simple (D34 à D38). Les valeurs sont à régler.*

- **Consommation d'une pop**, dans l'ordre : nourriture, logement, chauffage, vêtements. Les attentes augmentent avec la classe. Unité : ce qu'une pop consomme en un mois.
- **Lieux de travail** : ferme, mine de charbon, atelier ou filature, marché.
- **Propriété** : lieux de travail, terres et logements ont un propriétaire, une pop bourgeoise au départ. L'employeur paie les salaires, vend et garde le profit ; le bailleur touche les loyers.
- **Ajustements** : stock bas, prix en hausse ; places vides, salaire en hausse ; candidats nombreux, salaire en baisse.
- **Changer de travail** : au-delà d'un seuil de mécontentement, la pop compare les lieux de travail accessibles. Sans place libre, elle reste, même mal payée.
- **Distance maximale d'embauche** : une heure de marche, environ 40 tuiles par la route, moins en pente.
- **Marché** : voir §14.2 (D62, D64), qui remplace la première version où tout y passait et y était stocké. Un marché extérieur, au bord de la carte, achète et vend.
- **Ferme** : un lieu de travail et ses champs, même dispersés (plusieurs parcelles). La pop est embauchée par la ferme et va au champ du moment. Elle est payée d'abord en nourriture, puis en argent.
- **Fiche d'une pop** : trajet, besoins couverts ou non, arbitrage écrit en clair, avec sa raison. On la sélectionne depuis son logement ou son travail.

- **Hameau paysan** : logement et travail sur la même tuile, environ 70 tuiles de champs par pop. **Grande ferme** : lieu de travail seul, environ 150 tuiles par pop. Ordres de grandeur de mémoire, à vérifier et à régler. Maquette à l'échelle : `prototypes/campagne`.

**Proposé, pas encore tranché** :

- **Trois rôles, en ville comme à la campagne** : propriétaire du sol (touche le loyer), exploitant (caisse, matériel, récolte), travailleur. Au hameau, la même pop est exploitante et travailleuse.
- **Un régime foncier, fixé par la loi de l'État** *(tranché, D41 ; seul le régime libre est développé)* : servile (pop attachée, part de récolte ou corvée), coutumier (redevance fixe, pas d'expulsion), libre (loyer négocié, vente et expulsion possibles). L'aristocratie s'y ajoutera plus tard comme propriétaire à privilèges, sans changer le système.
- **Une exploitation est une liste de parcelles** : regrouper, c'est passer des parcelles d'une liste à l'autre.
- **Hameau vide** : les terres reviennent au propriétaire, qui les confie à un voisin, les regroupe ou les laisse en friche. Le bâtiment peut être réoccupé, sinon il tombe en ruine.
- **Marchandise** : le hameau garde sa nourriture ; le surplus va au marché du bourg le plus proche. Un village n'a pas forcément de marché.
- **Clergé et notables au village** : des personnages, pas des pops de 100. *Remis à plus tard.*
- **Sol et bâtiment** *(tranché, D43)* : un seul propriétaire pour les deux (conforme au §7). Les machines appartiennent à l'exploitant, qui peut être locataire des murs.
- **Affectation des champs, par bail** *(tranché, D44)* : chaque parcelle de champ a un propriétaire et une ferme qui l'exploite. Au départ, chaque ferme reçoit les champs les plus proches, selon ses bras. Ensuite, seul un acte change l'affectation, après la récolte : le propriétaire loue à la ferme qui offre le meilleur loyer. L'offre baisse avec la distance et suppose des bras disponibles. Sans offre, friche.

### 14.1 Chiffrage de départ (D45)

*Calcul : `prototypes/comptes/comptes.py`. Ordres de grandeur de mémoire (Angleterre, fin du XVIIIe siècle), à vérifier et à régler. Comptes statiques : la stabilité reste à prouver par simulation.*

- **Unité** : 1 part = ce qu'une pop journalière consomme en un mois. Montants en livres, par pop et par mois.
- **Ouvriers** : salaire 45 ; nourriture 27,5, logement 5, chauffage 3,3, vêtements 6,6 (marge du marché de 10 % comprise). Reste 2,6.
- **Bourgeois** : 2 parts de nourriture, 3 de chauffage, 6 de vêtements, logement 20, soit environ 125.
- **Production par pop et par mois** : hameau 1,5 part de nourriture (il en mange 1) ; grande ferme 3 ; mine 25 parts de chauffage (volontairement sous le réel) ; atelier 12 parts de vêtements ; filature 40 (dont 5 parts de charbon consommées). ~~Marché : 1 pop pour 20 pops clientes~~ (D64 : aucune pop au marché).
- **Constats** : une ville de 30 pops demande 64 hameaux ou 16 pops de grandes fermes ; fermage de 140 tuiles, 12 en hameaux contre 14 en grande ferme ; si le prix des vêtements tombe de 6 à 3,5, la filature gagne encore 10 et l'atelier perd 18.
- **Trou repéré** : les besoins locaux n'emploient qu'environ 12 des 28 pops ouvrières de cette ville. La ville exporte donc ses vêtements, et le **chantier**, cinquième lieu de travail, bâtit logements et lieux de travail (D46).

### 14.2 La circulation des marchandises

*Conception du 2027-01-01 (D55 à D73). Chiffres de mémoire, à vérifier et à régler.*

**Le temps et les unités**

- **Temps** (D55, D58) : horloge à l'heure, économie au jour. Chaque jour, produire, consommer, transporter ; chaque semaine, paie, achats, prix ; chaque mois, loyers, salaires, embauches ; chaque année, récolte.
- **Ration** (D58) : ce qu'une pop ouvrière consomme en un jour. 1 part par mois du §14.1 = 1 ration par jour. On affiche la consommation par jour et le stock, en unités.

**La propriété et les stocks**

- **Propriété** (D59) : ce qui est dans un bâtiment appartient à son exploitant, ce qui roule appartient à l'expéditeur, la vente a lieu à l'arrivée.
- **Réserves** (D61) : une pop garde une semaine, une entreprise un mois (matières et invendus), un marchand ce que contient son entrepôt. Exception, la ferme : sa grange garde la récolte, vendue au fil de l'année. Une pop remplit sa semaine dans l'ordre des besoins, puis garde le reste en argent. Seul le marchand spécule.

**La laine** (D79)

- Les prairies donnent de la laine, une fois par an ; les ateliers de vêtements la consomment. Quantités à régler (`chantiers/07-application-v0-0-1.md`).

**Les marchés**

- **Détail** (D62, D64, D65) : une place publique, propriété de la commune (§7). Une fois par semaine, les vendeurs (fermes, hameaux, usines, marchands) y apportent leur marchandise à leurs frais et gagnent de l'argent quand une pop achète. Le marché n'achète rien, n'emploie personne, n'a pas de stock ; l'invendu reste au vendeur. Un seul prix par marchandise et par marché ; les ventes se partagent au prorata de ce que chacun propose.
- **Étendue du détail** : 20 tuiles par la route, sans temps ni coût de trajet pour la pop, et 50 pops clientes au plus par place. Une ville a donc plusieurs marchés : environ 3 pour 150 pops, 10 pour 500.
- **Gros** (D56, D62, D65) : un entrepôt privé, exploité par un marchand bourgeois, qui emploie des pops. Il achète aux producteurs, fournit les marchés et les usines. Ce n'est pas un passage obligé : tout producteur peut vendre directement. Aucun périmètre : on vend là où le prix, transport déduit, est le meilleur.
- **Entre villes** : les marchands comparent les prix de leur entrepôt à ceux des autres marchés et expédient si l'écart paie le transport (D04). Le marché extérieur est un entrepôt au bord de la carte.

**Le transport**

- **Qui livre** (D63) : le vendeur, en y passant ses propres jours de travail, sans malus ; ou une société de transport, payée en argent.
- **Un trajet** (D69) : une pop qui va travailler et revient, ou un chargement : 100 rations de nourriture, 50 de charbon (volumineux), 1 000 de vêtements (léger) ; un peu plus petit si c'est périssable. C'est une unité de calcul, environ huit charrettes et non un train : un chargement incomplet compte en proportion, et rien n'attend d'être plein.
- **Coût** (D66, D69) : trajets × tuiles × coût du type de voie. En jours de pop par chargement et pour 100 tuiles (10 km) : chemin 2, route pavée 1,5, canal 0,5, chemin de fer 0,2. À comparer à la production d'un chargement : nourriture 33, charbon 2, vêtements 25.
- **Voies** (D66) : des types, sans niveau de qualité, chacun avec sa capacité et son coût par tuile. L'utilisation se calcule pour chaque voie, tuile par tuile. Capacités de départ, en trajets par jour : chemin 20, pavée 100, canal 100, voie simple 500, double voie 2 000.
- **Dépassement** (D67) : 10 % de trajets en trop = 10 % de coût et de temps en plus, pops et marchandises confondues. Une pop peut ainsi dépasser l'heure de trajet et perdre l'accès à son emploi. *Proposé* : les choix se font sur la charge moyenne des 30 derniers jours, pour éviter les oscillations.
- **Lieu d'échange** (D68) : obligatoire pour changer de type de transport, avec un coût fixe, 1 jour de pop par chargement au départ.
- **Entretien** (D71) : gratuit pour l'instant, et pas de construction de voies.

**La société de transport** (D70)

- **Dépôt** : son seul lieu de travail, et un lieu d'échange. Le nombre de pops suit l'activité. Exemple, une mine de 10 pops livrant à 20 km occupe 20 pops par chemin, 5 par canal, 2 par rail.
- **Gares, quais, terminaux** : une tuile, un lieu d'échange, sans pop. Un lieu sans équipement n'est pas desservi par le canal ou le rail.
- **Rayon** : 500 tuiles (50 km) le long des voies, sur tous les types de voies. Au-delà, il faut un second dépôt.
- **Stock** : aucun à elle ; une marchandise en transit reste à l'expéditeur.

**La concurrence entre transporteurs** (D73)

- **Concurrence** : les voies sont ouvertes à toutes les sociétés. Plusieurs dépôts peuvent couvrir la même zone, le vendeur choisit le moins cher, et il peut toujours livrer lui-même par la route, ce qui plafonne le tarif.
- **Tarif** : il baisse si le dépôt a des bras inoccupés, il monte s'il refuse des chargements (même logique que D36). Au plus bas, le salaire des pops ; au plus haut, ce que le vendeur perdrait à livrer lui-même. Un hameau tire d'une journée moins qu'un salaire (environ 1,25 £ contre 1,5) : il livre lui-même. Une mine ou une grande ferme en tire plus (environ 2,5 £) : elle a intérêt à payer.
- **Qui** : des pops ouvrières salariées au dépôt ; une maison bourgeoise propriétaire, qui peut aussi posséder une mine ou une filature. Plus tard, une pop voiturière possédant ses charrettes (petite bourgeoisie, §8.4), puis des sociétés publiques.
