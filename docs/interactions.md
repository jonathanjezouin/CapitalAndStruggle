# Carte des interactions

> *Document antérieur au modèle actuel. En cas de contradiction, `objets.md` l'emporte.*

*Relu par l'auteur au chantier 00 (2026-12-16). C'est la seule conception globale : elle dit comment les domaines se parlent, pas ce qu'ils contiennent.*

## Le principe

Les domaines ne se parlent pas directement. Ils échangent par un petit nombre de **grandeurs communes**.

1. **Chaque grandeur a un seul domaine propriétaire**, le seul à l'écrire.
2. **Les autres domaines la lisent**, ou envoient une **demande** au propriétaire. Une demande, c'est un verbe : acheter, construire, embaucher, voter une loi… Ce sont les mêmes verbes pour le joueur et les PNJ (D07).
3. **Les faits sont publiés dans le journal des événements** (vente, grève, naissance, faillite…). Tout domaine peut y écrire, tous peuvent y lire, et on n'efface rien.

Grâce à ces règles, un domaine peut grossir sans casser les autres. Ajouter une loi, c'est ajouter une règle que d'autres lisent, pas modifier la démographie.

## Les grandeurs communes

| # | Grandeur | Contenu | Propriétaire |
|---|---|---|---|
| G1 | **Sol** | Relief, eau, ressources ; parcelles (propriétaire, usage, limites, histoire) | Espace et carte |
| G2 | **Bâtiments** | Forme, capacité, état, ornement, âge | Bâti |
| G3 | **Réseaux** | Chemins, routes, canaux, rail ; coûts et durées de trajet | Flux |
| G4 | **Population** | Groupes par lieu, classe, métier, religion, origine, âge ; niveau de vie | Société et démographie |
| G5 | **Personnages** | Personnages et familles ; patrimoine, liens, postes occupés | Personnages et idées |
| G6 | **Marchés** | Par nœud : stocks, prix, salaires, loyers | Économie |
| G7 | **Établissements** | Activité, recette, emplois, production, comptes | Économie |
| G8 | **Opinions** | Positions sur les axes d'idées, par groupe et par personnage | Personnages et idées |
| G9 | **Règles** | Paramètres juridiques en vigueur, par territoire | Politique et lois |
| G10 | **Territoires** | Une seule hiérarchie de territoires qui peut évoluer ; liens d'autorité (quelle organisation, pleine ou contestée) | Politique et lois |
| G11 | **Journal des événements** | Les faits datés | Tous (ajout seulement) |
| G12 | **Organisations** | Type, postes et titulaires, sections, membres, patrimoine, orientation | Personnages et idées |
| G13 | **Relations entre États** | Alliances, traités, guerres, blocus | Conflits et diplomatie |

L'**interface et le rendu** lisent tout et n'écrivent rien (D13). Ils transmettent seulement les verbes du joueur.

## Qui lit quoi

✏️ écrit · 👁 lit · ✋ demande (verbe) · — sans rapport pour l'instant

| Domaine | Sol | Bâti | Rés. | Pop. | Pers. | Orga. | Marc. | Étab. | Opin. | Règl. | Terr. | Rel. |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Espace et carte | ✏️ | 👁 | 👁 | 👁 | 👁 | 👁 | 👁 | — | — | 👁 | 👁 | — |
| Bâti | ✋ | ✏️ | 👁 | 👁 | 👁 | 👁 | 👁 | 👁 | — | 👁 | — | — |
| Flux | ✋ | — | ✏️ | 👁 | — | 👁 | 👁 | 👁 | — | 👁 | 👁 | 👁 |
| Économie | 👁 | ✋ | 👁 | 👁 | 👁 | 👁 | ✏️ | ✏️ | — | 👁 | 👁 | 👁 |
| Société et démographie | 👁 | 👁 | 👁 | ✏️ | — | 👁 | 👁 | 👁 | 👁 | 👁 | 👁 | 👁 |
| Personnages et idées | ✋ | ✋ | 👁 | 👁 | ✏️ | ✏️ | 👁 | ✋ | ✏️ | 👁 | 👁 | 👁 |
| Politique et lois | — | — | — | 👁 | 👁 | 👁 | 👁 | — | 👁 | ✏️ | ✏️ | 👁 |
| Conflits et diplomatie | — | — | ✋ | 👁 | 👁 | 👁 | 👁 | — | 👁 | 👁 | ✋ | ✏️ |
| Interface et rendu | 👁 | 👁 | 👁 | 👁 | 👁 | 👁 | 👁 | 👁 | 👁 | 👁 | 👁 | 👁 |

## Les rythmes

| Rythme | Ce qui bouge |
|---|---|
| Jour | Personnages, crises, combats, grèves |
| Mois | Prix, production, échanges, embauches |
| Année | Démographie, usage du sol, croissance des villes, usure du bâti |

*Lien avec Q01 (le pas de temps).*

## Trois collisions, pour vérifier que la carte tient

**Une loi sur le travail des enfants**
1. Politique vote la loi : la règle « âge minimum du travail » change (G9).
2. Démographie lit la règle : moins d'enfants au travail, la scolarité progresse (G4).
3. Économie lit la population active : l'offre de travail baisse, les salaires montent (G6).
4. Les filatures les moins rentables ferment : une fermeture est publiée au journal (G11).
5. Les opinions des ouvriers et des industriels se déplacent (G8).

**Un bourgeois agrandit sa maison pour le prestige**
1. Le personnage demande « construire » sur sa parcelle (✋ vers Bâti).
2. Bâti vérifie les règles, la pente et l'argent, puis modifie le bâtiment : ornement et taille augmentent (G2).
3. Économie débite le patrimoine (G5, via sa demande) et paie les maçons (G6).
4. Son rang ou sa réputation en tient compte (notion encore ouverte, Q12).
5. Le rendu dessine la nouvelle façade. Rien d'autre à prévoir.

**Un blocus maritime**
1. Diplomatie déclare la guerre (G13) ; Flux ferme des liaisons maritimes (G3).
2. Économie voit le coût de transport augmenter : les prix importés montent, des stocks s'épuisent (G6).
3. Démographie voit le niveau de vie baisser (G4) ; les opinions se tendent (G8).

## Points à trancher

- ~~Organisations~~ : grandeur à part (G12), modèle générique validé (D22), dans `domaines/personnages-idees.md`.
- ~~Territoires~~ : une seule hiérarchie (D20).
- **Prestige** : notion encore floue, voir Q12. Pas nécessaire avant J2.
