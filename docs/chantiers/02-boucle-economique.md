# Chantier 02 : la boucle économique, en courbes

- **Jalon** : J1
- **Statut** : terminé
- **Branche** : `claude/vibrant-brahmagupta-vruvz5`
- **Ouvert le** : 2026-12-30   · **Clos le** : 2026-12-31

## Objectif

Vérifier que la boucle de `objets.md` §14 tourne seule pendant 50 ans : une ville de 30 pops, ses fermes, un marché extérieur. Maquette jetable, sans carte ni graphisme, avec des courbes.

## Critère de fin

- [x] **L'argent ne se crée pas** : à chaque mois, somme des caisses = somme initiale + solde avec l'extérieur.
- [x] **Déterminisme** : même graine, mêmes courbes.
- [ ] **Stabilité** : sans choc, prix et salaires varient de moins de 20 % autour de leur moyenne (lissée sur l'année) pendant les 20 dernières années, sans famine en cascade.
- [x] **L'exode rural apparaît seul** : la part des pops de campagne baisse avec les grandes fermes, nettement plus que dans la partie témoin où elles sont interdites.
- [x] **La filature ruine l'atelier** : comparaison de deux parties, avec et sans filature.
- [x] **Choc extérieur** : si la demande extérieure est divisée par deux, le chômage monte, puis on observe si la ville se redresse.

Un critère manqué est un résultat : on le montre et on en discute, sans forcer les réglages.

## Hors sujet

- Carte, tuiles dessinées, voxels, trajets animés. Les distances sont de simples nombres.
- Aristocrates, religieux, lois, régimes servile et coutumier, grèves, personnages.
- Crédit et banques. On investit avec sa caisse.
- Moteur Rust : on y portera ce qui aura marché.

## Règles simulées

- **Pas de temps** : le mois. La récolte tombe une fois par an et se stocke.
- **Chaque mois** : production, paie, achats dans l'ordre des besoins, loyers, ajustement des prix et des salaires, puis arbitrages des pops.
- **Prix** : montent si le stock est sous sa cible, baissent au-dessus. Pour la nourriture, la cible suit les mois restants avant la récolte.
- **Salaires** : montent si des places restent vides, baissent si les candidats dépassent les places.
- **Pops** : comparent les places accessibles au-delà d'un seuil de mécontentement ; sans place, elles restent. Chaque arbitrage garde sa raison en clair.
- **Propriétaires** : louent chaque champ au meilleur loyer après la récolte ; font bâtir par le chantier quand le rendement attendu le justifie ; ferment ce qui perd de l'argent trop longtemps.
- **Extérieur** : achète les vêtements à un prix qui baisse quand on lui en vend plus ; vend matière première et nourriture.

## Plan

1. Modèle en JavaScript, dans `prototypes/boucle/`, exécutable en ligne de commande et dans une page.
2. Contrôle de l'argent et du déterminisme.
3. Partie de référence, puis les parties témoins (sans grande ferme, sans filature, choc extérieur).
4. Page de courbes lisible sur téléphone : prix, salaires, emploi, part rurale, fermes. Captures à l'auteur.

## Découvertes

- **Écarts à la fiche** : l'extérieur achète aussi grain (18) et charbon (2), et vend charbon (5) et vêtements (9), conformément à D36. Sans ces bornes, les prix s'emballaient. Les outils et machines sont entretenus par le chantier. Les bourgeois dépensent 2 % par mois de leur caisse au-delà de 1 000 en luxe importé.
- **L'exode est trop rapide** : une dizaine d'années.
- **Les grandes fermes pèsent sur les salaires** : environ 37 contre 55 dans la partie témoin. Deux maisons bourgeoises accumulent environ 110 000, toutes les autres pops ensemble quelques centaines.
- **Sans emploi, une pop a faim** : aucune assistance n'existe.
- **Les mines emploient environ 18 pops** parce que l'extérieur achète tout le charbon au prix plancher. Sans ce débouché, le chômage reste à 13-18 pops (3 graines) ; l'exode et la baisse des salaires demeurent.

## Bilan

*Retour de l'auteur : des équilibres sur une dizaine d'années suffisent ; 50 ans, c'est trop pour un morceau d'économie isolé. On ne raffine pas cette simulation. Vérifier : `node prototypes/boucle/criteres.js` (10 graines, environ 35 s) ; voir : `prototypes/boucle/index.html`.*

- Argent conservé (écart sous 1e-6) ; déterminisme vérifié.
- **Stabilité : atteinte pour 9 graines sur 10** ; le prix du grain s'écarte de 35 % sur la graine 5. À nuancer : charbon et grain sont souvent collés aux prix extérieurs. Et le chômage, donc la faim, persiste sur plusieurs graines (jusqu'à 12 pops).
- Exode : 33 à 36 % de pops rurales, contre 66 à 67 % sans grandes fermes.
- Atelier : 0 pop avec la filature, 30 à 34 sans.
- Choc : le chômage augmente de 9 à 13 pops dans les cinq ans ; après 15 ans, il est revenu près de son niveau de départ (à 2 pops près) pour 5 graines sur 10.
