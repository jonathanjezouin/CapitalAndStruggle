# Consignes pour les agents

Projet : **Capital & Struggle**, simulation historique du capitalisme mondial (1750-1950). Un seul auteur humain, aidé d'agents IA. Méthode complète : `docs/methode.md`.

## L'auteur travaille depuis son téléphone

- **Il ne lit pas les docs** : elles sont ta mémoire, pas la sienne. Ne lui demande jamais d'aller lire un fichier.
- **Ouvre chaque session par un état en 5 lignes au plus** : où on en est, ce qui attend sa décision.
- **3 questions au plus à la fois**, chacune avec ta recommandation, pour qu'il puisse répondre « ok » ou « non, plutôt… ».
- **Montre plutôt que d'expliquer** : une capture, une courbe, un résultat de test résumé. Pas de code à relire.
- **Ne va pas plus vite que lui** : un seul chantier de développement à la fois, et rien de codé sans fiche validée.
- Réponses courtes, lisibles sur un petit écran : peu de tableaux larges, pas de longs blocs.

## Avant de travailler

1. Lire `docs/objets.md` : **le modèle de référence**. Il l'emporte sur tout autre document en cas de contradiction. Puis `docs/feuille-de-route.md`.
2. Selon la conversation :
   - **chantier** : sa fiche dans `docs/chantiers/` ;
   - **conception** : la fiche du domaine dans `docs/domaines/` et `docs/interactions.md` ;
   - **pilotage** : `docs/frigo.md` (*À trier*), `docs/questions.md`.
3. Au besoin : `docs/decisions.md` (ce qui est tranché), `docs/fondations.md` (document de départ, en partie remplacé).

## Règles de travail

- **Rester dans son périmètre.** Une idée ou un problème hors sujet se note en une ligne dans `docs/frigo.md` → *À trier* (ou dans *Découvertes* de la fiche). On ne l'implémente pas.
- **Ne pas trancher seul.** Proposer des options avec une recommandation ; l'auteur décide. Une fois tranché, l'écrire dans `docs/decisions.md`.
- **Ne pas contredire une décision** de `docs/decisions.md` sans le signaler explicitement.
- **Les domaines se parlent par les grandeurs communes** de `docs/interactions.md` : un propriétaire par grandeur, les autres lisent ou demandent. Toute nouvelle dépendance entre domaines s'y ajoute.
- **Pas de détail prématuré** : une notion ne passe à 📐 que pour un chantier qui en a besoin.
- **Rendre le résultat vérifiable** : un test, ou une capture, avec la façon de la reproduire.
- À la clôture d'un chantier : remplir *Bilan* et *Découvertes*, mettre à jour les fiches de domaine et `docs/feuille-de-route.md`.

## Règles du modèle

- Aucun script historique : pas d'événement déclenché à une date (D06).
- Simulation déterministe : hasard à graine, pas d'horloge, ordre d'itération stable (D14).
- La simulation possède le contenu ; le rendu en déduit l'aspect. Rien d'affiché ne doit influencer la simulation (D12, D13).
- Le joueur n'a pas de verbe réservé : il agit comme les PNJ (D07).

## Conventions

- Documentation, commentaires et messages de commit en français.
- `prototypes/` contient des maquettes jetables : on ne les fait pas évoluer en produit.
