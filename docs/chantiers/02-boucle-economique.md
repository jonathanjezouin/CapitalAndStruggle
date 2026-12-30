# Chantier 02 : la boucle économique, en courbes

- **Jalon** : J1
- **Statut** : à cadrer (fiche à valider par l'auteur, pas de code avant)
- **Branche** : `claude/vibrant-brahmagupta-vruvz5`
- **Ouvert le** : 2026-12-30   · **Clos le** :

## Objectif

Vérifier que la boucle de `objets.md` §14 tourne seule pendant 50 ans : une ville de 30 pops, ses fermes, un marché extérieur. Maquette jetable, sans carte ni graphisme, avec des courbes.

## Critère de fin

- [ ] **L'argent ne se crée pas** : à chaque mois, somme des caisses = somme initiale + solde avec l'extérieur.
- [ ] **Déterminisme** : même graine, mêmes courbes.
- [ ] **Stabilité** : sans choc, prix et salaires varient de moins de 20 % autour de leur moyenne (lissée sur l'année) pendant les 20 dernières années, sans famine en cascade.
- [ ] **L'exode rural apparaît seul** : la part des pops de campagne baisse avec les grandes fermes, nettement plus que dans la partie témoin où elles sont interdites.
- [ ] **La filature ruine l'atelier** : comparaison de deux parties, avec et sans filature.
- [ ] **Choc extérieur** : si la demande extérieure est divisée par deux, le chômage monte, puis on observe si la ville se redresse.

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

- …

## Bilan

