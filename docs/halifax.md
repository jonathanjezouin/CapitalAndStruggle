# Capital & Struggle : Halifax et cinq villages, heure par heure

> *Document antérieur au modèle actuel. En cas de contradiction, `objets.md` l'emporte.*

Décembre 2026. Première maquette du monde que lira le joueur : la paroisse de Halifax en 1800, simulée heure par heure, bâtiment par bâtiment, foyer par foyer. Pas encore de joueur. Ce document décrit ce que fait le moteur (`crates/sim-core/src/halifax/`) et ce que montre la page (`prototypes/halifax/index.html`). Il applique les règles de `temps-et-circulation.md`.

## 1. Le territoire

Le bourg de Halifax et cinq townships voisins, avec la population du recensement de 1801 ([GENUKI, Halifax](https://www.genuki.org.uk/big/eng/YKS/WRY/Halifax)) :

| Lieu | Habitants (1801) | Distance au Piece Hall |
|---|---|---|
| Halifax (le bourg) | 8 886 | — |
| Ovenden | 4 513 | 3 km au nord |
| Northowram | 4 887 | 3 km au nord-est |
| Southowram | 3 148 | 3 km au sud-est |
| Skircoat | 2 338 | 2 km au sud |
| Sowerby | 4 275 | 5,5 km à l'ouest |

Chaque village est fait de hameaux qui portent des noms réels. Neuf routes relient les lieux ; une dixième sort vers Bradford et Leeds (25 km), où vivent **les marchands du dehors**.

Le monde est tiré au hasard à partir d'une graine, toujours le même pour la même graine : 6 300 foyers environ, 2 900 bâtiments.

## 2. Les bâtiments et les foyers

| Bâtiment | Ce qu'il fait | Postes |
|---|---|---|
| **Maison** | Loge un ou plusieurs foyers ; rangées dans le bourg, cottages dans les villages. Un tiers des maisons appartient à un domaine absent (les Savile), le reste à des propriétaires locaux. | — |
| **Ferme** | Grain (moisson le 1ᵉʳ septembre) et laine (tonte le 15 juin). 60 sacs et 50 toisons par poste et par an. | 3 à 8 |
| **Drapier** | 16 toisons donnent une pièce de drap ; 0,3 pièce par ouvrier et par semaine. | 4 à 14 |
| **Tailleur** | Une pièce donne 12 habits ; 2 habits par ouvrier et par semaine. | 2 à 6 |
| **Boutique** | Achète grain et habits à la halle, les revend aux foyers avec 15 % de marge, fait crédit. | 2 à 4 |
| **Voiturier** | Mène les charrettes ; payé au kilomètre. | 10 à 20 |
| **Piece Hall** | La halle de Halifax : le marché du samedi. | — |

Chaque établissement a un propriétaire, un foyer qui vit sur place, tient la caisse et en tire de quoi vivre. Les autres foyers (88 %) sont des foyers d'ouvriers : 2 à 8 personnes, 1 à 3 travailleurs.

Un foyer a de l'argent, du grain à la maison, des habits plus ou moins usés, une ardoise à la boutique et parfois des arriérés de loyer.

## 3. La chaîne

Trois étapes, **toutes par le marché**, sans contrat direct :

```
fermes, dehors ──laine──▶ halle ──▶ drapiers ──drap──▶ halle ──▶ tailleurs ──habits──▶ halle ──▶ boutiques ──▶ foyers
                                                         └──▶ dehors (export)
fermes, dehors ──grain──▶ halle ──▶ boutiques ──▶ foyers
```

Le pays manque de grain et de laine : le dehors en apporte. Il produit plus de drap qu'il n'en porte : le dehors en achète. Le dehors apporte ou achète d'autant plus que l'écart de prix avec Leeds l'y pousse (élasticité `exp(4 × écart relatif)`).

## 4. Le calendrier

Le moteur avance heure par heure ; chaque chose a son heure.

| Quand | Ce qui se passe |
|---|---|
| Chaque nuit à minuit | Les foyers mangent (un sac par personne et par mois) et usent leurs habits (un par personne et par an). |
| Du lundi au vendredi, 6 h – 18 h ; le samedi, 6 h – 12 h | On travaille : 66 heures par semaine. Les ouvriers vont à pied au travail, 4 km au plus. |
| Chaque soir à 19 h (sauf dimanche) | Les foyers font leurs courses à la boutique la plus proche. |
| Lundi, 1 h | Chaque établissement décide : embaucher ou réduire ses postes. Puis le marché du travail. |
| Samedi, minuit | Les charrettes partent vers la halle. |
| **Samedi, 9 h – 13 h** | **Marché au Piece Hall.** À 13 h, les acheteurs chargent ce qu'ils ont acheté. |
| Samedi, 18 h | Paie. |
| Samedi, 19 h | On règle l'ardoise, puis le loyer. |
| Samedi, 20 h | Secours de la paroisse, retraits des propriétaires, bilan de la semaine. |
| 15 juin, 1ᵉʳ septembre | Tonte, moisson (la moisson varie de 0,8 à 1,2 d'une année sur l'autre). |

## 5. Les règles

### 5.1 Le prix à la halle

> À chaque marché, le prix bouge d'un cinquième de l'écart entre la demande et l'apport, sans dépasser 10 %.

Si 8 528 sacs sont demandés pour 7 872 apportés, l'écart est de 8 %, le prix monte de 1,7 %. Quand l'apport ne suffit pas, chacun reçoit au prorata de ce qu'il demandait. La halle dit pourquoi le prix a bougé, en nommant l'acheteur ou le vendeur qui a le plus changé depuis samedi dernier.

**Qui apporte :** une ferme apporte son stock divisé par le nombre de semaines jusqu'à la prochaine récolte, davantage si le prix est haut ; un drapier ou un tailleur apporte ce qu'il a fait ou vendu la semaine passée, plus un quart de son stock.

**Qui demande :** le drapier, de quoi travailler une semaine et demie ; le tailleur de même ; la boutique, ce que ses clients lui ont demandé (une fois et demie pour les habits), moins son stock. Chacun dans la limite de sa caisse.

### 5.2 La boutique

Prix au comptoir = prix payé à la halle, transport compris, plus 15 %. Elle fait crédit pour deux semaines de grain. Les habits se paient comptant, et seulement avec le tiers de ce qui reste une fois mise de côté une semaine de pain : quand les habits sont chers, on les fait durer.

### 5.3 Le salaire

Un salaire par lieu, pour une semaine pleine : 10 s dans le bourg, 9 s 2 d dans les villages au départ.

> Chaque lundi, le salaire bouge d'un vingtième de l'écart entre les places vacantes et ceux qui cherchent, sans dépasser 1 %, et jamais sous 6 s.

Un écart de moins de 2 % des travailleurs ne fait rien bouger. Les ouvriers des drapiers et des tailleurs sont payés à la pièce : sans laine ou sans drap, l'heure n'est pas payée. Les autres le sont au temps.

Chaque semaine, un ouvrier sur vingt regarde s'il trouverait mieux à moins de 4 km (salaire moins 5 % par kilomètre à pied).

### 5.4 Embaucher, réduire

Un établissement réduit ses postes d'un dixième s'il perd de l'argent sur chaque pièce (aux prix moyens des quatre derniers samedis), s'il a plus de trois semaines d'invendus, ou si sa caisse ne couvre plus la paie. Sinon, il remplit ses postes d'un dixième par semaine. Une ferme garde ses gens tant qu'elle peut les payer. Le nombre de postes est fixe : pas encore de création ni de faillite.

### 5.5 Le propriétaire

Il garde en caisse une réserve de quatre semaines de ventes. Chaque samedi, il en tire deux salaires du lieu pour vivre, plus la moitié de ce qui dépasse la réserve. Si la caisse tombe sous la moitié de la réserve, il la renfloue de sa poche. Au-delà de 40 £, il dépense 5 % de sa fortune hors de la région.

### 5.6 Les secours

Chaque samedi soir, la paroisse donne à chaque foyer qui n'a pas de quoi payer une semaine de pain ce qui lui manque. Elle le prend aux propriétaires du lieu, jusqu'à 30 % de ce qu'ils ont au-delà d'une semaine de pain.

### 5.7 Le transport

Les charrettes vont à 4 km/h (3 en hiver), par le plus court chemin. Le voiturier le plus proche est payé au kilomètre et à l'unité (un sac de grain : 5 d pour 10 km ; une pièce de drap : 1 s pour 10 km).

> Quand une route porte plus que son trafic ordinaire, le prix du transport y augmente de moitié de l'excès : `1 + 0,5 × (trafic / trafic ordinaire − 1)`.

Le trafic ordinaire est celui de la première semaine. Les routes s'épaississent avec le trafic et rougissent quand elles sont encombrées.

### 5.8 L'argent

L'argent ne se crée ni ne se perd : il passe des foyers aux établissements et au dehors (marchands extérieurs, domaine absent, dépenses des propriétaires hors de la région). Le total est vérifié par les tests.

## 6. La page

`prototypes/halifax/index.html`, à ouvrir dans un navigateur (pas de serveur nécessaire).

- **Vitesses** : pause, ×1 à ×5 (1 à 5 heures par seconde). Barre d'espace pour la pause, touches 1 à 5.
- **Carte** : les bâtiments par couleur, les routes par trafic, les charrettes colorées par marchandise, les ouvriers qui vont au travail à 5 h et rentrent à 18 h. Glisser pour déplacer, molette pour zoomer.
- **Halle** : pour chaque bien, le prix, l'apport, la demande, ce qui s'est vendu, la raison du changement de prix, qui a apporté et qui a acheté.
- **Fiche** : un clic sur un bâtiment montre ses postes, sa caisse, ses stocks, ses comptes de la semaine, et les foyers qui y vivent.
- **Lieux** : population, salaire, places vacantes, chercheurs d'emploi, secours.
- **Journal** : moisson, tonte, embauches et réductions, pénuries.

En ligne de commande : `cargo run --release -p sim-core --example halifax -- [graine] [années]` imprime l'état toutes les quatre semaines.

## 7. Ce que donne la maquette

Sur trois ans et plusieurs graines, sans choc :

- les prix tiennent : grain 8 s le sac, laine 4 s la toison, drap 5 £ 3 s la pièce, habits entre 15 s et 1 £ 12 s ;
- personne n'a faim ; la paroisse verse 150 à 190 £ de secours par semaine ;
- environ 200 personnes cherchent du travail, surtout à Sowerby et Skircoat, où le salaire descend au plancher de 6 s ;
- le pays exporte plus qu'il n'importe, et l'argent s'y accumule lentement.

**Ce qui reste à reprendre :**

1. Le prix des habits oscille d'une semaine sur l'autre (les tailleurs apportent un samedi sur deux le surplus de leur stock).
2. Le chômage de Sowerby et Skircoat ne se résorbe pas : personne ne déménage, et les ateliers ne créent pas de postes.
3. Aucune création ni faillite d'établissement.
4. Le premier mois est une phase de rodage (le trafic ordinaire, les stocks de départ).
