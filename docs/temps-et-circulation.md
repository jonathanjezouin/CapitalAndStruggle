# Capital & Struggle : le temps et la circulation des marchandises

> *Document antérieur au modèle actuel. En cas de contradiction, `objets.md` l'emporte.*

Décembre 2026. Ce document fixe deux règles du jeu avant la boucle de jeu du marchand-fabricant : comment le temps avance, et comment une marchandise va d'un endroit à un autre. Il complète `economie-minimale.md`, dont le moteur actuel est la version agrégée (un pas par mois, un stock commun par bourg, des expéditions qui arrivent dans le mois).

## 1. Les principes

1. **Le chiffre maître est la quantité.** Le joueur lit des quantités réelles, dans des endroits réels : 340 sacs de farine dans le moulin, 1 200 pains au marché. Pas d'indicateur calculé comme « jours de réserve ».
2. **Toute marchandise est quelque part** : dans un bâtiment ou dans un véhicule. Il n'existe pas de stock abstrait « du marché » ou « de la ville ».
3. **Une règle se dit en une phrase.** Si le joueur ne peut pas refaire le calcul de tête, la règle est trop compliquée.
4. **Le transport compte par son coût et par son image**, pas par une modélisation fine des capacités.

## 2. Le temps

### 2.1 Le pas de jeu : l'heure

Le moteur avance **heure par heure**. Les personnages sont occupés à l'échelle de l'heure : un aller-retour à Leeds prend une journée, un rendez-vous chez le banquier une matinée, une tournée chez les fileuses un après-midi. Le temps du personnage devient une ressource (voir `boucle-marchand.md`).

La journée a donc une forme visible :

- les ateliers et les fabriques travaillent pendant leurs heures (en 1800, 12 à 14 heures par jour dans une fabrique, six jours sur sept) ;
- la halle n'ouvre que certaines heures du jour de marché ;
- à la sortie de la fabrique, les ouvriers rentrent à pied : on voit le flux ;
- la nuit, rien ne produit, les charrettes s'arrêtent à l'auberge.

### 2.2 La vitesse de jeu

Le jeu avance en temps continu, comme Victoria 3 : **pause, ×1, ×2, ×3, ×4, ×5**.

| Vitesse | Rythme |
|---|---|
| ×1 | 1 heure par seconde |
| ×2 | 2 heures par seconde |
| ×3 | 3 heures par seconde |
| ×4 | 4 heures par seconde |
| ×5 | 5 heures par seconde |

À ×1, une journée de travail passe en une douzaine de secondes ; à ×5, une semaine passe en un peu plus d'une demi-minute. On suit le monde de près : on voit partir les charrettes dans la nuit du vendredi au samedi, la halle se remplir, les ouvriers rentrer à pied le soir. Des vitesses plus rapides viendront si les parties le demandent.

Le jeu se met en pause de lui-même sur les événements qui demandent une décision du joueur, et revient à ×1 pendant une crise qui le concerne.

### 2.3 Les horloges

Tout ne se calcule pas à chaque heure : la plupart des choses ne changent pas d'une heure à l'autre. Chaque processus a son rythme, et le moteur ne le réveille qu'à ce rythme.

| Rythme | Ce qui s'y passe |
|---|---|
| **L'heure** | Agenda des personnages, déplacements, production pendant les heures de travail, ouverture des boutiques et de la halle, scènes de crise (émeute, grève, insurrection). |
| **Le jour** | Consommation des ménages, avancée des charrettes et des péniches (étapes d'auberge en auberge). |
| **Le jour de marché** (une ou deux fois par semaine selon le bourg) | Apport, demande, ventes et prix (§ 3.3). |
| **La semaine** | Paie, loyers. |
| **La saison et l'année** | Récolte, tonte de la laine, démographie, migrations, décisions d'investissement des personnages non joués. |

À ×5, le moteur calcule 5 heures par seconde : la maquette de Halifax (environ 30 000 habitants, 6 300 foyers, 2 900 bâtiments) le fait sans peine, une année entière se calcule en un peu plus d'une seconde. Les régions éloignées du joueur pourront avancer par jours ou par semaines entières : un niveau de détail dans le temps, comme il en existe un dans l'espace.

### 2.4 La chaîne de production

La chaîne est réduite à trois étapes, et **chaque étape passe par le marché**. Il n'y a pas de contrat direct pour l'instant.

| Étape | Qui | Ce qui entre | Ce qui sort |
|---|---|---|---|
| 1. La laine | Les fermes, et les marchands du dehors | Du travail | Des toisons (tonte en juin) |
| 2. Le drap | Les drapiers | 16 toisons | Une pièce de drap |
| 3. Les habits | Les tailleurs | Une pièce | 12 habits |

Le grain suit la même voie : les fermes et le dehors l'apportent à la halle, les boutiques l'y achètent et le revendent aux foyers. La maquette de Halifax applique cette chaîne (`halifax.md`).

## 3. Les marchandises

### 3.1 Où elles sont

Chaque bâtiment a un stock, par bien, et un propriétaire. Exemple pour le pain, de la ferme au ménage :

| Bâtiment | Ce qu'il contient | Ce qu'il fait |
|---|---|---|
| Ferme | Grain récolté | Vend au marché ou au négociant. |
| Grenier du négociant | Grain acheté, en attente | Garde, revend, expédie. |
| Moulin | Grain, farine | Moud le grain du meunier ou à façon. |
| Boulangerie | Farine, pain | Cuit chaque jour, vend au comptoir et au marché. |
| Logement | Provisions du ménage | Consomme chaque jour. |

Un clic sur n'importe quel bâtiment montre ses stocks. Un clic sur une charrette ou une péniche montre son chargement, son propriétaire et sa destination.

Les greniers ont un rôle politique : quand le grain est cher, les émeutiers savent où il est et à qui il appartient. Le jeu n'a pas à inventer ce conflit, il découle de la règle.

### 3.2 Qui apporte, qui demande

Le jour du marché, chaque vendeur décide **combien il apporte** :

- un producteur apporte sa production, moins ce qu'il garde ;
- un négociant apporte une partie de son grenier : plus si le prix est haut, moins s'il espère mieux.

Chaque acheteur vient avec **ce qu'il veut acheter** au prix du dernier marché :

- un ménage, ce qui lui manque pour la semaine, dans la limite de son argent ;
- un artisan ou une fabrique, ses matières pour la semaine ;
- un négociant, ce qu'il compte expédier si l'écart de prix avec une autre ville paie le transport.

### 3.3 La règle du prix

> **À chaque marché, le prix bouge d'un cinquième de l'écart entre la demande et l'apport, sans dépasser 10 %.**

Exemples :

- 1 000 pains demandés, 800 apportés : la demande dépasse l'apport de 25 %, le prix monte de 5 %.
- 800 demandés, 1 000 apportés : l'apport dépasse la demande de 25 %, le prix baisse de 5 %.
- 2 000 demandés, 800 apportés : l'écart est de 150 %, le prix monte de 10 % (plafond).

L'écart se compte par rapport au plus petit des deux. Le cinquième et le plafond de 10 % sont des réglages à vérifier sur les critères de stabilité (C1) ; la forme de la règle, elle, ne change pas.

Ce qui n'est pas vendu repart dans le stock du vendeur. Ce qui n'est pas acheté manque : les acheteurs les plus pauvres repartent les premiers les mains vides, et cela se voit dans leurs logements.

### 3.4 Ce que montre la halle

> **Halle aux grains de Halifax, mardi 14 mai 1811.**
>
> | | Apporté | Demandé | Vendu | Prix | Depuis le dernier marché |
> |---|---|---|---|---|---|
> | Grain (sacs) | 420 | 610 | 420 | 3 £ 4 s | +9 % |
> | Farine (sacs) | 180 | 190 | 180 | 3 £ 18 s | +1 % |
>
> Apport en baisse : le grenier Ackroyd n'a rien apporté ; deux charrettes de Wakefield sont attendues jeudi.

Le texte du bas nomme des **bâtiments et des personnes**, jamais un mécanisme. L'historique des derniers marchés (apport, demande, prix) se lit en petites courbes.

## 4. Le transport

### 4.1 Coût et durée

Chaque liaison a un **mode** (chemin, route à péage, rivière, canal, plus tard rail) qui fixe :

- un **coût par unité transportée** : charretier, cheval, péages, droits du canal ;
- une **durée de trajet** : la charrette fait 30 à 40 km par jour, la péniche moins vite mais beaucoup moins cher.

Une marchandise en route est dans son véhicule et arrive après la durée du trajet. Le négociant expédie quand l'écart de prix dépasse le coût : « Le drap vaut 12 s de plus à Hull, le transport en coûte 4 : on expédie. »

### 4.2 Densité et encombrement

Pas de capacité réelle, de file d'écluse ni de ratio flux/capacité. Une seule règle :

> **Chaque liaison a un trafic normal. Au-delà, le coût augmente avec la densité du trafic.**

Le trafic normal dépend du mode : faible pour un chemin, élevé pour un canal. Exemple de réglage : à deux fois le trafic normal, le coût augmente de moitié. Les saisons modulent le coût : routes boueuses en hiver, canaux pris par le gel, rivières basses en été.

L'encombrement renchérit la marchandise rendue, ce qui réduit l'intérêt d'expédier : le système se règle de lui-même. Pour le marchand, c'est une raison d'investir dans une compagnie de turnpike ou de canal, comme le faisaient les marchands du West Riding.

### 4.3 Ce qu'on voit

- **L'épaisseur** du trait d'une liaison suit le trafic.
- **Des véhicules dessinés** : une charrette ou une péniche à l'écran représente un nombre fixe de véhicules réels. Ce sont les vrais chargements, échantillonnés.
- **La couleur** passe au rouge quand l'encombrement renchérit le transport.
- **Les ouvriers marchent** : dans la vue de la ville, les trajets quotidiens entre logements et lieux de travail se dessinent en flux de piétons. En 1800, on habite à moins de 30 à 45 minutes à pied de son travail.

Un clic sur une liaison montre : le mode, la durée, le coût par unité, le trafic du mois, et les principales marchandises qui y passent.

## 5. Ce que ça change au moteur

| Aujourd'hui | Demain |
|---|---|
| Un pas par mois | Un pas d'une heure, chaque processus à son rythme (§ 2.3) ; marché une ou deux fois par semaine, paie et loyers à la semaine. |
| Un stock commun par bien et par bourg, tenu par « les marchands » | Des stocks dans des bâtiments, avec leurs propriétaires. |
| Le prix suit le niveau du stock et sa variation | Le prix suit l'écart entre apport et demande au marché (§ 3.3). |
| Les expéditions arrivent dans le mois | Les marchandises voyagent dans des véhicules, avec une durée de trajet. |
| Un coût de transport fixe par liaison | Un coût qui monte avec la densité du trafic (§ 4.2). |

Les critères C1 à C8 restent les mêmes et servent de garde-fous : un moteur plus fin doit retrouver les comportements du moteur agrégé. Le pas plus fin devrait aussi supprimer la dent de scie mensuelle des prix (`economie-minimale.md`, § 18.4).

## 6. Décisions par défaut

Trois questions restaient ouvertes. Voici les réponses retenues, à revoir si le jeu les dément.

1. **Chaque bâtiment est simulé un par un.** Une rangée de 12 logements est un bâtiment, pas 12. Leeds en 1800, c'est 6 000 à 7 000 maisons, soit quelques centaines de bâtiments : c'est faisable. Le bâtiment garde ses habitants, ses stocks et son propriétaire.
2. **La plupart des ménages achètent à la boutique, à crédit.** La boutique achète au marché et revend au comptoir ; le ménage paie le samedi, après la paie, et laisse une ardoise quand l'argent manque. L'ardoise est un lien : l'épicier sait qui est en difficulté, et une boutique qui coupe le crédit pendant une disette devient une cible.
3. **Le prix au comptoir est le prix payé au dernier marché, plus une marge fixe de la boutique** (par exemple 15 %). Il change donc après chaque marché, et le joueur peut le recalculer de tête.
