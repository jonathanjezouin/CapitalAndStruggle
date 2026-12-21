# Capital & Struggle : les objets du jeu

*Décisions sur les objets simulés, le découpage de la carte, la propriété et les pops. Ce document précise `fondations.md` (§3 et §4) et le remplace quand ils divergent.*

---

## 1. Décisions

- **Tout ce qu'on peut sélectionner est un objet**, avec une fiche commune (§9). **Ce qui est calculé est un calque** : charge du réseau, congestion, densité, ville, région naturelle.
- **La tuile hexagonale est l'atome fixe du territoire.** Communes, régions, États et régions géographiques sont des ensembles de tuiles.
- **La parcelle est l'atome de la propriété**, là où la zone est détaillée. Elle ne change jamais de limites : on la découpe ou on la fusionne, et une nouvelle parcelle garde la trace des anciennes.
- **Le bâtiment occupe une parcelle.** La parcelle bâtie est le cœur de l'économie : lieu de vie, lieu de travail ou infrastructure.
- **Une pop = 100 habitants, dont 50 actifs.** C'est un jeton de taille fixe, autonome économiquement : elle gagne son argent, paie son loyer, achète ce dont elle a besoin, épargne.
- **Les capacités se comptent en pops** : un ensemble de logements a N places de pop, une filature a N places de pop. Le joueur ne voit ni postes ni mètres carrés.
- **Les personnages possèdent et décident. Chaque personnage est adossé à une pop** : il en est le représentant, le dominant ou l'élu.
- **Rien ne change sans un acte**, décidé par un personnage, une organisation ou un groupe de pops (§8).

## 2. Les trois sortes de découpage

### 2.1 Physique

| Niveau | Rôle |
|---|---|
| **Monde** | Le support de tout. |
| **Tuile** | Atome fixe. Porte l'état agrégé des zones non détaillées et sert d'index de voisinage. |
| **Parcelle** | Là où la simulation a détaillé : propriété, usage, histoire. |
| **Bâtiment** | Posé sur une parcelle. |

Le réseau court le long des limites de parcelles, ou des bords de tuiles là où rien n'est détaillé.

### 2.2 Politique

Trois niveaux emboîtés, chacun avec une autorité qui légifère, décide et prélève :

| Niveau | Exemples de compétences |
|---|---|
| **État** | Lois nationales, impôt, douane, armée, monnaie. Il peut avoir des colonies ou des dépendances. |
| **Région** (comté, province, département) | Justice, administration, circonscription électorale. |
| **Commune** (ou paroisse) | Unité de base des décisions locales : état civil, assistance aux pauvres, communaux, actes locaux. |

Un territoire est un ensemble de tuiles. Là où il y a des parcelles, chacune appartient à la tuile qui contient son centre : la frontière suit donc les limites des parcelles. Une frontière ne bouge que par un acte : traité, annexion, réforme administrative.

### 2.3 Géographique

Sur la même base de tuiles, mais indépendant du politique :

- **Les régions naturelles** (vallée, plateau, île, bassin houiller) se calculent à partir du relief, de l'eau et du sous-sol. Elles pèsent sur l'économie et les communications.
- **Les régions historiques et culturelles** ont un nom, une mémoire, une identité. Leur population se lit dans les pops qui y vivent : langue, religion, culture.

**Une revendication** naît de l'écart entre une région culturelle et les territoires politiques qui la découpent, portée par des personnages et par l'opinion des pops. Irrédentismes, nationalismes et sécessions en découlent sans script.

### 2.4 Calculé

**La ville** (tache bâtie continue), le quartier, le bassin d'emploi : ce sont des calques avec un nom, sans propriétaire ni autorité. **Une ville n'est pas une commune** : faire d'une agglomération une commune est un acte politique.

## 3. La tuile

### 3.1 Ce qu'elle porte

- **Le résumé du milieu physique** : altitude moyenne, pente, part d'eau, présence d'une rivière ou d'une côte, sol, climat, ressources.
- **L'état agrégé, là où rien n'est détaillé** : occupation du sol (forêt, lande, bocage, champs ouverts, désert), type de paysage agraire, structure de la propriété (par exemple 60 % au seigneur, 30 % aux petits propriétaires, 10 % de communaux), pops rurales.
- **Son appartenance** à une commune, et par elle à une région et un État ; à une région naturelle ; à une région culturelle.

### 3.2 Ce qu'elle ne porte pas

Le milieu physique n'est pas fait de tuiles. La tuile en garde un résumé pour le calcul et le territoire (§4).

### 3.3 Échelle

À 1 km, le monde compte environ 150 millions de tuiles. La grille a donc plusieurs niveaux : de grosses tuiles pour le monde, subdivisées en tuiles d'environ 1 km là où la simulation détaille, selon la règle du détail paresseux (`fondations.md` §3.3).

## 4. Le milieu physique

La vérité physique est faite de **champs continus** et de **tracés vectoriels**. La tuile n'en garde qu'un résumé.

| Élément | Modèle | Pourquoi |
|---|---|---|
| **Altitude, pente** | Champ continu, calculé à la demande en tout point (bruit et données) | Les parcelles et les chemins ont besoin de la pente exacte, pas d'une moyenne par kilomètre. |
| **Rivières** | Réseau de lignes, organisé en bassins versants (sources, confluents, embouchure), avec un débit | Une rivière en bords de tuiles ferait des zigzags. Les prés inondables, les moulins sur la berge et les ponts demandent un tracé précis. |
| **Côtes, lacs** | Polygones | Même raison : ports, digues, marais. |
| **Climat** | Champ grossier : température et pluie selon la latitude, l'altitude et la distance à la mer | Il varie lentement ; une résolution de quelques dizaines de kilomètres suffit. |
| **Sol, sous-sol** | Champs et gisements (charbon, minerai) | Le sous-sol décide des mines et des bassins industriels. |

C'est déjà ce que fait la maquette parcellaire : l'altitude est une fonction `HT(x,y)` et la rivière une courbe `ry(x)`, indépendantes de tout découpage.

## 5. La parcelle

### 5.1 Identité fixe, filiation

- Une parcelle **ne change jamais de limites**.
- **Découpage** : elle est remplacée par des parcelles filles, qui gardent sa trace.
- **Fusion** : des parcelles voisines d'un même propriétaire sont remplacées par une parcelle qui garde leur trace.
- **Vente** : seul le propriétaire change.
- **Changement d'usage** (champ, puis rangées ouvrières, puis filature, puis friche) : il s'écrit dans l'histoire de la parcelle.

On remonte toujours le temps par la filiation : « cette filature est sur l'ancien champ de Long Croft, découpé en 1797, vendu en 1805 ».

### 5.2 L'apparition des parcelles

Les parcelles n'existent pas partout. Elles apparaissent quand la simulation détaille une zone, de deux façons.

**Sur une terre ancienne, cultivée de longue date**, on produit un état initial crédible par une **histoire accélérée**, jouée à la création de la zone :

1. **Les lieux habités** : villages et hameaux placés près de l'eau, aux carrefours, à des distances régulières selon la densité de la tuile.
2. **Les chemins** entre eux, qui évitent les pentes et passent les rivières aux gués et aux ponts.
3. **Le paysage agraire autour de chaque village**, selon le type porté par la tuile :
   - **champs ouverts** : village groupé, deux ou trois grands champs découpés en lanières (Midlands, nord de la France, Allemagne) ;
   - **bocage** : petits enclos irréguliers et hameaux dispersés (Bretagne, ouest de l'Angleterre) ;
   - **enclos récents** : champs rectangulaires et haies droites ;
   - **montagne** : terrasses, prés de fauche, estives ;
   - **méditerranéen** : petites parcelles de vigne et d'olivier ;
   - **grands domaines** : quelques immenses parcelles (latifundia).
4. **Les propriétaires** selon la structure portée par la tuile : réserve du seigneur, terres de l'Église, lanières paysannes, communaux sur les terres pauvres ou éloignées.
5. **Quelques générations accélérées** : héritages, ventes, partages. Le partage égal entre héritiers émiette les parcelles ; le droit d'aînesse les garde entières.

Le résultat doit être **cohérent avec la tuile** : si elle annonce 60 % au seigneur, les parcelles produites lui en donnent environ 60 %.

**Sur une terre vierge** (Nouveau Monde, steppe, désert irrigué), les premières parcelles naissent d'un **acte d'arpentage** : une concession, une loi foncière, une compagnie de colonisation. La règle de découpage dépend de celui qui arpente, et elle se voit sur la carte :

- **la grille** : carrés réguliers, sans égard au relief (le système d'arpentage des États-Unis à partir de 1785) ;
- **les lanières perpendiculaires à la rivière**, chacune avec son accès à l'eau (les rangs de la vallée du Saint-Laurent) ;
- **les grands domaines concédés** : quelques immenses parcelles irrégulières (haciendas).

Avant l'arpentage, la terre n'est pas vide : des peuples l'occupent et l'utilisent. Leurs droits d'usage existent au niveau de la tuile, mais l'acte d'arpentage ne les reconnaît pas forcément. Ce conflit fait partie de l'histoire à simuler.

Dans les deux cas, le découpage est **déterministe**, déclenché par **la simulation et jamais par la caméra**, et une zone découpée **le reste**.

## 6. Propriété, occupation, juridiction

Trois relations à ne pas confondre :

| Relation | Sur quoi | Exemple |
|---|---|---|
| **Posséder** | Parcelles et ce qui est bâti dessus, établissements, actions | Lord Ashby possède Long Croft. Holt & Cie possède la filature. |
| **Occuper, utiliser** | Logements, ateliers, droits d'usage | Une pop loue un logement et paie un loyer. Des pops font paître leurs bêtes sur la lande commune. |
| **Gouverner** | Territoires | La commune gère l'assistance aux pauvres. L'État vote les lois et peut exproprier. |

- **Chaque parcelle a un seul propriétaire à un moment donné** : personnage, famille, organisation, commune ou État. Les routes et les terres publiques en ont un aussi.
- **Chaque tuile, et donc chaque parcelle, est dans un seul territoire à chaque niveau.**
- **On peut posséder sans gouverner, et gouverner sans posséder.**
- **Les droits d'usage sont la couche la plus conflictuelle** : c'est elle qu'une enclosure ou un arpentage supprime.
- **Là où rien n'est découpé**, la propriété reste agrégée sur la tuile, et se répartit au moment du découpage.

## 7. Pops et personnages

### 7.1 La pop

| Attribut | Rôle |
|---|---|
| **Taille** | 100 habitants, dont 50 actifs. Fixe. |
| **Classe, métier** | Fixent les emplois possibles et les besoins. |
| **Culture** | Langue, religion, origine. |
| **Logement** | Une place dans un ensemble de logements. |
| **Travail** | Une place dans un établissement, ou aucune. |
| **Argent** | Revenus (salaire ; pour les pops bourgeoises, revenus de leurs membres propriétaires), dépenses (loyer, nourriture, vêtements, combustible, puis instruction et prestige), épargne. |
| **Opinions, conscience** | Se diffusent entre pops voisines ou collègues. |
| **Mémoire** | Les événements vécus : licenciement, grève, perte d'un droit, expulsion. |

**Ce qu'une pop décide seule** : changer de travail, changer de logement, partir. Chaque mois, elle a une probabilité de réévaluer sa situation, plus forte si elle est au chômage, mal payée, loin ou mal logée.

**La concurrence vient de l'autonomie** : les pops se disputent les places, les établissements se disputent les bras, les boutiques les clients, les propriétaires les locataires. Il reste à décider où une pop achète : la boutique la plus proche, le marché de la commune ou le moins cher à distance égale.

**Changer de classe** est exceptionnel et demande des conditions réunies : épargne, instruction, occasion.

**Les actes collectifs** (pétition, grève, émeute, départ) se déclenchent quand le mécontentement d'un groupe de pops dépasse un seuil, et passent par un personnage qui en émerge (§7.2).

**Hors des zones détaillées**, des pops agrégées représentent beaucoup plus de monde, sans logement ni travail précis. Elles se découpent en pops de 100 quand la zone est détaillée.

### 7.2 Le personnage, adossé à sa pop

- **Chaque personnage appartient à une pop**, dont il est le représentant, le dominant ou l'élu : le meneur à sa pop de fileurs, le filateur à une pop bourgeoise, le curé à la sienne, le lord à la pop aristocratique.
- **Les personnages et les familles possèdent** : parcelles, bâtiments, établissements, actions. C'est là qu'est l'empire du bourgeois.
- **La pop est le milieu social** : niveau de vie, consommation, opinions, votes, mariages possibles. Une pop bourgeoise de 100 personnes regroupe une vingtaine de familles ; elle vit des revenus de ses membres.
- **Le personnage partage le milieu et les opinions de sa pop**, en tire sa légitimité, et peut la mobiliser.
- **Un personnage peut émerger d'une pop** quand une niche s'ouvre : meneur de grève, contremaître promu, fils d'artisan qui monte une affaire.

## 8. Les actes

Une situation initiale, puis rien ne change sans un acte. Chaque acte a un **auteur** (personnage, organisation ou groupe de pops), un **objet**, des **conditions** et des **effets**, écrits dans l'histoire des objets touchés. Le joueur et les personnages non joueurs disposent des mêmes actes.

| Famille | Exemples |
|---|---|
| **Terre** | Vendre, acheter, louer, bâtir, démolir, fusionner des parcelles |
| **Découpage d'un territoire** | Décision politique qui redistribue des droits : loi nationale, acte local, arpentage, expropriation |
| **Économie** | Ouvrir un établissement, embaucher, fixer un salaire, agrandir, fermer |
| **Collectif** | Pétition, grève, émeute, adhésion, départ |
| **Politique** | Voter une loi, fonder une commune, déplacer une frontière |

## 9. La fiche commune et la sélection

Chaque objet sélectionnable remplit les mêmes rubriques : **identité**, **lieu**, **état**, **relations**, **histoire**, **affichage** (fiche et surlignage), **actes possibles**.

| Objet sélectionné | Fiche | Sur la carte |
|---|---|---|
| **Parcelle** | Propriétaire et prédécesseurs, usage, filiation, histoire | Contour, limites et leur nature |
| **Bâtiment** | Type, date, places, propriétaire | Ce qu'il abrite |
| **Ensemble de logements** | Places, loyer, salubrité, pops logées | Ses pops et leurs lieux de travail |
| **Pop** | Classe, métier, argent, opinions, mémoire | Son logement, son travail, son trajet |
| **Établissement** | Places, salaire, production, propriétaire, pops employées | D'où viennent ses pops, ses flux de marchandises |
| **Tronçon** | Nature, charge, propriétaire | Les pops et charrettes qui l'empruntent |
| **Personnage** | Fortune, famille, pop d'appartenance, idées | Ses biens |
| **Territoire** | Autorité, lois, population | Ses tuiles et sa frontière |

Un clic désigne l'objet le plus précis sous le curseur. Un deuxième clic au même endroit remonte d'un niveau.

## 10. Calques

Charge du réseau, mouvement des pops et des charrettes, densité, classes, chômage et revenus, villes, régions naturelles, régions culturelles, territoires politiques, et les calques de la vue parcellaire (paysage, propriétaires, âge du lotissement).

## 11. Questions ouvertes

1. **Le marché** : où une pop achète-t-elle, et comment se forment les prix ?
2. **La pop bourgeoise** : comment ses revenus se répartissent-ils entre la pop et les personnages qui y sont adossés ?
3. **Le changement de classe** : quelles conditions exactes ?
4. **Les ménages mixtes** (le père journalier, les enfants fileurs) : une pop, ou deux ?
5. **La grille à plusieurs niveaux** : quelles tailles de tuiles, et quand subdiviser ?
6. **Les juridictions qui se chevauchent** (paroisse religieuse et commune civile, seigneuries) : plus tard.
