# Consignes pour les agents

Projet : **Capital & Struggle**, simulation historique du capitalisme mondial (1750-1950). Un seul auteur humain, aidé d'agents IA.

## Avant de travailler

1. Lire `docs/feuille-de-route.md` : le jalon en cours et le chantier actif.
2. Lire la fiche du chantier actif dans `docs/chantiers/`.
3. Au besoin : `docs/decisions.md` (ce qui est tranché), `docs/questions.md` (ce qui ne l'est pas), `docs/fondations.md` (le modèle).

## Règles de travail

- **Rester dans le chantier.** Une idée ou un problème hors sujet se note en une ligne dans la section *Découvertes* de la fiche, ou dans `docs/frigo.md` → *À trier*. On ne l'implémente pas.
- **Ne pas trancher seul une question ouverte.** Proposer des options dans la fiche et laisser l'auteur décider.
- **Ne pas contredire une décision** de `docs/decisions.md` sans le signaler explicitement.
- **Rendre le résultat vérifiable** : un test, ou une chose visible dans le navigateur, avec la façon de la voir.
- À la clôture d'un chantier : remplir *Bilan* et *Découvertes*, mettre à jour `docs/feuille-de-route.md`.

## Règles du modèle

- Aucun script historique : pas d'événement déclenché à une date (D06).
- Simulation déterministe : hasard à graine, pas d'horloge, ordre d'itération stable (D14).
- La simulation possède le contenu ; le rendu en déduit l'aspect. Rien d'affiché ne doit influencer la simulation (D12, D13).
- Le joueur n'a pas de verbe réservé : il agit comme les PNJ (D07).

## Conventions

- Documentation, commentaires et messages de commit en français.
- `prototypes/` contient des maquettes jetables : on ne les fait pas évoluer en produit.
